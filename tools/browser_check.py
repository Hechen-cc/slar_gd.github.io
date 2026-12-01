"""Check both search directions against frozen source scores in a real browser."""
from pathlib import Path
import csv
import json
import os
import sys
import numpy as np

SITE=Path(__file__).resolve().parents[1]
PROJECT=SITE.parents[1]
sys.path.insert(0,str(PROJECT/'sites/slar-gd-browser/.qa/python'))
from playwright.sync_api import sync_playwright

OUT=Path(os.environ.get('SLAR_QA_OUT',str(PROJECT/'output/web/slar_gd_bidirectional_20261201/local')))
BASE=os.environ.get('SLAR_QA_URL','http://127.0.0.1:8771/SLAR_GD/').rstrip('/')+'/'
OUT.mkdir(parents=True,exist_ok=True)
metadata=json.loads((PROJECT/'results/rank256_final_unknown_rankings/metadata.json').read_text(encoding='utf-8'))
mi=metadata['model_names'].index('hgb_lore_sirer_rank256')
scores=np.load(PROJECT/'results/rank256_final_unknown_rankings/scores.npy',mmap_mode='r')[mi]
ranks=np.load(PROJECT/'results/rank256_final_unknown_rankings/ranks.npy',mmap_mode='r')[mi]
checks=[]
errors=[]

def passed(message):
    checks.append(message);print('PASS',message,flush=True)

def wait(page):
    page.wait_for_function("document.querySelector('#results').getAttribute('aria-busy')==='false' && document.querySelectorAll('#ranking-body tr').length>0")

def rows(page):
    return page.locator('#ranking-body tr').evaluate_all('(xs)=>xs.map(x=>({...x.dataset}))')

