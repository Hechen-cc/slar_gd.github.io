"""Verify separate disease overviews and correctly scoped pair evidence."""
from pathlib import Path
import json
import os
import sys

SITE = Path(__file__).resolve().parents[1]
PROJECT = SITE.parents[1]
sys.path.insert(0, str(PROJECT / 'sites/slar-gd-browser/.qa/python'))
from playwright.sync_api import sync_playwright

BASE = os.environ.get('SLAR_QA_URL', 'http://127.0.0.1:8771/SLAR_GD/').rstrip('/') + '/'
OUT = Path(os.environ.get('SLAR_QA_OUT', str(PROJECT / 'output/web/slar_gd_disease_descriptions_20261202/local')))
OUT.mkdir(parents=True, exist_ok=True)
checks = []
errors = []


def passed(message):
    checks.append(message)
    print('PASS', message, flush=True)


def point(page, index):
    page.locator('.leading-point').nth(index).click()
    page.wait_for_selector('#candidate-biology .annotation-evidence')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='C:/Program Files/Google/Chrome/Application/chrome.exe', headless=True)
    p = browser.new_page(viewport={'width': 1440, 'height': 1150})
    p.on('pageerror', lambda error: errors.append(str(error)))
    p.goto(BASE + '?mode=gene&query=TP53&lang=zh&view=profile', wait_until='networkidle')
    point(p, 0)
    side = p.locator('#selection-panel')
    bio = p.locator('#candidate-biology')
    assert p.locator('#selected-gene').inner_text() == 'Skin disease'
    assert bio.locator('.annotation-definition').inner_text() == 'Any deviation from the normal structure or function of the skin or subcutaneous tissue that is manifested by a characteristic set of symptoms and signs.'
    assert 'NCBI MedGen · NCI' in bio.locator('.annotation-source').inner_text()
    assert bio.locator('.annotation-evidence h4').inner_text() == '基因–疾病关联的文献证据'
    assert bio.locator('.annotation-pair').inner_text() == 'TP53 · Skin disease'
    assert '本站尚未核查' in bio.inner_text() and bio.locator('.evidence-status.supported').count() == 0
    passed('Skin disease has a sourced general definition, separate from the unreviewed TP53–disease evidence')
    assert bio.locator('.annotation-title').count() == 0
    assert bio.get_by_text('模型评分', exact=True).count() == 0
    assert bio.get_by_text('候选疾病排名', exact=True).count() == 0
    assert bio.inner_text().count('C0037274') == 1
    assert side.locator('a').filter(has_text='PubMed').count() == 1
    assert side.locator('a').filter(has_text='NCBI MedGen').count() == 1
    p.keyboard.press('Escape')
    side.screenshot(path=str(OUT / 'skin-disease-sidebar.png'))
    passed('Pinned card has one candidate title, score/rank display, CUI and canonical source-action bar')
    point(p, 4)
    assert p.locator('#selected-gene').inner_text() == 'Dizziness'
    assert bio.locator('.annotation-definition').inner_text() == 'A sensation of lightheadedness, unsteadiness, turning, spinning or rocking.'
    assert 'NCBI MedGen · NCI' in bio.locator('.annotation-source').inner_text()
    assert bio.locator('.annotation-pair').inner_text() == 'TP53 · Dizziness'
    assert 'C0012833' in p.locator('#selected-ncbi').get_attribute('href')
    assert 'Skin disease' not in bio.inner_text()
    passed('Selecting Dizziness replaces the overview, exact CUI links and gene–disease pair without stale text')
    p.locator('#language-button').click()
    p.wait_for_function("document.querySelector('#candidate-biology .annotation-evidence h4')?.textContent==='Gene–disease association evidence'")
    assert bio.locator('.annotation-disease-intro h4').inner_text() == 'Disease / phenotype overview'
    p.locator('.leading-point').first.hover()
    p.wait_for_function("document.querySelector('#candidate-tooltip .annotation-pair')?.textContent==='TP53 · Skin disease'")
    tip = p.locator('#candidate-tooltip')
    assert tip.locator('.annotation-definition').count() == 1
    assert 'Model score' in tip.inner_text() and 'Candidate disease rank' in tip.inner_text()
    assert 'NCBI function summary' not in tip.inner_text()
    passed('English hover card includes the disease overview and the selected pair, with independent score context')
    p.goto(BASE + '?disease=C0007120&lang=zh&view=profile', wait_until='networkidle')
    point(p, 1)
    assert p.locator('#selected-gene').inner_text() == 'MAP2K1'
    assert bio.locator('.annotation-function').count() == 1
    assert bio.locator('.annotation-disease-intro').count() == 0
    assert bio.locator('.annotation-pair').inner_text() == 'MAP2K1 · 肺癌'
    assert bio.locator('.evidence-status.supported').count() == 1
    assert bio.locator('a[href="https://pubmed.ncbi.nlm.nih.gov/26609480/"]').count() == 1
    p.wait_for_function("document.querySelector('#selected-ncbi').href==='https://www.ncbi.nlm.nih.gov/gene/5604'")
    assert bio.locator('.annotation-links').count() == 0
    p.keyboard.press('Escape')
    side.screenshot(path=str(OUT / 'MAP2K1-sidebar.png'))
    passed('Disease-to-gene view retains MAP2K1 function, reviewed lung-cancer PMID and exact NCBI Gene link')
    partial = browser.new_page()
    partial.on('pageerror', lambda error: errors.append(str(error)))
    partial.route('**/data/annotations.json', lambda route: route.fulfill(status=503, body='Unavailable'))
    partial.goto(BASE + '?mode=gene&query=TP53&lang=zh&view=profile', wait_until='networkidle')
    point(partial, 0)
    assert partial.locator('#candidate-biology .annotation-definition').count() == 1
    assert '文献核查信息暂不可用' in partial.locator('#candidate-biology').inner_text()
    assert '本站尚未核查' not in partial.locator('#candidate-biology').inner_text()
    passed('A review-data outage preserves the disease overview and is distinguished from an unreviewed pair')
    missing = browser.new_page()
    missing.on('pageerror', lambda error: errors.append(str(error)))
    missing.route('**/data/disease-annotations.json', lambda route: route.fulfill(status=503, body='Unavailable'))
    missing.goto(BASE + '?mode=gene&query=TP53&lang=zh&view=profile', wait_until='networkidle')
    point(missing, 0)
    assert '暂无可直接对齐的疾病简介' in missing.locator('#candidate-biology').inner_text()
    assert missing.locator('#selected-ncbi').is_visible()
    assert missing.locator('.leading-point').count() == 10
    passed('Missing optional definitions retain identity, query results and the MedGen source link')
    mobile = browser.new_page(viewport={'width': 390, 'height': 844})
    mobile.on('pageerror', lambda error: errors.append(str(error)))
    mobile.goto(BASE + '?mode=gene&query=TP53&lang=zh&view=profile', wait_until='networkidle')
    point(mobile, 0)
    mobile.keyboard.press('Escape')
    assert mobile.locator('#candidate-biology .annotation-definition').count() == 1
    assert mobile.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    mobile.locator('#selection-panel').screenshot(path=str(OUT / 'mobile-disease-sidebar.png'))
    passed('Mobile tap opens a complete readable disease overview and evidence card without page overflow')
    assert not errors, errors
    (OUT / 'pair-evidence-audit.json').write_text(json.dumps({'url': BASE, 'checks': checks, 'pageErrors': errors}, ensure_ascii=False, indent=2), encoding='utf-8')
    browser.close()
