"""Index existing full-model scores by gene; never train or call a predictor."""
from pathlib import Path
import argparse
import hashlib
import json
import struct
import time
import tempfile
import brotli
import numpy as np

SITE = Path(__file__).resolve().parents[1]
PROJECT = SITE.parents[1]
SOURCE = PROJECT / 'results/rank256_final_unknown_rankings'
DATA = SITE / 'web/data'


def encode(ids, scores, original_ranks):
    bits = np.asarray(scores, dtype='<f4').view('<u4')
    delta = np.empty(len(bits), dtype=np.uint32)
    delta[0] = bits[0]
    delta[1:] = bits[:-1] - bits[1:]
    lengths = np.ones(len(bits), dtype=np.uint32)
    for threshold in (128, 16384, 2097152, 268435456):
        lengths += delta >= threshold
    starts = np.cumsum(lengths, dtype=np.uint32) - lengths
    encoded = np.empty(int(lengths.sum()), dtype=np.uint8)
    for shift in range(5):
        keep = lengths > shift
        encoded[starts[keep] + shift] = ((delta[keep] >> (shift * 7)) & 127).astype(np.uint8) | np.where(lengths[keep] > shift + 1, 128, 0).astype(np.uint8)
    return (struct.pack('<8sII', b'SLARG001', len(ids), 13074)
            + np.asarray(ids, dtype='<u2').tobytes()
            + np.asarray(original_ranks, dtype='<u2').tobytes()
            + encoded.tobytes())


def decode(raw):
    magic, n, universe = struct.unpack_from('<8sII', raw)
    assert magic == b'SLARG001' and universe == 13074
    ids = np.frombuffer(raw, '<u2', n, 16)
    ranks = np.frombuffer(raw, '<u2', n, 16 + 2*n)
    encoded = np.frombuffer(raw, np.uint8, offset=16 + 4*n)
    ends = np.flatnonzero(encoded < 128)
    assert len(ends) == n and ends[-1] == len(encoded) - 1
    starts = np.r_[0, ends[:-1] + 1]
    delta = np.zeros(n, np.uint32)
    for shift in range(5):
        keep = starts + shift <= ends
        delta[keep] |= (encoded[starts[keep] + shift].astype(np.uint32) & 127) << (7*shift)
    bits = (2*np.uint64(delta[0]) - np.cumsum(delta, dtype=np.uint64)).astype('<u4')
    return ids, bits.view('<f4'), ranks


def decode_disease(raw):
    magic,n,universe=struct.unpack_from('<8sII',raw)
    assert magic==b'SLARF001' and universe==8947
    ids=np.frombuffer(raw,'<u2',n,16)
    encoded=np.frombuffer(raw,np.uint8,offset=16+2*n)
    ends=np.flatnonzero(encoded<128)
    assert len(ends)==n and ends[-1]==len(encoded)-1
    starts=np.r_[0,ends[:-1]+1];delta=np.zeros(n,np.uint32)
    for shift in range(5):
        keep=starts+shift<=ends
        delta[keep]|=(encoded[starts[keep]+shift].astype(np.uint32)&127)<<(7*shift)
    bits=(2*np.uint64(delta[0])-np.cumsum(delta,dtype=np.uint64)).astype('<u4')
    return ids,bits.view('<f4')


