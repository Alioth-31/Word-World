from pathlib import Path
import os, shutil
from datetime import datetime,timedelta
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
html=(root/'dist'/'index.html').read_text()
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
    for width in (320,390,1024):
        page=browser.new_page(viewport={'width':width,'height':844},offline=True,reduced_motion='reduce');errors=[];remote=[]
        page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:remote.append(r.url) if r.url.startswith(('http:','https:')) else None)
        page.set_default_timeout(5000);page.evaluate('''()=>{const values=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)}})}''');page.set_content(html);page.locator('#roadmap-home').click();assert page.locator('#my-roadmap-panel').is_visible();assert page.locator('#roadmap-chart button').count()==14;assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert page.locator('#roadmap-history button').count()==7; assert page.locator('#roadmap-history button').last.get_attribute('aria-pressed')=='true'
        original=page.evaluate('state.roadmapLedger[day()].planned');page.evaluate("for(let i=1;i<=4;i++) RM.recordDay(state.roadmapLedger,RM.add(day(),-i),8,i===1?8:2,360); renderRoadmap()");assert page.locator('#roadmap-week-actual').inner_text()=='14 / 32';assert '65%' in page.locator('#roadmap-week-adjust').inner_text();page.locator('#roadmap-history button').nth(6).click();assert '实际完成 8' in page.locator('#roadmap-history-detail').inner_text()
        assert page.locator('#roadmap-chart button').nth(1).is_visible();page.locator('#roadmap-chart button').nth(1).click();assert page.locator('#roadmap-chart button').nth(1).get_attribute('aria-pressed')=='true'
        if width==390:page.screenshot(path=str(root/'dist'/'roadmap-390.png'),full_page=True)
        page.locator('#roadmap-edit').click();page.locator('#roadmap-exam').fill((datetime.now()+timedelta(days=10)).strftime('%Y-%m-%d'));page.locator('#roadmap-reserve').select_option('14');page.locator('#roadmap-form button[type=submit]').click();assert page.evaluate('dayInputs().c.newRemaining')==0;assert page.evaluate('state.roadmapLedger[day()].planned')==original;assert '集中巩固' in page.locator('#roadmap-phase').inner_text();assert page.evaluate('roadmapData().window.every(r=>r.new===0)')
        page.locator('#sheet-back').click();assert page.locator('#today').is_visible();assert '考前巩固' in page.locator('#roadmap-home-note').inner_text();page.locator('[data-view=profile]').click();page.locator('#sheet-settings-tab').click();page.locator('#my-roadmap').click();assert page.locator('#my-roadmap-panel').is_visible();page.locator('#roadmap-edit').click();page.locator('#roadmap-exam').fill('');page.locator('#roadmap-form button[type=submit]').click();assert page.evaluate('state.roadmap.exam')=='';page.locator('#sheet-back').click();assert page.locator('#my-settings-panel').is_visible();assert not errors,errors;assert not remote,remote;print('PASS roadmap',width,flush=True);page.close()
    browser.close()