def get_csv(page,button,name):
    with page.expect_download() as event:page.locator(button).click()
    event.value.save_as(str(OUT/name))
    return list(csv.DictReader((OUT/name).open(encoding='utf-8-sig',newline='')))

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe',headless=True)
    context=browser.new_context(viewport={'width':1440,'height':1150},accept_downloads=True)
    p=context.new_page();p.on('pageerror',lambda error:errors.append(str(error)))
    p.goto(BASE+'?disease=C0007120&lang=zh',wait_until='networkidle');wait(p)
    di=metadata['diseases'].index('C0007120');valid=np.flatnonzero(ranks[di]);order=valid[np.argsort(ranks[di,valid])]
    assert p.locator('#summary-count').inner_text()=='8,933'
    assert [r['gene'] for r in rows(p)]==[metadata['genes'][i] for i in order[:20]]
    assert [r['score'] for r in rows(p)]==[format(float(scores[di,i]),'.9g') for i in order[:20]]
    passed('Disease search preserves original gene ranks and exact source scores')
    p.locator('[data-limit="50"]').click();assert len(rows(p))==50
    p.locator('[data-limit="100"]').click();assert len(rows(p))==100
    p.locator('#page-number').fill('90');p.locator('#page-number').press('Tab')
    assert len(rows(p))==33 and rows(p)[-1]['rank']=='8933'
    passed('20/50/100-row paging reaches the final disease candidate')
    p.locator('#tab-profile').click()
    bins=json.loads(p.locator('#score-chart metadata[data-distribution]').text_content())
    expected=np.histogram(np.asarray(scores[di,valid],dtype=np.float64),bins=np.arange(80,101)/100)[0][::-1]
    assert [b['count'] for b in bins['bins']]==expected.tolist()
    assert bins['total']==int(expected.sum()) and bins['matchingTotal']==8933 and p.locator('#score-chart svg').get_attribute('data-scale')=='linear'
    p.locator('#histogram-scale').click();assert p.locator('#score-chart svg').get_attribute('data-scale')=='log'
    p.locator('#histogram-scale').click()
    passed('Descending histogram counts only source scores ≥ 0.80; log/linear toggle works')
    p.locator('#view-profile').screenshot(path=str(OUT/'disease-distribution-zh.png'))
    for kind in ['svg','png']:
        with p.expect_download() as event:p.locator(f'[data-export-{kind}="score-chart"]').click()
        dest=OUT/('score-distribution.'+kind);event.value.save_as(str(dest));assert dest.stat().st_size>10000
    passed('Distribution chart exports real SVG and PNG files')
    p.locator('[data-search-mode="gene"]').click();wait(p)
    assert p.locator('#result-title').inner_text()=='TP53' and 'mode=gene' in p.url
    assert p.locator('#browse-button').inner_text()=='浏览基因目录'
    gi=metadata['genes'].index('TP53');dids=np.flatnonzero(ranks[:,gi]);gorder=dids[np.argsort(-scores[dids,gi],kind='stable')]
    assert p.locator('#summary-count').inner_text()==f'{len(gorder):,}'
    assert [r['entity'] for r in rows(p)]==[metadata['diseases'][i] for i in gorder[:100]]
    assert [r['score'] for r in rows(p)]==[format(float(scores[i,gi]),'.9g') for i in gorder[:100]]
    passed('Gene search covers all 12,938 TP53 candidates with original scores')
    exported=get_csv(p,'#download-full','TP53-complete.csv')
    assert len(exported)==len(gorder)
    assert [r['disease_id'] for r in exported]==[metadata['diseases'][i] for i in gorder]
    assert [r['model_score'] for r in exported]==[format(float(scores[i,gi]),'.9g') for i in gorder]
    assert [int(r['disease_gene_rank']) for r in exported]==[int(ranks[i,gi]) for i in gorder]
    passed('Gene CSV preserves all original score bits and within-disease ranks')
    p.locator('[data-band="medium"]').click()
    expected_count=int(np.count_nonzero((scores[gorder,gi].astype(float)>=.3)&(scores[gorder,gi].astype(float)<.7)))
    assert p.locator('#summary-count').inner_text()==f'{expected_count:,}'
    exported=get_csv(p,'#download-button','TP53-medium.csv');assert len(exported)==expected_count
    p.locator('#clear-score').click();p.locator('#gene-filter').fill(metadata['diseases'][gorder[20]])
    assert len(rows(p))==1 and rows(p)[0]['rank']=='21'
    p.locator('#clear-score').click()
    passed('Reverse search supports full-list score groups, CUI filtering and CSV')
    p.locator('#browse-button').click();assert p.locator('#catalog-title').inner_text()=='浏览基因目录'
    assert '8,947' in p.locator('#catalog-count').inner_text()
    p.locator('#catalog-search').fill('BRCA1');p.locator('#catalog-list button').first.click();wait(p)
    assert p.locator('#result-title').inner_text()=='BRCA1'
    p.locator('#tab-network').click();assert p.locator('.network-node').count()==20
    p.locator('#network-zoom-in').click();assert p.locator('#network-chart svg').get_attribute('data-zoom')=='1.200'
    p.locator('.network-node').first.focus();p.keyboard.press('Enter');assert p.locator('#selection-panel').is_visible()
    assert '原始候选列表' in p.locator('#selected-note').inner_text()
    passed('Gene catalog selects a gene; reverse network and candidate details work')
    p.locator('[data-search-mode="disease"]').click();wait(p)
    assert p.locator('#browse-button').inner_text()=='浏览疾病目录'
    p.locator('#browse-button').click();assert '13,074' in p.locator('#catalog-count').inner_text()
    p.locator('#catalog-search').fill('C0007120');p.locator('#catalog-list button').click();wait(p)
    p.locator('#tab-table').click();assert rows(p)[0]['gene']==metadata['genes'][order[0]]
    passed('Switching back restores disease search and its own disease catalog')
    p.locator('#language-button').click();assert p.locator('[data-search-mode="gene"]').inner_text()=='Gene'
    p.locator('[data-search-mode="gene"]').click();wait(p)
    p.locator('#disease-search').fill('egfr');p.locator('#disease-search').press('ArrowDown');p.locator('#disease-search').press('Enter');wait(p)
    assert p.locator('#result-title').inner_text()=='EGFR'
    saved=p.url;p.reload(wait_until='networkidle');wait(p);assert p.locator('#result-title').inner_text()=='EGFR' and p.url==saved
    p.go_back(wait_until='networkidle');wait(p)
    passed('Case-insensitive keyboard search, English UI, sharing URLs and history work')
    p.goto(BASE+'?disease=C2239176&lang=zh');wait(p)
    assert p.locator('#ranking-body tr').first.get_attribute('data-gene')=='FPEVF'
    assert p.locator('.gene-note').count()==1
    p.locator('#disease-search').fill('<script>');p.locator('#search-form').evaluate('(x)=>x.requestSubmit()')
    assert p.locator('#search-feedback').inner_text()
    passed('Existing alias annotation and invalid search handling are retained')
    p.goto(BASE+'?disease=C0002418&lang=zh&view=profile');wait(p)
    p.locator('#view-profile').screenshot(path=str(OUT/'amblyopia-distribution-zh.png'))
    p.goto(BASE+'?mode=gene&query=TP53&lang=zh');wait(p)
    p.locator('#results').screenshot(path=str(OUT/'gene-results-zh.png'))
    mobile=browser.new_page(viewport={'width':390,'height':844});mobile.on('pageerror',lambda error:errors.append(str(error)))
    mobile.goto(BASE+'?mode=gene&query=EGFR&lang=zh&view=profile');wait(mobile)
    assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert mobile.locator('[data-search-mode="gene"]').is_visible()
    assert mobile.locator('#score-chart .distribution-bin').count()==20
    mobile.locator('#view-profile').screenshot(path=str(OUT/'mobile-gene-distribution.png'))
    mobile.locator('#tab-network').click();assert mobile.locator('.network-node').count()==10
    mobile.screenshot(path=str(OUT/'mobile-gene.png'),full_page=True)
    passed('Mobile gene/disease controls, histogram and network fit a 390px screen')
    failure=context.new_page();failure.on('pageerror',lambda error:errors.append(str(error)))
    failure.route('**/gene-blocks/**',lambda route:route.fulfill(status=503,body='Unavailable'))
    failure.goto(BASE+'?mode=gene&query=TP53&lang=zh',wait_until='networkidle')
    failure.wait_for_function("document.querySelector('#results').getAttribute('aria-busy')==='false'")
    assert failure.locator('#table-message button').inner_text()=='重试'
    failure.unroute('**/gene-blocks/**');failure.locator('#table-message button').click();wait(failure)
    passed('Failed gene data request shows a working retry without stale results')
    assert not errors,errors
    passed('No uncaught JavaScript errors in either query direction')
    (OUT/'browser-audit.json').write_text(json.dumps({'url':BASE,'checks':checks,'pageErrors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
    browser.close()