def from_public_blocks(catalog):
    """Reconstruct only the already-published scores; no private input needed."""
    index=json.loads((DATA/'full-index.json').read_text(encoding='utf-8'))
    assert index['modelBranch']=='hgb_lore_sirer_rank256'
    temporary=tempfile.TemporaryDirectory(prefix='slar-public-index-')
    shape=(len(catalog['diseases']),len(catalog['genes']))
    scores=np.lib.format.open_memmap(Path(temporary.name)/'scores.npy',mode='w+',dtype='<f4',shape=shape)
    ranks=np.lib.format.open_memmap(Path(temporary.name)/'ranks.npy',mode='w+',dtype='<u2',shape=shape)
    scores[:]=np.nan;ranks[:]=0
    records={i:(d,e) for i,(d,e) in enumerate(zip(catalog['diseases'],index['files']))}
    total=0
    for bi,block in enumerate(index['blocks']):
        packed=(DATA/block['file']).read_bytes()
        assert hashlib.sha256(packed).hexdigest()==block['sha256']
        raw=brotli.decompress(packed);assert raw[:8]==b'SLARB001'
        count=struct.unpack_from('<I',raw,8)[0]
        for i in range(count):
            di,offset,length=struct.unpack_from('<III',raw,12+12*i)
            d,entry=records[di];payload=raw[offset:offset+length]
            assert d['id']==entry['disease_id'] and offset==entry['offset'] and length==entry['length']
            assert hashlib.sha256(payload).hexdigest()==entry['sha256']
            ids,values=decode_disease(payload)
            assert len(ids)==entry['candidates']
            scores[di,ids]=values;ranks[di,ids]=np.arange(1,len(ids)+1,dtype='<u2');total+=len(ids)
        if (bi+1)%20==0:print(f'Read {bi+1}/{len(index["blocks"])} verified public blocks',flush=True)
    assert total==catalog['candidateCount']==116842258
    return temporary,scores,ranks


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--from-public-blocks',action='store_true',help='Use only the existing published disease blocks')
    parser.add_argument('--verify-index',action='store_true',help='Require a byte-identical match to the tracked gene index')
    args=parser.parse_args()
    started = time.monotonic()
    catalog = json.loads((DATA/'catalog.json').read_text(encoding='utf-8'))
    temporary=None
    expected=(DATA/'gene-index.json').read_bytes() if args.verify_index else None
    if args.from_public_blocks:
        temporary,scores,ranks=from_public_blocks(catalog)
    else:
        metadata = json.loads((SOURCE/'metadata.json').read_text(encoding='utf-8'))
        assert metadata['status'] == 'complete' and not metadata['settings']['smoke']
        assert metadata['settings']['model_version'] == 'sirer-rank256-30-v1'
        mi = metadata['model_names'].index('hgb_lore_sirer_rank256')
        scores = np.load(SOURCE/'scores.npy', mmap_mode='r')[mi]
        ranks = np.load(SOURCE/'ranks.npy', mmap_mode='r')[mi]
        assert catalog['genes'] == metadata['genes']
        assert [d['id'] for d in catalog['diseases']] == metadata['diseases']
    folder = DATA/'gene-blocks'
    folder.mkdir(exist_ok=True)
    entries, blocks = [], []
    total = 0
    for start in range(0, len(catalog['genes']), 64):
        stop = min(start+64, len(catalog['genes']))
        # Read consecutive columns once; all source arrays remain read-only.
        ss = np.array(scores[:, start:stop].T, order='C')
        rr = np.array(ranks[:, start:stop].T, order='C')
        raws = []
        for local, gi in enumerate(range(start, stop)):
            ids = np.flatnonzero(rr[local] > 0)
            assert len(ids) and np.isfinite(ss[local, ids]).all()
            # Stable ties retain the disease catalog order.
            order = np.argsort(-ss[local, ids], kind='stable')
            ids = ids[order]
            vals, original = ss[local, ids], rr[local, ids]
            assert np.all(vals[:-1] >= vals[1:])
            raw = encode(ids, vals, original)
            got_ids, got_vals, got_ranks = decode(raw)
            assert np.array_equal(got_ids, ids)
            assert np.array_equal(got_vals.view('<u4'), vals.view('<u4'))
            assert np.array_equal(got_ranks, original)
            raws.append((gi, raw))
        offset = 12 + 12*len(raws)
        directory = []
        filename = f'gene-blocks/{start//64:03d}.slar.br'
        for gi, raw in raws:
            directory.append(struct.pack('<III', gi, offset, len(raw)))
            entries.append({'symbol':catalog['genes'][gi], 'candidateCount':struct.unpack_from('<I', raw, 8)[0],
                            'fullFile':filename, 'fullOffset':offset, 'fullLength':len(raw),
                            'sha256':hashlib.sha256(raw).hexdigest()})
            total += entries[-1]['candidateCount']
            offset += len(raw)
        block = b'SLARB001' + struct.pack('<I', len(raws)) + b''.join(directory) + b''.join(raw for _, raw in raws)
        packed = brotli.compress(block, quality=5)
        assert brotli.decompress(packed) == block
        (DATA/filename).write_bytes(packed)
        blocks.append({'file':filename, 'bytes':len(packed), 'sha256':hashlib.sha256(packed).hexdigest()})
        if len(blocks) % 10 == 0:
            print(f'Indexed {stop:,}/{len(catalog["genes"]):,} genes; {total:,} unchanged scores', flush=True)
    assert total == catalog['candidateCount'] == 116842258
    result = {'schemaVersion':1, 'model':'SLAR_GD', 'modelBranch':'hgb_lore_sirer_rank256',
              'modelVersion':'sirer-rank256-30-v1', 'candidateFormat':'SLARG001',
              'format':'SLARB001-brotli', 'geneCount':len(entries), 'diseaseCount':13074,
              'candidateCount':total, 'order':'descending original model score; stable disease catalog order for ties',
              'originalDiseaseRanksPreserved':True, 'blocks':blocks, 'genes':entries}
    encoded_index=json.dumps(result, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    if expected is not None:
        assert encoded_index==expected,'Public-data build differs from the original verified gene index'
        print('All 140 generated block hashes match the original verified gene index.',flush=True)
    else:
        (DATA/'gene-index.json').write_bytes(encoded_index)
    report = {'genes':len(entries), 'records':total, 'blocks':len(blocks),
              'bytes':sum(b['bytes'] for b in blocks), 'bitwiseRoundTrip':'all gene records verified',
              'elapsedSeconds':round(time.monotonic()-started, 2)}
    qa = SITE/'.qa'; qa.mkdir(exist_ok=True)
    (qa/'gene-data-audit.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
    print(json.dumps(report, indent=2), flush=True)
    if temporary is not None:
        scores._mmap.close();ranks._mmap.close();temporary.cleanup()


if __name__ == '__main__':
    main()
