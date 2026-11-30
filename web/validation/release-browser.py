"""Release regression against the canonical build and the bundled dictionary."""
from pathlib import Path
import os, shutil, json
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
html=(root/'dist'/'index.html').read_text()
with sync_playwright() as pw:
    executable=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium') or shutil.which('google-chrome')
    browser=pw.chromium.launch(executable_path=executable,args=['--no-sandbox'])
    for width,height in [(320,568),(390,844),(1024,768)]:
        p=browser.new_page(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce')
        p.set_default_timeout(10000)
        errors=[]; remote=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.on('request',lambda r:remote.append(r.url) if r.url.startswith(('http:','https:')) else None)
        legacy={'schema':3,'progress':{'financial':{'due':'2030-01-01T00:00:00.000Z','lastReviewed':'2026-11-29T00:00:00.000Z','reviews':4,'lastRating':'good','interval':86400000}},'prefs':{'goal':20,'budgetMinutes':30},'saved':{'financial':True},'football':{'kit':'away','matches':[]}}
        p.evaluate('''legacy=>{const store=new Map([['wordworld_state_v1',JSON.stringify(legacy)]]);Object.defineProperty(window,'localStorage',{value:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)}})}''',legacy)
        p.set_content(html)
        assert p.evaluate('words.length>=5530 && WWPreviewExam.size===5530')
        assert p.evaluate('state.progress.financial.due')==legacy['progress']['financial']['due']
        assert p.evaluate('state.progress.financial.attempts')==4
        assert p.evaluate('state.savedWords.includes("financial") && state.football.kit==="away"')
        assert p.evaluate('JSON.parse(localStorage.getItem(Migration.LEGACY_KEY)).schema===3')
        assert p.evaluate('Object.getPrototypeOf(state.progress)===null')
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        p.locator('[data-view=library]').click();p.locator('#search').fill('financial')
        p.locator('#words .word-row').filter(has_text='financial').first.click()
        expect(p.locator('#detail h2')).to_have_text('financial')
        expect(p.locator('#detail button',has_text='已收藏')).to_be_visible()
        p.locator('#detail button',has_text='学习这个词').click();expect(p.locator('#wl-word')).to_have_text('financial')
        p.locator('#wl-reveal').click();expect(p.locator('#wl-meaning')).to_be_visible();p.locator('#wl-ratings button[data-wl-rating=good]').click()
        assert p.evaluate('state.progress.financial.attempts')==5
        p.locator('#wl-close').click();p.locator('#sheet-grabber').click();p.locator('[data-view=profile]').click();p.locator('#sheet-settings-tab').click()
        p.locator('details.ww11-settings').filter(has_text='学习记录备份与恢复').locator('summary').click()
        expect(p.locator('#backup-export')).to_be_visible();expect(p.locator('#backup-import')).to_be_visible()
        assert p.evaluate('Migration.encode(state,localStorage.getItem(Migration.LEGACY_KEY)).legacy.schema===3')
        assert not errors,errors
        assert not remote,remote
        p.close();print('PASS release integration',width,flush=True)
    browser.close()
