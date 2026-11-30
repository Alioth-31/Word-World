from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
html=(root/'dist'/'Word-World.html').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
 for width,height in ((320,568),(390,844),(1024,768)):
  p=b.new_page(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce');p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.evaluate('''()=>{const values=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)}})}''');p.set_content(html)
  p.evaluate('''()=>{const now=Date.now();state.skills['exam-context-account']={due:new Date(now+86400000).toISOString(),interval:2*86400000,attempts:3,lastRating:'good',lastReviewed:new Date(now-2*86400000).toISOString()};save();render();}''')
  assert p.evaluate('adaptiveRoute().kind')=='transfer'
  expect(p.locator('#pg-home-title')).to_have_text('陌生语篇检测');p.locator('#pg-start').click();expect(p.locator('#exam-dialog')).to_be_visible();expect(p.locator('#exam-body .exam-passage-text')).to_contain_text('A museum')
  assert not p.locator('#exam-body .exam-cue').count()
  p.locator('#exam-body .exam-skip').click();expect(p.locator('#exam-body .exam-result')).to_contain_text('正确选项')
  assert p.evaluate('state.contextTransfer.length===1 && !state.contextTransfer[0].correct && Date.parse(state.skills["exam-context-account"].due)<=Date.now() && state.skills["exam-context-account"].attempts===3')
  assert p.evaluate('JSON.parse(localStorage.getItem(key)).contextTransfer.length')==1
  p.locator('#exam-body button',has_text='继续').click();expect(p.locator('#exam-dialog-title')).to_have_text('陌生语篇检测完成');p.locator('#exam-body button',has_text='返回').click();expect(p.locator('#exam-dialog')).not_to_be_visible()
  assert p.evaluate('adaptiveRoute().review')
  # Independent second context after a successful repair and seven days.
  p.evaluate('''()=>{const now=Date.now();state.contextTransfer[0].at=new Date(now-8*86400000).toISOString();state.skills['exam-context-account'].lastReviewed=new Date(now-2*86400000).toISOString();state.skills['exam-context-account'].due=new Date(now-1000).toISOString();render();}''')
  assert p.evaluate('adaptiveRoute().kind')=='transfer'
  p.locator('#pg-start').click();expect(p.locator('#exam-body .exam-passage-text')).to_contain_text('Two clinics');p.locator('#exam-body .exam-option').nth(p.evaluate('WordWorldContextTransfer.bank[1].correct')).click();expect(p.locator('#exam-body .exam-result')).to_have_text('理解正确');p.locator('#exam-body button',has_text='继续').click();p.locator('#exam-body button',has_text='返回').click();expect(p.locator('#exam-dialog')).not_to_be_visible();assert p.evaluate('state.contextTransfer.length===2 && state.contextTransfer[1].correct && adaptiveRoute().review')
  p.locator('#roadmap-home').click();expect(p.locator('#transfer-summary')).to_contain_text('0/1');p.locator('#sheet-back').click()
  assert not errors,errors;p.close();print('PASS context transfer',width,flush=True)
 b.close()
