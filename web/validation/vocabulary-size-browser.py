from pathlib import Path
import os
import re
import shutil
from playwright.sync_api import sync_playwright, expect

root = Path(__file__).resolve().parents[1]
html = (root / 'dist' / 'index.html').read_text(encoding='utf-8')

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=os.environ.get('CHROMIUM_PATH') or shutil.which('chromium'),
        args=['--no-sandbox'],
    )
    for width, height in ((320, 568), (390, 844), (1024, 768)):
        page = browser.new_page(viewport={'width': width, 'height': height}, offline=True, reduced_motion='reduce')
        page.set_default_timeout(5000)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.evaluate('''() => {
          const values = new Map();
          Object.defineProperty(window, 'localStorage', {value: {
            getItem: k => values.get(k) ?? null,
            setItem: (k, v) => values.set(k, String(v)),
            removeItem: k => values.delete(k)
          }});
        }''')
        page.set_content(html)
        page.locator('[data-view="profile"]').first.click()
        page.locator('#vocab-size-open').click()
        expect(page.locator('#vocab-size-dialog')).to_be_visible()
        page.locator('.vs-mode').first.click()
        step = page.locator('#vocab-size-step')
        expect(step).to_have_text('预检测 1/8')
        page.get_by_role('button', name='认识', exact=True).click()
        expect(step).to_have_text('预检测 2/8')
        page.get_by_role('button', name='跳过预检测').click()
        expect(step).to_have_text('第 1 题')
        expect(page.locator('.vs-clock-value')).to_have_text(re.compile(r'^00:1[345]$'))

        word = page.locator('.vs-word')
        first = word.inner_text()
        page.locator('.vs-unknown').click()
        expect(step).to_have_text('第 2 题')
        expect(page.locator('.vs-question-meta')).to_contain_text('收集作答样本')
        second = word.inner_text()
        page.locator('.vs-previous').click()
        expect(step).to_have_text('第 1 题')
        expect(word).to_have_text(first)
        expect(page.locator('.vs-unknown')).to_have_attribute('aria-pressed', 'true')
        expect(page.locator('.vs-clock')).to_have_count(0)
        page.locator('.vs-unsure').click()
        expect(step).to_have_text('第 2 题')
        page.locator('#vocab-size-close').click()
        expect(page.locator('#navigation-sheet')).to_be_visible()
        page.locator('#vocab-size-open').click()
        page.locator('#vocab-size-dialog').get_by_role('button', name=re.compile('继续检测')).click()
        expect(word).to_have_text(second)
        assert page.evaluate('JSON.parse(localStorage.getItem(key)).vocabularySize.session.answers[0]') == -2

        max_items = page.evaluate('WordWorldVocabularySize.limits.quick.max')
        for index in range(2, max_items + 1):
            expect(step).to_have_text(re.compile(rf'^(第 {index} 题|完成)$'))
            if step.inner_text() == '完成':
                break
            if index == 13:
                expect(page.locator('.vs-range')).to_contain_text('估计范围')
            page.locator('.vs-unknown').click()
        expect(step).to_have_text('完成')
        page.get_by_role('button', name='查看检测报告').click()
        assert 0 <= int(re.match(r'[0-9,]+', page.locator('.vs-score').inner_text()).group().replace(',', '')) < 1000
        assert page.evaluate('''state.vocabularySize.history.length === 1 && state.vocabularySize.session === null
          && Object.keys(state.progress).length === 0 && Object.keys(state.skills).length === 0''')
        expect(page.locator('.vs-exam h4')).to_have_text(['大学英语四级', '大学英语六级', '考研英语一', '雅思'])
        expect(page.locator('.vs-exam-overlap').first).to_contain_text('研究分组区间之外')
        page.get_by_text('查看研究分组', exact=True).first.click()
        expect(page.locator('.vs-exam-study').first.get_by_role('table')).to_be_visible()
        expect(page.locator('.vs-band')).to_have_count(5)
        expect(page.locator('.vs-timing')).to_contain_text('首答中位用时')
        page.get_by_text('查看答案', exact=True).click()
        expect(page.locator('.vs-review li').first).to_be_visible()
        page.get_by_role('button', name='返回检测记录').click()
        expect(page.locator('.vs-history-row')).to_have_count(1)
        year = page.evaluate('''() => {
          const year = WordWorldExamLibrary.years[0];
          for (const group of WordWorldExamLibrary.groups(year).filter(group => group.type === 'reading')) {
            state.paperPractice[group.key] = {checked: true, answers: Object.fromEntries(group.questions.map(q => [q.number, q.answer]))};
          }
          return year;
        }''')
        page.locator('.vs-history-row').first.click()
        expect(page.locator('.vs-exam-measured')).to_have_text(f'{year} 年 · 已核对真题 · 阅读 A 40/40 分')
        page.get_by_role('button', name='返回检测记录').click()
        page.locator('.vs-mode').first.click()
        expect(step).to_have_text('预检测 1/8')
        page.locator('#vocab-size-close').click()
        assert not errors, errors
        page.close()
        print('PASS vocabulary size', width, flush=True)
    browser.close()
