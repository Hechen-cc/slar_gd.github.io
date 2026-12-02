"""Build display-only disease definitions using exact catalog CUI mappings.

NCI definitions distributed by NCBI MedGen (CC BY 4.0) take priority for their
descriptive wording. Disease Ontology definitions (CC0) fill gaps. Other MedGen sources are not
republished. No model data, predictions, or reviewed pair evidence are changed.
"""
from collections import Counter, defaultdict
from pathlib import Path
import argparse
import gzip
import hashlib
import json
import re
from urllib.request import Request, urlopen

SITE = Path(__file__).resolve().parents[1]
PROJECT = SITE.parents[1]
DATA = SITE / 'web/data'
CACHE = SITE / '.qa/disease-descriptions'
MEDGEN_URL = 'https://ftp.ncbi.nlm.nih.gov/pub/medgen/MGDEF.RRF.gz'
RETRIEVED = '2026-12-02'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--doid', type=Path, default=PROJECT / 'data/raw/lore/doid.obo')
    args = parser.parse_args()
    catalog = json.loads((DATA / 'catalog.json').read_text(encoding='utf-8'))
    targets = {d['id'] for d in catalog['diseases']}
    text = args.doid.read_text(encoding='utf-8')
    version = re.search(r'^data-version: (.+)$', text, re.M).group(1)
    candidates = defaultdict(list)
    for block in text.split('[Term]')[1:]:
        if re.search(r'^is_obsolete: true$', block, re.M):
            continue
        term = re.search(r'^id: (DOID:\d+)$', block, re.M)
        name = re.search(r'^name: (.+)$', block, re.M)
        definition = re.search(r'^def: "((?:[^"\\]|\\.)*)"', block, re.M)
        if not all((term, name, definition)):
            continue
        definition = re.sub(r'\\(.)', r'\1', definition.group(1))
        record = {'name': name.group(1), 'definition': definition,
                  'source': 'Disease Ontology', 'sourceId': term.group(1),
                  'sourceUrl': 'https://purl.obolibrary.org/obo/' + term.group(1).replace(':', '_'),
                  'license': 'CC0-1.0', 'version': version,
                  'mapping': 'exact UMLS_CUI cross-reference'}
        for cui in set(re.findall(r'^xref: UMLS_CUI:(C\d+)(?:\s|$)', block, re.M)) & targets:
            candidates[cui].append(record)
    records = {cui: rows[0] for cui, rows in candidates.items() if len(rows) == 1}
    CACHE.mkdir(parents=True, exist_ok=True)
    medgen = CACHE / 'MGDEF.RRF.gz'
    if not medgen.exists():
        with urlopen(Request(MEDGEN_URL, headers={'User-Agent': 'SLAR_GD-Annotations/1.0'}), timeout=60) as response:
            medgen.write_bytes(response.read())
    nci = defaultdict(set)
    with gzip.open(medgen, 'rt', encoding='utf-8') as handle:
        for line in handle:
            parts = line.rstrip('\n').split('|')
            if len(parts) >= 4 and parts[0] in targets and parts[2] == 'NCI' and parts[3] == 'N':
                nci[parts[0]].add(parts[1])
    for cui, definitions in nci.items():
        if len(definitions) == 1:
            records[cui] = {'definition': next(iter(definitions)),
                            'source': 'NCBI MedGen · NCI', 'sourceId': cui,
                            'sourceUrl': 'https://www.ncbi.nlm.nih.gov/medgen/?term=' + cui,
                            'license': 'CC-BY-4.0', 'retrieved': RETRIEVED,
                            'mapping': 'exact MedGen CUI; NCI definition only'}
    output = {'schemaVersion': 1, 'retrieved': RETRIEVED,
              'role': 'Display-only general definitions; not gene–disease association evidence or model inputs',
              'sources': {
                  'doid': {'version': version, 'license': 'CC0-1.0',
                           'url': 'https://disease-ontology.org/',
                           'sha256': hashlib.sha256(args.doid.read_bytes()).hexdigest()},
                  'nciMedgen': {'url': MEDGEN_URL, 'retrieved': RETRIEVED,
                                'license': 'CC-BY-4.0',
                                'attribution': 'NCI Thesaurus, Enterprise Vocabulary Services, National Cancer Institute; distributed by NCBI MedGen',
                                'terms': 'https://evs.nci.nih.gov/ftp1/NCI_Thesaurus/ThesaurusTermsofUse.htm',
                                'sha256': hashlib.sha256(medgen.read_bytes()).hexdigest()}},
              'diseases': dict(sorted(records.items()))}
    path = DATA / 'disease-annotations.json'
    path.write_text(json.dumps(output, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    report = {'catalogDiseases': len(targets), 'withDefinition': len(records),
              'sources': dict(Counter(r['source'] for r in records.values())),
              'ambiguousDoidMappingsNotUsed': sum(len(rows) > 1 for rows in candidates.values()),
              'withoutDefinition': len(targets - records.keys()), 'bytes': path.stat().st_size}
    (CACHE / 'audit.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
    print(json.dumps(report, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
