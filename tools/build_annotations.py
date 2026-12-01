"""Build traceable gene annotations and the manuscript's reviewed case evidence."""
from pathlib import Path
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor,as_completed
import csv
import gzip
import hashlib
import json
import re
import threading
import time
from urllib.request import Request,urlopen

SITE=Path(__file__).resolve().parents[1]
PROJECT=SITE.parents[1]
DATA=SITE/'web/data'
CACHE=SITE/'.qa/ncbi-annotations'
INFO_URL='https://ftp.ncbi.nlm.nih.gov/gene/DATA/GENE_INFO/Mammalia/Homo_sapiens.gene_info.gz'
DATE='2026-12-01'
CACHE.mkdir(parents=True,exist_ok=True)
gate=threading.Lock()
next_request=0.


def get(url):
    global next_request
    for attempt in range(4):
        with gate:
            delay=max(0,next_request-time.monotonic())
            next_request=max(time.monotonic(),next_request)+.4
        if delay:time.sleep(delay)
        try:
            with urlopen(Request(url,headers={'User-Agent':'SLAR_GD-Annotation-Builder/1.0'}),timeout=60) as r:return r.read()
        except Exception:
            if attempt==3:raise
            time.sleep(2**attempt)


def brief_summary(value):
    value=re.sub(r'\s*\[provided by .*?\]\s*$','',value).strip()
    first=re.split(r'(?<=[.!?])\s+',value,maxsplit=1)[0]
    words=first.split()
    return first if len(words)<=25 else ' '.join(words[:25]).rstrip('.,;:')+'…'


def main():
    catalog=json.loads((DATA/'catalog.json').read_text(encoding='utf-8'))
    info=CACHE/'Homo_sapiens.gene_info.gz'
    downloaded=PROJECT/'output/web/slar_gd_candidate_details_20261201/Homo_sapiens.gene_info.gz'
    if not info.exists():info.write_bytes(downloaded.read_bytes() if downloaded.exists() else get(INFO_URL))
    official=defaultdict(list);aliases=defaultdict(list)
    with gzip.open(info,'rt',encoding='utf-8') as f:
        header=next(f).lstrip('#').rstrip().split('\t')
        for line in f:
            d=dict(zip(header,line.rstrip('\n').split('\t')))
            if d['tax_id']!='9606':continue
            official[d['Symbol']].append(d)
            for name in d['Synonyms'].split('|'):
                if name!='-':aliases[name].append(d)
    records={};unresolved=[]
    for symbol in catalog['genes']:
        matches=official.get(symbol,[]);method='official_symbol'
        if not matches:matches=aliases.get(symbol,[]);method='unique_alias'
        unique={x['GeneID']:x for x in matches}
        if len(unique)!=1:
            unresolved.append(symbol);continue
        row=next(iter(unique.values()))
        records[symbol]={'symbol':symbol,'officialSymbol':row['Symbol'],'geneId':row['GeneID'],
                         'name':row['description'],'chromosome':row['chromosome'],'location':row['map_location'],
                         'type':row['type_of_gene'],'mapping':method,'sourceUrl':'https://www.ncbi.nlm.nih.gov/gene/'+row['GeneID']}
    ids=sorted({r['geneId'] for r in records.values()},key=int)
    def batch(items):
        key=hashlib.sha256(','.join(items).encode()).hexdigest()[:16]
        path=CACHE/(key+'.json')
        if not path.exists():path.write_bytes(get('https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=gene&retmode=json&id='+','.join(items)))
        d=json.loads(path.read_text(encoding='utf-8'))
        if 'result' not in d:raise ValueError('NCBI did not return Gene summaries')
        return d['result']
    summaries={}
    with ThreadPoolExecutor(max_workers=4) as pool:
        jobs=[pool.submit(batch,ids[start:start+150]) for start in range(0,len(ids),150)]
        for i,future in enumerate(as_completed(jobs),1):
            summaries.update(future.result())
            if i%10==0:print(f'NCBI summaries: {i}/{len(jobs)} verified batches',flush=True)
    for symbol,r in records.items():
        d=summaries.get(r['geneId'],{})
        if d and d.get('organism',{}).get('taxid')!=9606:raise ValueError('Annotation species mismatch')
        r['function']=brief_summary(d.get('summary',''))
    evidence={}
    review=PROJECT/'results/rank256_melgene_case_study/evidence_review.tsv'
    with review.open(encoding='utf-8-sig',newline='') as f:
        for row in csv.DictReader(f,delimiter='\t'):
            key=row['disease_id']+'|'+row['gene_symbol']
            pmids=re.findall(r'\b\d{7,9}\b',row['pmid_or_doi'])
            evidence[key]={'status':row['review_status'],'directSupport':row['direct_disease_gene_evidence']=='1',
                           'type':row['evidence_type'],'pmids':pmids,'sourceUrl':row['evidence_source_url'],
                           'summaryZh':row['evidence_summary'],'scopeZh':row['evidence_limitations'],
                           'malaCards':row['malacards_member']=='1','elite':row['malacards_elite']=='1',
                           'cgc':row['cosmic_cgc_member']=='1','identityNote':row.get('gene_identity_status','')}
    output={'schemaVersion':1,'retrieved':DATE,'organism':'Homo sapiens','taxon':9606,
            'sources':{'geneInfo':INFO_URL,'summaries':'https://www.ncbi.nlm.nih.gov/books/NBK3839/',
                       'caseEvidence':'Reviewed literature and database annotations accompanying the manuscript'},
            'geneInfoSha256':hashlib.sha256(info.read_bytes()).hexdigest(),'caseReviewSha256':hashlib.sha256(review.read_bytes()).hexdigest(),'genes':records,'caseEvidence':evidence}
    (DATA/'annotations.json').write_text(json.dumps(output,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
    report={'symbols':len(catalog['genes']),'mapped':len(records),'withFunction':sum(bool(r['function']) for r in records.values()),
            'unresolved':unresolved,'reviewedPairs':len(evidence),'directlySupportedPairs':sum(r['directSupport'] for r in evidence.values()),
            'annotationBytes':(DATA/'annotations.json').stat().st_size,'sources':output['sources']}
    (CACHE/'audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({k:v for k,v in report.items() if k!='unresolved'},ensure_ascii=False,indent=2),flush=True)


if __name__=='__main__':main()
