"""Download and decode SLAR_GD results with Python (requires the Brotli package).

Install decoder: python -m pip install Brotli
Single disease: python read_results.py --disease C0007120 --output lung.csv
All diseases:  python read_results.py --all --output slar_gd_results
The complete dataset is downloaded as individual disease files, not one huge file.
"""
import argparse
import csv
import gzip
import hashlib
import json
from pathlib import Path
import struct
from urllib.request import Request, urlopen
try:
    import brotli
except ImportError:
    brotli = None

DEFAULT_BASE = 'https://hechen-cc.github.io/SLAR_GD/data/'

def get(base, name):
    request = Request(base.rstrip('/')+'/'+name, headers={
        'User-Agent':'SLAR_GD-Result-Reader/1.0',
        'Accept':'application/json, application/octet-stream;q=0.9, */*;q=0.8',
    })
    with urlopen(request, timeout=90) as r:
        return r.read()

def decode(packed, genes):
    raw = gzip.decompress(packed) if packed[:2] == b'\x1f\x8b' else packed
    magic, n, universe = struct.unpack_from('<8sII', raw)
    if magic != b'SLARF001' or universe != len(genes):
        raise ValueError('Invalid SLAR_GD result file')
    offset = 16+2*n
    bits = 0
    for i in range(n):
        delta = 0
        for shift in range(5):
            b = raw[offset]; offset += 1
            delta |= (b & 127) << (7*shift)
            if b < 128:
                break
        else:
            raise ValueError('Invalid score varint')
        bits = delta if i == 0 else bits-delta
        score = struct.unpack('<f', struct.pack('<I', bits))[0]
        gi = struct.unpack_from('<H', raw, 16+2*i)[0]
        yield i+1, genes[gi], format(score, '.9g'), score
    if offset != len(raw):
        raise ValueError('Unexpected trailing data')

def decode_gene(raw, diseases):
    magic,n,universe=struct.unpack_from('<8sII',raw)
    if magic!=b'SLARG001' or universe!=len(diseases):
        raise ValueError('Invalid gene-oriented result file')
    offset=16+4*n;bits=0
    for i in range(n):
        delta=0
        for shift in range(5):
            b=raw[offset];offset+=1;delta|=(b&127)<<(7*shift)
            if b<128:break
        else:raise ValueError('Invalid score varint')
        bits=delta if i==0 else bits-delta
        score=struct.unpack('<f',struct.pack('<I',bits))[0]
        di=struct.unpack_from('<H',raw,16+2*i)[0]
        original_rank=struct.unpack_from('<H',raw,16+2*n+2*i)[0]
        yield i+1,diseases[di],format(score,'.9g'),score,original_rank
    if offset!=len(raw):raise ValueError('Unexpected trailing data')


def main():
    p = argparse.ArgumentParser(description=__doc__)
    selection = p.add_mutually_exclusive_group(required=True)
    selection.add_argument('--disease', help='Disease CUI, e.g. C0007120')
    selection.add_argument('--gene', help='Gene symbol, e.g. TP53; export candidate diseases')
    selection.add_argument('--all', action='store_true', help='Download every disease, one CSV per disease')
    p.add_argument('--base-url', default=DEFAULT_BASE)
    p.add_argument('--output', required=True)
    args = p.parse_args()
    catalog = json.loads(get(args.base_url, 'catalog.json'))
    index = json.loads(get(args.base_url, 'gene-index.json' if args.gene else 'full-index.json'))
    if brotli is None:
        p.error('Install the Brotli decoder first: python -m pip install Brotli')
    block_index = {b['file']:b for b in index['blocks']}
    cached_file = None
    cached_raw = None
    entries = ([dict(g, file=g['fullFile'], offset=g['fullOffset'], length=g['fullLength'], candidates=g['candidateCount']) for g in index['genes'] if g['symbol'].upper()==args.gene.upper()]
               if args.gene else index['files'] if args.all else [e for e in index['files'] if e['disease_id'] == args.disease.upper()])
    if not entries:
        p.error('Query is not present in the result index')
    names = {d['id']:d['name'] for d in catalog['diseases']}
    for count, entry in enumerate(entries, 1):
        if cached_file != entry['file']:
            packed = get(args.base_url, entry['file'])
            if hashlib.sha256(packed).hexdigest() != block_index[entry['file']]['sha256']:
                raise ValueError('Result block checksum mismatch: '+entry['file'])
            cached_raw = brotli.decompress(packed)
            if cached_raw[:8] != b'SLARB001':
                raise ValueError('Invalid result block')
            cached_file = entry['file']
        raw = cached_raw[entry['offset']:entry['offset']+entry['length']]
        if hashlib.sha256(raw).hexdigest() != entry['sha256']:
            raise ValueError('Result checksum mismatch')
        dest = Path(args.output)/f"{entry['disease_id']}.csv" if args.all else Path(args.output)
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open('w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            if args.gene:
                w.writerow(['gene_symbol','rank','disease_id','disease_name','model_score','disease_gene_rank'])
                rows=0
                for rank,disease,score_text,score,original_rank in decode_gene(raw,catalog['diseases']):
                    w.writerow([entry['symbol'],rank,disease['id'],disease['name'],score_text,original_rank]);rows+=1
                assert rows==entry['candidates']
                print(f"{entry['symbol']}: {rows:,} diseases -> {dest}",flush=True)
                continue
            w.writerow(['disease_id','disease_name','rank','gene_symbol','model_score','score_band','annotation'])
            rows = 0
            for rank, symbol, score_text, score in decode(raw, catalog['genes']):
                band = 'high' if score >= .7 else 'medium' if score >= .3 else 'low'
                note = 'Discontinued FPEVF record replaced by DEPDC5; baseline known; original rank retained' if entry['disease_id'] == 'C2239176' and symbol == 'FPEVF' else ''
                w.writerow([entry['disease_id'],names[entry['disease_id']],rank,symbol,score_text,band,note]); rows += 1
            assert rows == entry['candidates']
        print(f"{count}/{len(entries)}: {entry['disease_id']} - {rows:,} candidates -> {dest}", flush=True)

if __name__ == '__main__':
    main()
