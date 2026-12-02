"""Check shipped result integrity and relative paths; never train or run a predictor."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib
import json
from urllib.parse import urlsplit, unquote

ROOT=Path(__file__).resolve().parents[1]
WEB=ROOT/'web'

def require(value,message):
    if not value:raise ValueError(message)

def main():
    catalog=json.loads((WEB/'data/catalog.json').read_text(encoding='utf-8'))
    index=json.loads((WEB/'data/full-index.json').read_text(encoding='utf-8'))
    provenance=json.loads((WEB/'data/provenance.json').read_text(encoding='utf-8'))
    require(index['modelBranch']=='hgb_lore_sirer_rank256','Wrong model branch')
    require(index['candidateCount']==catalog['candidateCount']==116842258,'Wrong candidate count')
    require(len(catalog['genes'])==8947 and len(catalog['diseases'])==len(index['files'])==13074,'Wrong catalog dimensions')
    require(len(index['blocks'])==103,'Missing result blocks')
    known_blocks={}
    for block in index['blocks']:
        path=WEB/'data'/block['file']
        require(path.is_file(),f'Missing block: {path}')
        require(path.stat().st_size==block['bytes'],f'Incorrect size: {path}')
        require(hashlib.sha256(path.read_bytes()).hexdigest()==block['sha256'],f'Checksum mismatch: {path}')
        known_blocks[block['file']]=block
    total=0
    for disease,record in zip(catalog['diseases'],index['files']):
        require(disease['id']==record['disease_id'],'Disease order mismatch')
        require(disease['fullFile']==record['file'] in known_blocks,'Wrong result block reference')
        require(disease['candidateCount']==record['candidates'],'Wrong per-disease count')
        require(disease['fullOffset']==record['offset'] and disease['fullLength']==record['length'],'Wrong byte range')
        total+=record['candidates']
    require(total==116842258,'Candidate total mismatch')
    gene_index=json.loads((WEB/'data/gene-index.json').read_text(encoding='utf-8'))
    require(gene_index['modelBranch']==index['modelBranch'],'Wrong reverse model branch')
    require(gene_index['candidateCount']==total,'Reverse candidate count mismatch')
    require([g['symbol'] for g in gene_index['genes']]==catalog['genes'],'Reverse gene catalog mismatch')
    reverse_blocks={}
    for block in gene_index['blocks']:
        path=WEB/'data'/block['file']
        require(path.is_file() and path.stat().st_size==block['bytes'],'Missing gene result block')
        require(hashlib.sha256(path.read_bytes()).hexdigest()==block['sha256'],'Gene block checksum mismatch')
        reverse_blocks[block['file']]=block
    require(sum(g['candidateCount'] for g in gene_index['genes'])==total,'Reverse record total mismatch')
    require(all(g['fullFile'] in reverse_blocks and g['fullOffset']>0 and g['fullLength']>16 for g in gene_index['genes']),'Invalid gene block references')
    annotations=json.loads((WEB/'data/annotations.json').read_text(encoding='utf-8'))
    require(annotations['taxon']==9606,'Annotation species mismatch')
    require(set(annotations['genes']).issubset(set(catalog['genes'])),'Annotation catalog mismatch')
    require(all(len(g.get('function','').split())<=25 for g in annotations['genes'].values()),'Function preview exceeds source excerpt limit')
    require(len(annotations['caseEvidence'])==60 and sum(e['directSupport'] for e in annotations['caseEvidence'].values())==55,'Reviewed evidence counts differ from manuscript records')
    disease_annotations=json.loads((WEB/'data/disease-annotations.json').read_text(encoding='utf-8'))
    definitions=disease_annotations['diseases']
    require(set(definitions).issubset({d['id'] for d in catalog['diseases']}),'Disease definition catalog mismatch')
    require(all(r['definition'].strip() and r['sourceUrl'].startswith('https://') for r in definitions.values()),'Missing definition or source')
    require(all(r['source'] in ['Disease Ontology','NCBI MedGen · NCI'] and r['license'] in ['CC0-1.0','CC-BY-4.0'] for r in definitions.values()),'Unexpected definition source')
    require(definitions['C0037274']['sourceId']=='C0037274' and definitions['C0012833']['sourceId']=='C0012833','Example disease definition mismatch')
    class Paths(HTMLParser):
        def handle_starttag(self,tag,attrs):
            for name,value in attrs:
                if name not in ['src','href'] or not value or value.startswith('#'):continue
                url=urlsplit(value)
                if url.scheme or url.netloc:continue
                require(not url.path.startswith('/'),'Absolute asset path breaks project Pages')
                local=WEB/unquote(url.path)
                require(local.exists(),f'Missing HTML resource: {value}')
    html=(WEB/'index.html').read_text(encoding='utf-8');Paths().feed(html)
    require('https://hechen-cc.github.io/SLAR_GD/' in html,'Wrong canonical URL')
    reader=(WEB/'data/read_results.py').read_text(encoding='utf-8')
    require("DEFAULT_BASE = 'https://hechen-cc.github.io/SLAR_GD/data/'" in reader,'Wrong reader data URL')
    for name in ['index.html','app.js','data/read_results.py','data/README.txt']:
        require('chatgpt.site' not in (WEB/name).read_text(encoding='utf-8'),f'Old host in {name}')
    require(provenance['repository']=='https://github.com/Hechen-cc/SLAR_GD','Wrong repository')
    print(json.dumps({'diseaseBlocks':len(known_blocks),'geneBlocks':len(reverse_blocks),'diseases':13074,'genes':8947,'candidatePairs':total,'allBlockHashesVerified':True,'relativeAssetPathsVerified':True,'githubPagesUrl':'https://hechen-cc.github.io/SLAR_GD/'},indent=2))

if __name__=='__main__':main()
