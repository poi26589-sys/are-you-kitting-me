"""Focused browser checks for the interaction defects found in the requested audit."""
import asyncio
import json
import os
from pathlib import Path
from playwright.async_api import async_playwright

URL = os.environ.get('TEST_URL', 'http://127.0.0.1:3000/')
checks = []

def check(value, label):
    checks.append({'name': label, 'pass': bool(value)})
    assert value, label

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox', '--mute-audio'])
        context = await browser.new_context(viewport={'width': 390, 'height': 844}, has_touch=True)
        await context.add_init_script("""(() => {
          Math.random=()=>0;
          window.__spoken=[];
          class Utterance{constructor(text){this.text=text}}
          Object.defineProperty(window,'SpeechSynthesisUtterance',{value:Utterance});
          Object.defineProperty(window,'speechSynthesis',{value:{cancel(){},getVoices(){return [{name:'Google Taiwan',lang:'zh-TW'},{name:'Google US English',lang:'en-US'}]},speak(u){__spoken.push({text:u.text,lang:u.lang,rate:u.rate,pitch:u.pitch});if(u.onstart)u.onstart();if(u.onend)u.onend()}}});
        })();""")
        page = await context.new_page()
        errors=[]
        page.on('pageerror', lambda e: errors.append(str(e)))
        await page.goto(URL)
        await page.locator('#answer').fill('wrong answer')
        await page.locator('#submit-answer').scroll_into_view_if_needed()
        await page.locator('#submit-answer').evaluate("el=>el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,button:0,pointerId:1,isPrimary:true}))")
        check(await page.locator('#submit-answer').evaluate("el=>el.classList.contains('dodged')"), 'forced evasion starts')
        # No first compatibility click: retry while the evasion flag is still set.
        rect=await page.locator('#submit-answer').bounding_box()
        await page.mouse.click(rect['x']+rect['width']/2, rect['y']+rect['height']/2)
        check(await page.evaluate('Kitting.run.attempts===1'), 'second actual pointer submits even without first click')
        check(await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'), 'evasion stays inside mobile viewport')
        for word in ['wrong again', 'still wrong']:
            await page.locator('#answer').fill(word)
            await page.locator('#answer').press('Enter')
        spoken=await page.evaluate('__spoken')
        check(len(spoken)==5, 'three errors include accidental leak and shy denial')
        check(all(u['lang']=='zh-TW' and u['pitch']==1.15 and u['rate']==.95 for u in spoken[:3]), 'all normal roasts use requested Mandarin parameters')
        check(spoken[-1]['text']=='還、沒、猜、到、嗎？' and spoken[-1]['rate']==.6 and spoken[-1]['pitch']==.7, 'third error adds slow off-key replay')
        await page.locator('#answer').fill('piece of cake')
        await page.locator('#answer').press('Enter')
        check(await page.locator('.kfx-confetti-layer').count()==1, 'victory confetti is immediate')
        check(await page.evaluate("__spoken.at(-1).lang==='en-US' && __spoken.at(-1).text.includes(KittingLevels[0].example)"), 'victory speaks idiom plus adult example')
        await page.evaluate("window.dispatchEvent(new Event('blur'))")
        await page.wait_for_timeout(2150)
        check(not await page.locator('#modal').evaluate("el=>el.hasAttribute('open')"), 'background does not advance to unseen card')
        await page.evaluate("window.dispatchEvent(new Event('focus'))")
        await page.wait_for_timeout(1000)
        check(await page.locator('.mechanism-winning').count()==1 and not await page.locator('#modal').evaluate("el=>el.hasAttribute('open')"), 'return replays visible gag before card')
        await page.wait_for_selector('#modal[open]')
        check(await page.locator('#modal-title').inner_text()=='Piece of cake', 'card opens after resumed two-second gag')
        check(not errors, 'focused normal flow has no uncaught errors')
        await context.close()
        reduced = await browser.new_context(viewport={'width': 390, 'height': 844}, reduced_motion='reduce')
        page = await reduced.new_page()
        await page.goto(URL)
        await page.locator('#answer').fill('easy')
        await page.locator('#answer').press('Enter')
        check(await page.locator('#answer-form').evaluate("el=>getComputedStyle(el).animationName==='none'"), 'reduced motion disables wrong-answer shake')
        await page.locator('#answer').fill('piece of cake')
        await page.locator('#answer').press('Enter')
        check(await page.locator('.kfx-confetti-piece').count()==16, 'reduced motion limits confetti to static 16 pieces')
        check(await page.evaluate("[...document.querySelectorAll('.mechanism-winning .scene,.mechanism-winning .scene *')].every(el=>getComputedStyle(el).animationName==='none')"), 'reduced motion disables authored victory SVG animations')
        await reduced.close()
        await browser.close()
    Path('checks/interaction-regression.json').write_text(json.dumps(checks, ensure_ascii=False, indent=2))
    print('PASS',len(checks),'focused browser interaction regressions',flush=True)

if __name__=='__main__':
    asyncio.run(main())
