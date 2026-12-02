"""Browser checks for descending high-score bins and traceable candidate details."""
from pathlib import Path
import json
import os
import sys

SITE=Path(__file__).resolve().parents[1]
PROJECT=SITE.parents[1]
sys.path.insert(0,str(PROJECT/'sites/slar-gd-browser/.qa/python'))
from playwright.sync_api import sync_playwright

BASE=os.environ.get('SLAR_QA_URL','http://127.0.0.1:8771/SLAR_GD/').rstrip('/')+'/'
OUT=Path(os.environ.get('SLAR_QA_OUT',str(PROJECT/'output/web/slar_gd_candidate_details_20261201/charts-local')))
OUT.mkdir(parents=True,exist_ok=True)
checks=[];errors=[]
def passed(message):checks.append(message);print('PASS',message,flush=True)
def ready(page):page.wait_for_selector('.leading-point')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe',headless=True)
    p=browser.new_page(viewport={'width':1440,'height':1150},accept_downloads=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(BASE+'?disease=C0007120&lang=zh&view=profile',wait_until='networkidle');ready(p)
    meta=json.loads(p.locator('#score-chart metadata[data-distribution]').text_content())
    assert meta['minimumScore']==.8 and meta['order']=='descending' and meta['total']==189 and meta['matchingTotal']==8933
    assert [round(b['lower'],2) for b in meta['bins']]==[i/100 for i in range(99,79,-1)]
    assert sum(b['count'] for b in meta['bins'])==189
    passed('High-score chart shows only 189 real scores ≥0.80 in descending 0.99-to-0.80 bins')
    assert p.locator('.leading-point').count()==10 and p.locator('#bar-chart svg').get_attribute('data-kind')=='candidate-line'
    assert p.locator('#bar-chart svg').get_attribute('data-scale')=='local'
    original=p.locator('.leading-point').evaluate_all('(xs)=>xs.map(x=>x.dataset.score)')
    p.locator('#line-scale').click();assert p.locator('#bar-chart svg').get_attribute('data-scale')=='full'
    assert p.locator('.leading-point').evaluate_all('(xs)=>xs.map(x=>x.dataset.score)')==original
    p.locator('#line-scale').click();passed('Top-ten line supports labeled local/full axes without changing scores')
    p.locator('.leading-point').first.hover();p.wait_for_selector('#candidate-tooltip .annotation-name')
    tip=p.locator('#candidate-tooltip');assert 'tumor protein p53' in tip.inner_text() and '7157' in tip.inner_text() and '17p13.1' in tip.inner_text()
    assert '42676040' in tip.inner_text() and '功能实验' in tip.inner_text() and tip.locator('.evidence-status.supported').count()==1
    tip.screenshot(path=str(OUT/'TP53-hover.png'));p.screenshot(path=str(OUT/'hover-desktop.png'))
    passed('Hover shows NCBI gene identity/function plus exact reviewed disease PMID and evidence type')
    p.locator('.leading-point').first.click();p.wait_for_selector('#candidate-biology .annotation-name')
    assert p.locator('#candidate-biology a[href="https://pubmed.ncbi.nlm.nih.gov/42676040/"]').count()==1
    assert p.locator('#selected-ncbi[href="https://www.ncbi.nlm.nih.gov/gene/7157"]').count()==1
    p.locator('.leading-point').nth(1).focus();p.wait_for_function("document.querySelector('#candidate-tooltip').textContent.includes('MAP2K1')")
    p.keyboard.press('Escape');assert p.locator('#candidate-tooltip').is_hidden()
    passed('Click retains linked source details; keyboard focus and Escape work')
    p.locator('.leading-point').nth(9).hover();p.wait_for_function("document.querySelector('#candidate-tooltip').textContent.includes('RPS14')")
    assert '技术内参用途' in tip.inner_text() and tip.locator('.evidence-status.supported').count()==0
    passed('Technical-reference literature is distinguished from direct disease support')
    p.keyboard.press('Escape');p.locator('#view-profile').screenshot(path=str(OUT/'highscores-and-line.png'))
    for kind in ['svg','png']:
        with p.expect_download() as event:p.locator(f'[data-export-{kind}="bar-chart"]').click()
        path=OUT/('top10-line.'+kind);event.value.save_as(str(path));assert path.stat().st_size>5000
    passed('The new candidate line exports complete SVG and PNG')
    # Exact decimal boundaries are tested independently of the float32 source data.
    result=p.evaluate("""()=>{const rows=[1,.99,.8,.799999].map((v,i)=>({symbol:'boundary'+i,value:v,score:String(v),rank:i+1}));window.SlarVisuals.render({rows,disease:{id:'test',name:'Boundary QA'},mode:'disease',lang:'en',view:'profile',logCounts:false});return JSON.parse(document.querySelector('#score-chart metadata[data-distribution]').textContent)}""")
    assert result['total']==3 and result['bins'][0]['count']==2 and result['bins'][-1]['count']==1
    passed('Exact 0.80, 0.99 and 1.00 boundaries are included correctly; values below 0.80 are excluded')
    p.goto(BASE+'?disease=C0002418&lang=zh&view=profile',wait_until='networkidle');ready(p)
    p.locator('.leading-point').first.hover();p.wait_for_selector('#candidate-tooltip .annotation-name')
    assert '本站尚未核查'  in tip.inner_text() and tip.locator('.evidence-status.supported').count()==0
    p.keyboard.press('Escape');p.locator('#view-profile').screenshot(path=str(OUT/'amblyopia-highscores.png'))
    passed('Unreviewed candidate pairs show general gene annotations without fabricated disease support')
    p.goto(BASE+'?mode=gene&query=TP53&lang=en&view=profile',wait_until='networkidle');ready(p)
    p.locator('.leading-point').first.hover();p.wait_for_selector('#candidate-tooltip .annotation-disease-intro')
    assert tip.locator('.annotation-title strong').inner_text()=='Skin disease'
    assert tip.get_attribute('data-candidate-id')=='C0037274' and 'C0037274' in tip.inner_text()
    assert 'TP53' in tip.locator('.annotation-title span').inner_text() and 'No pair-specific review' in tip.inner_text()
    assert tip.locator('.annotation-function').count()==0 and 'Chromosomal location' not in tip.inner_text()
    passed('Gene-to-disease points show the candidate disease as primary content with the query gene as context')
    mobile=browser.new_page(viewport={'width':390,'height':844})
    mobile.on('pageerror',lambda e:errors.append(str(e)))
    mobile.goto(BASE+'?disease=C0007120&lang=zh&view=profile',wait_until='networkidle');ready(mobile)
    assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert mobile.locator('.leading-point').count()==10 and mobile.locator('#score-chart .distribution-bin').count()==20
    mobile.locator('.leading-point').first.click();mobile.wait_for_selector('#candidate-biology .annotation-name')
    mobile.keyboard.press('Escape');mobile.locator('#view-profile').screenshot(path=str(OUT/'mobile-charts.png'))
    passed('390px mobile layout retains all descending bins and supports tap-to-open biology details')
    failure=browser.new_page()
    failure.on('pageerror',lambda e:errors.append(str(e)))
    failure.route('**/data/annotations.json',lambda route:route.fulfill(status=503,body='Unavailable'))
    failure.goto(BASE+'?disease=C0007120&lang=zh&view=profile',wait_until='networkidle');ready(failure)
    failure.locator('.leading-point').first.hover();failure.wait_for_function("document.querySelector('#candidate-tooltip')?.textContent.includes('注释暂不可用')")
    assert failure.locator('#summary-count').inner_text()=='8,933' and failure.locator('#download-full').is_enabled()
    passed('Unavailable annotation service does not break scores, rankings or downloads')
    assert not errors,errors
    (OUT/'chart-audit.json').write_text(json.dumps({'url':BASE,'checks':checks,'pageErrors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
    browser.close()
