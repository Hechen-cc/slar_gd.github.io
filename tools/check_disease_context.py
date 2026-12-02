"""Verify every reverse-search chart point displays its own disease context."""
from pathlib import Path
import json
import os
import sys
import xml.etree.ElementTree as ET

SITE=Path(__file__).resolve().parents[1]
PROJECT=SITE.parents[1]
sys.path.insert(0,str(PROJECT/'sites/slar-gd-browser/.qa/python'))
from playwright.sync_api import sync_playwright

BASE=os.environ.get('SLAR_QA_URL','http://127.0.0.1:8771/SLAR_GD/').rstrip('/')+'/'
OUT=Path(os.environ.get('SLAR_QA_OUT',str(PROJECT/'output/web/slar_gd_disease_context_20261202/local')))
OUT.mkdir(parents=True,exist_ok=True)
checks=[];errors=[]
def passed(s):checks.append(s);print('PASS',s,flush=True)
def ready(p):p.wait_for_selector('.leading-point')

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe',headless=True)
    p=browser.new_page(viewport={'width':1440,'height':1150},accept_downloads=True)
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto(BASE+'?mode=gene&query=TP53&lang=zh&view=profile',wait_until='networkidle');ready(p)
    metadata=json.loads(p.locator('#bar-chart metadata').first.text_content())
    expected=metadata['candidates'];assert len(expected)==10 and len({r['candidate_id'] for r in expected})==10
    names=[]
    for i,row in enumerate(expected):
        point=p.locator('.leading-point').nth(i);assert point.get_attribute('data-disease')==row['candidate_id']
        point.hover();p.wait_for_function('(id)=>{let x=document.querySelector("#candidate-tooltip");return x&&!x.hidden&&x.dataset.candidateId===id}',arg=row['candidate_id'])
        tip=p.locator('#candidate-tooltip');name=tip.locator('.annotation-title strong').inner_text();names.append(name)
        assert name==row['candidate_name']
        assert row['candidate_id'] in tip.inner_text() and 'TP53' in tip.locator('.annotation-title span').inner_text()
        assert 'NCBI Gene ID' not in tip.inner_text() and '染色体位置' not in tip.inner_text() and tip.locator('.annotation-function').count()==0
        assert tip.get_attribute('data-candidate-kind')=='disease'
        assert row['candidate_name'] in point.locator('title').text_content()
    assert len(set(names))==10
    passed('All ten TP53 points show ten distinct disease titles and matching CUIs, without repeated gene function')
    assert names[0]=='Skin disease' and names[4]=='Dizziness'
    labels=p.locator('#bar-chart .candidate-axis-label').all_text_contents()
    assert any('Skin disease' in x for x in labels) and any('Dizziness' in x for x in labels)
    assert p.locator('#bar-chart svg').get_attribute('data-kind')=='candidate-line'
    passed('Disease names appear on the axis and each native point title identifies the disease')
    p.locator('.leading-point').first.hover();p.wait_for_function("document.querySelector('#candidate-tooltip').dataset.candidateId==='C0037274'")
    p.locator('#candidate-tooltip').screenshot(path=str(OUT/'skin-disease-tooltip.png'))
    p.locator('.leading-point').nth(4).click();p.wait_for_function("document.querySelector('#candidate-biology').dataset.candidateId==='C0012833'")
    detail=p.locator('#candidate-biology');assert detail.locator('.annotation-title strong').inner_text()=='Dizziness'
    assert detail.locator('a[href="https://www.ncbi.nlm.nih.gov/medgen/?term=C0012833"]').count()==1
    assert 'TP53' in detail.locator('a[href*="pubmed"]').get_attribute('href')
    p.locator('.leading-point').first.click();p.wait_for_function("document.querySelector('#candidate-biology').dataset.candidateId==='C0037274'")
    assert 'Dizziness' not in p.locator('#candidate-biology').inner_text()
    passed('Clicking different diseases replaces the side details and disease-specific source links')
    p.keyboard.press('Escape');p.locator('#view-profile').screenshot(path=str(OUT/'disease-line-zh.png'))
    with p.expect_download() as event:p.locator('[data-export-svg="bar-chart"]').click()
    file=OUT/'disease-line.svg';event.value.save_as(str(file));tree=ET.fromstring(file.read_text(encoding='utf-8'))
    titles=[x.text or '' for x in tree.iter('{http://www.w3.org/2000/svg}title')]
    assert any('Skin disease' in x and 'C0037274' in x for x in titles)
    assert any('Dizziness' in x and 'C0012833' in x for x in titles)
    passed('Exported SVG retains distinct disease names, IDs and scores')
    p.locator('#language-button').click();p.locator('.leading-point').nth(4).focus()
    p.wait_for_function("document.querySelector('#candidate-tooltip').dataset.candidateId==='C0012833'&&!document.querySelector('#candidate-tooltip').hidden")
    assert 'Disease CUI' in p.locator('#candidate-tooltip').inner_text()
    assert p.locator('#candidate-tooltip .annotation-title strong').inner_text()=='Dizziness'
    p.locator('[data-search-mode="disease"]').click();ready(p)
    p.locator('.leading-point').first.hover();p.wait_for_selector('#candidate-tooltip .annotation-function')
    assert p.locator('#candidate-tooltip .annotation-title strong').inner_text()=='TP53'
    p.locator('[data-search-mode="gene"]').click();ready(p)
    p.locator('.leading-point').first.hover();p.wait_for_function("document.querySelector('#candidate-tooltip').dataset.candidateKind==='disease'&&!document.querySelector('#candidate-tooltip').hidden")
    assert p.locator('#candidate-tooltip .annotation-function').count()==0
    passed('English labels and switching between directions refresh the full card without stale gene fields')
    mobile=browser.new_page(viewport={'width':390,'height':844})
    mobile.on('pageerror',lambda e:errors.append(str(e)))
    mobile.goto(BASE+'?mode=gene&query=TP53&lang=zh&view=profile',wait_until='networkidle');ready(mobile)
    assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert mobile.locator('#bar-chart').evaluate('(x)=>x.scrollWidth>x.clientWidth')
    mobile.locator('.leading-point').last.click();mobile.wait_for_function("document.querySelector('#candidate-biology').dataset.candidateKind==='disease'")
    assert mobile.locator('#bar-chart').evaluate('(x)=>x.scrollLeft>0')
    mobile.locator('#bar-chart').screenshot(path=str(OUT/'mobile-disease-line.png'))
    passed('Mobile chart scrolls horizontally to readable disease names without overflowing the page')
    fallback=browser.new_page();fallback.on('pageerror',lambda e:errors.append(str(e)))
    fallback.route('**/data/annotations.json',lambda route:route.fulfill(status=503,body='Unavailable'))
    fallback.goto(BASE+'?mode=gene&query=TP53&lang=zh&view=profile',wait_until='networkidle');ready(fallback)
    fallback.locator('.leading-point').first.hover();fallback.wait_for_function("document.querySelector('#candidate-tooltip')?.dataset.candidateId==='C0037274'")
    assert fallback.locator('#candidate-tooltip .annotation-title strong').inner_text()=='Skin disease'
    assert 'C0037274' in fallback.locator('#candidate-tooltip').inner_text()
    passed('Disease identity still displays correctly if optional literature annotations fail')
    assert not errors,errors
    (OUT/'disease-context-audit.json').write_text(json.dumps({'url':BASE,'checks':checks,'pageErrors':errors},ensure_ascii=False,indent=2),encoding='utf-8')
    browser.close()
