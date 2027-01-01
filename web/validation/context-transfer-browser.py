from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
 for width,height in ((320,568),(390,844),(1024,768)):
  p=b.new_page(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce')
  p.set_default_timeout(5000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.goto((root/'dist'/'index.html').as_uri())
  p.evaluate("""async()=>{
   const now=Date.now(),day=86400000;
   const record={due:new Date(now+day).toISOString(),interval:2*day,attempts:3,
    lastRating:'good',lastReviewed:new Date(now-2*day).toISOString()};
   state.skills['exam-context-account']=record;
   state.progress.abandon={...record,due:new Date(now-1000).toISOString()};
   await save();render();
  }""")
  p.locator('#pg-start').click()
  p.locator('#wl-reveal').click()
  p.locator('[data-wl-rating=good]').click()
  p.locator('#wl-next').click()
  p.locator('#wl-transfer').click()
  expect(p.locator('#exam-body .exam-passage-text')).to_contain_text('A museum')
  assert not p.locator('#exam-body .exam-cue').count()
  p.locator('#exam-body .exam-skip').first.click()
  assert p.evaluate('state.contextTransfer.length===0')
  p.locator('.context-confirm').click()
  expect(p.locator('#exam-body .exam-result')).to_contain_text('正确选项')
  assert p.evaluate('state.contextTransfer.length===1 && !state.contextTransfer[0].correct && Date.parse(state.skills["exam-context-account"].due)<=Date.now() && state.skills["exam-context-account"].attempts===3')
  p.locator('#exam-body button',has_text='返回小结').click()
  p.locator('#wl-next').click()
  p.wait_for_function('!state.activeSession')
  assert p.evaluate("""()=>{
   const route=adaptiveRoute(),practice=skillRoute();
   return route.kind==='practice'&&route.practiceDue===1&&wordPlan().due.length===0
    &&practice.tasks.length===1&&practice.tasks[0].skillId==='exam-context-account'&&practice.tasks[0].review;
  }""")
  # Successful practice after a failed first attempt unlocks a different context after seven days.
  p.evaluate("""async()=>{
   const now=Date.now(),day=86400000;
   state.contextTransfer[0].at=new Date(now-8*day).toISOString();
   const record=state.skills['exam-context-account'];
   record.lastReviewed=new Date(now-2*day).toISOString();
   record.due=new Date(now+day).toISOString();
   await save();render();examUI.openContextTransfer(1);
  }""")
  expect(p.locator('#exam-body .exam-passage-text')).to_contain_text('Two clinics')
  p.locator('#exam-body .exam-option').nth(p.evaluate('WordWorldContextTransfer.bank[1].correct')).click()
  p.locator('.context-confirm').click()
  expect(p.locator('#exam-body .exam-result')).to_have_text('理解正确')
  p.locator('#exam-body button',has_text='继续').click()
  p.locator('#exam-body button',has_text='返回').click()
  expect(p.locator('#exam-dialog')).not_to_be_visible()
  assert p.evaluate('JSON.parse(localStorage.getItem(key)).contextTransfer.length===2 && state.contextTransfer[1].correct')
  p.locator('#roadmap-home').click()
  expect(p.locator('#transfer-summary')).to_contain_text('0/1')
  assert not errors,errors
  p.close()
  print('PASS context transfer',width,flush=True)
 b.close()
