from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
html=(root/'dist'/'Word-World.html').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
 for width,height in ((320,568),(390,844),(1024,768)):
  p=b.new_page(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce');p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.evaluate('''()=>{const values=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)}})}''');p.set_content(html)
  p.evaluate('''()=>{const now=Date.now();state.progress.abandon={due:new Date(now-1000).toISOString(),interval:7*86400000,attempts:4,lastRating:'good',lastReviewed:new Date(now-7*86400000).toISOString()};save();render();}''')
  before=p.evaluate('JSON.stringify(state.progress.abandon)');assert not p.evaluate('!!state.progress.abandon.recallModel')
  p.locator('#roadmap-home').click();expect(p.locator('#recall-summary')).to_contain_text('词汇 0/1 项');assert p.evaluate('JSON.stringify(state.progress.abandon)')==before;p.locator('#sheet-back').click()
  p.locator('[data-view=library]').click();p.locator('#search').fill('abandon');p.locator('#words .word-row').click();p.locator('#detail button',has_text='学习这个词').click();expect(p.locator('#wl-word')).to_have_text('abandon');p.locator('#wl-reveal').click();p.locator('#wl-ratings button[data-wl-rating=good]').click()
  result=p.evaluate('state.progress.abandon');assert result['attempts']==5 and result['recallModel']['origin']=='legacy' and result['recallModel']['delayedUpdates']==1,result
  assert p.evaluate('Recall.valid(JSON.parse(localStorage.getItem(key)).progress.abandon.recallModel)')
  assert not errors,errors;p.close();print('PASS recall',width,flush=True)
 b.close()
