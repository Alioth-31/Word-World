from pathlib import Path
import os, shutil
from playwright.sync_api import sync_playwright, expect
root=Path(__file__).resolve().parents[1]
html=(root/'dist'/'Word-World.html').read_text()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),args=['--no-sandbox'])
 for width,height in ((320,568),(390,844),(1024,768)):
  p=b.new_page(viewport={'width':width,'height':height},offline=True,reduced_motion='reduce');p.set_default_timeout(5000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  p.evaluate('''()=>{const values=new Map();Object.defineProperty(window,'localStorage',{value:{getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,String(v)),removeItem:k=>values.delete(k)}})}''');p.set_content(html)
  p.locator('[data-view="profile"]').first.click();p.locator('#vocab-size-open').click();expect(p.locator('#vocab-size-dialog')).to_be_visible();p.locator('.vs-mode').first.click();expect(p.locator('#vocab-size-step')).to_have_text('1 / 40');p.locator('.vs-unknown').click();expect(p.locator('#vocab-size-step')).to_have_text('2 / 40');word=p.locator('.vs-word').inner_text();p.locator('#vocab-size-close').click();expect(p.locator('#navigation-sheet')).to_be_visible();p.locator('#vocab-size-open').click();p.locator('.vs-primary').click();expect(p.locator('.vs-word')).to_have_text(word);assert p.evaluate('JSON.parse(localStorage.getItem(key)).vocabularySize.session.answers.length')==1
  # Finish through actual UI. Use the correct option for remaining questions.
  for i in range(1,40):
   expect(p.locator('#vocab-size-step')).to_have_text(f'{i+1} / 40');idx=p.evaluate('state.vocabularySize.session.items[state.vocabularySize.session.answers.length].order.indexOf(0)');p.locator('.vs-choice').nth(idx).click()
  expect(p.locator('.vs-score')).to_have_text('19,500');assert p.evaluate('state.vocabularySize.history.length===1 && state.vocabularySize.session===null && Object.keys(state.progress).length===0 && Object.keys(state.skills).length===0');assert p.locator('.vs-band').count()==5
  p.locator('.vs-primary').click();expect(p.locator('.vs-history-row')).to_have_count(1);p.locator('.vs-mode').first.click();assert p.evaluate('state.vocabularySize.session.form==="B"');p.locator('#vocab-size-close').click();assert not errors,errors;p.close();print('PASS vocabulary size',width,flush=True)
 b.close()
