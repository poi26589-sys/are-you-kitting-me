"""Requested browser audit; desktop Chromium viewports are not physical phones.
Screenshots are captured by webdev.take_screenshot, not this test runner.
Run: python3 tests/browser.py (requires the sandbox Playwright + Chromium).
"""
import asyncio
import json
import os
from pathlib import Path
from urllib.parse import urlsplit
from playwright.async_api import async_playwright

URL = os.environ.get('TEST_URL', 'http://127.0.0.1:3000/')
OUT = Path('checks')
OUT.mkdir(exist_ok=True)
ANSWERS = [' A PIECE OF CAKE!!! ', 'Break a leg', 'Spill the beans',
           'Bite the bullet', 'Go cold turkey', 'Costs an arm and a leg',
           'Beat about the bush', 'Cut corners', 'Steal Maya’s thunder!',
           "You're barking up the wrong tree."]
LAYOUT = """() => {
 const modal=document.getElementById('modal');
 const heading=document.querySelector('.editorial h2');
 const range=document.createRange();range.selectNodeContents(heading);
 const textRects=[...range.getClientRects()].map(r=>({left:r.left,right:r.right}));
 const box=heading.getBoundingClientRect();
 return {width:innerWidth,overflow:document.documentElement.scrollWidth-innerWidth,
  modalOverflow:modal.open?modal.scrollWidth-modal.clientWidth:0,
  headingClipped:getComputedStyle(document.querySelector('.editorial')).display!=='none' && textRects.some(r=>r.right>box.right+1||r.left<box.left-1),
  inputFont:parseFloat(getComputedStyle(document.getElementById('answer')).fontSize)};
}"""

async def case(p, name, width, deny=False):
    browser = await p.chromium.launch(executable_path='/usr/bin/chromium',
                                      args=['--no-sandbox', '--mute-audio'])
    context = await browser.new_context(viewport={'width':width, 'height':844},
                                       has_touch=width<701, accept_downloads=True)
    if deny:
        await context.add_init_script("""(() => {
          for(const key of ['getItem','setItem'])Object.defineProperty(Storage.prototype,key,{value(){throw Error('Storage denied')}});
          for(const key of ['speechSynthesis','AudioContext','webkitAudioContext'])Object.defineProperty(window,key,{get(){throw Error('Audio denied')}});
        })();""")
    page = await context.new_page()
    errors, requests, failed, checks, layouts = [], [], [], [], []
    page.on('pageerror', lambda e: errors.append({'type':'pageerror','message':str(e)}))
    page.on('console', lambda m: errors.append({'type':'console','message':m.text}) if m.type=='error' else None)
    page.on('request', lambda r: requests.append(r.url))
    page.on('requestfailed', lambda r: failed.append({'url':r.url,'error':r.failure}))
    page.on('response', lambda r: failed.append({'url':r.url,'status':r.status}) if r.status>=400 else None)
    def check(value, label):
        checks.append({'name':label, 'pass':bool(value)})
        if not value: print('FAIL', name, label, flush=True)
    async def layout(label):
        data=await page.evaluate(LAYOUT)
        layouts.append({'state':label, **data})
        check(data['overflow']<=1 and data['modalOverflow']<=1 and not data['headingClipped'], label+' layout fits')
    async def close():
        await page.locator('.close-modal').click()
        await page.wait_for_function('!document.getElementById("modal").open')
    try:
        response=await page.goto(URL,wait_until='load')
        await page.wait_for_function('window.Kitting && document.querySelectorAll(".level-dot").length===10')
        check(response.status==200, 'homepage HTTP 200')
        check(await page.title()=='Are You KITTING Me?', 'exact title')
        check(await page.locator('#answer').is_visible(), 'native input playable immediately')
        await layout('initial')
        if name=='desktop-tablet':
            for w in [701,720,768,820,1000,1001,1024,1280,1440]:
                await page.set_viewport_size({'width':w,'height':900})
                await layout('width '+str(w))
            await page.set_viewport_size({'width':768,'height':844})
        links=await page.locator('a[href]').evaluate_all('(els)=>els.map(e=>e.href)')
        for link in links:
            if urlsplit(link).hostname==urlsplit(URL).hostname:
                r=await context.request.get(link)
                check(r.status==200, 'internal link '+urlsplit(link).path)
        route=await context.request.get(URL.rstrip('/')+'/manus-routes.json')
        check(route.status==200 and (await route.json())['routes']==[{'path':'/','title':'Are You KITTING Me?'}], 'route manifest matches sole page')
        await page.locator('[data-level="9"]').click()
        check(await page.evaluate('Kitting.current===0'), 'locked level does not navigate')
        how='#mobile-how' if width<=700 else '#how-open'
        for selector, label in [(how,'rules'),('#collection-open','locked collection'),('#sound-toggle','audio settings')]:
            await page.locator(selector).click()
            await layout(label)
            await close()
        cat_selector='#cat-surprise' if width<=700 else '.blackcat-svg'
        await page.locator(cat_selector).click()
        check(await page.locator('.blackcat-poked[data-pose="lying"]').count()==1, 'poking leaves black cat lazily lying')
        check(not await page.evaluate('Kitting.run.started'), 'cat does not start puzzle timer')
        await page.locator('#answer').press('Enter')
        check(await page.locator('#answer').get_attribute('aria-invalid')=='true', 'empty answer feedback')
        for wrong in ['easy','wrong answer','still wrong']:
            await page.locator('#answer').fill(wrong)
            await page.locator('#answer').press('Enter')
            if wrong=='easy':
                check(await page.locator('#answer').input_value()=='', 'easy spits text out of input')
        check(await page.locator('#sass-bubble').is_visible(), 'wrong answers have roast bubble')
        check(await page.locator('#answer').get_attribute('aria-invalid')=='true', 'wrong answer remains retryable')
        for n, answer in enumerate(ANSWERS):
            check(await page.evaluate('Kitting.current')==n, f'level {n+1} active')
            await layout(f'level {n+1}')
            stages=await page.evaluate(f'KittingSceneDefs[{n}].stages.map(s=>({{mode:s.mode,target:s.target,count:s.count,drop:s.drop}}))')
            check(len(stages)>=2, f'level {n+1} has multiple mechanisms')
            for s, step in enumerate(stages):
                await page.locator('#scene-art').scroll_into_view_if_needed()
                target=page.locator(f'[data-mech="{step["target"]}"]')
                if step['mode']=='drag' and name!='small-denied':
                    await target.wait_for(state='visible')
                    await page.wait_for_timeout(650)
                    src=await target.bounding_box()
                    dst=await page.locator(f'[data-drop="{step["drop"]}"]').bounding_box()
                    await page.mouse.move(src['x']+src['width']/2,src['y']+src['height']/2)
                    await page.mouse.down()
                    await page.mouse.move(dst['x']+dst['width']/2,dst['y']+dst['height']/2,steps=12)
                    await page.mouse.up()
                else:
                    for hit in range(step['count']):
                        await target.focus()
                        await target.press('Enter')
                check(await page.evaluate('Kitting.mechanism.stage')==s+1 or await page.evaluate('Kitting.mechanism.ready'), f'level {n+1} stage {s+1} completes')
            check(await page.evaluate('Kitting.mechanism.ready'), f'level {n+1} unexpected reveal')
            if n==2:
                check(await page.evaluate('Kitting.beansBlocking') and await page.locator('#answer').get_attribute('readonly') is not None, 'beans spill over input and lock typing')
                bean=page.locator('.kfx-bean').first
                box=await bean.bounding_box()
                await page.mouse.move(box['x']+24,box['y']+24)
                await page.mouse.down()
                await page.mouse.move(box['x']+70,box['y']-35,steps=5)
                await page.mouse.up()
                check(await page.locator('.kfx-bean').count()==13, 'dragging bean genuinely dismisses it')
                for _ in range(2):
                    await page.locator('.kfx-bean').first.focus()
                    await page.locator('.kfx-bean').first.press('Enter')
                check(not await page.evaluate('Kitting.beansBlocking') and await page.locator('#answer').get_attribute('readonly') is None, 'clearing input beans restores typing')
                await page.locator('.kfx-clear-button').click()
            props=page.locator('#scene-art [data-prop]')
            check(await props.count()>=2, f'level {n+1} interactive clues')
            for j in range(await props.count()):
                await props.nth(j).focus()
                await props.nth(j).press('Enter')
                check('visible' in (await page.locator('#egg-message').get_attribute('class')), f'level {n+1} clue {j+1}')
            await page.locator('#letter-hint').click()
            check(await page.locator('#letters').is_hidden(), f'level {n+1} letters start locked')
            await page.locator('#answer').fill('I love you Miss Google')
            await page.locator('#answer').press('Enter')
            check(await page.locator('.letter-word').count()>0, f'level {n+1} letter hint')
            await layout(f'level {n+1} letter hints')
            await page.locator('#hint-open').click()
            check(await page.locator('.hint-keywords').count()==1, f'level {n+1} free hint')
            await layout(f'level {n+1} hint dialog')
            await close()
            if await page.evaluate('Kitting.pranks.buttonAway'):
                await page.locator('#answer').fill('Miss Google is so pretty')
                await page.locator('#answer').press('Enter')
            await page.locator('#answer').fill(answer)
            await page.locator('#answer').press('Enter')
            check(await page.locator('.kfx-confetti-layer').count()==1, f'level {n+1} immediate confetti explosion')
            check(await page.locator('.mechanism-winning svg').count()==1, f'level {n+1} unique combined gag')
            await page.wait_for_selector('#modal[open] [data-action="next"]')
            check(await page.locator('#modal .example-card blockquote').count()==1, f'level {n+1} example card')
            await layout(f'level {n+1} answer card')
            await page.locator('[data-action="next"]').click()
        await page.wait_for_selector('.result-ticket')
        check(await page.evaluate('Kitting.run.finished && Kitting.run.solved.length===10'), 'full completion and frozen clock')
        await layout('result')
        await page.wait_for_function('!document.getElementById("download-score").disabled')
        await page.locator('.card-preview summary').click()
        await page.wait_for_function('document.getElementById("score-image").complete && document.getElementById("score-image").naturalWidth===1080')
        check(await page.locator('#score-image').evaluate('(img)=>img.naturalHeight===1350'), 'real PNG card 1080x1350')
        await layout('expanded PNG preview')
        async with page.expect_download() as download_info:
            await page.locator('#download-score').click()
        download=await download_info.value
        path=await download.path()
        check(Path(path).read_bytes().startswith(b'\x89PNG\r\n\x1a\n'), 'download contains actual PNG')
        await page.locator('[data-action="album"]').click()
        check(await page.locator('button.collection-item').count()==10, 'all ten collected')
        await layout('full collection')
        for n in range(10):
            await page.locator('button.collection-item').nth(n).click()
            check(await page.locator('#modal .example-card').count()==1, f'collection card {n+1} reachable')
            await layout(f'collection card {n+1}')
            await page.locator('[data-action="album"]').click()
        await close()
        if deny:
            check(not await page.evaluate('Kitting.persistent'), 'denied storage uses honest memory mode')
        else:
            await page.reload(wait_until='load')
            await page.wait_for_function('window.Kitting')
            check(await page.evaluate('Kitting.current===9 && Kitting.solved.length===10 && Kitting.run.finished'), 'reload preserves complete run')
        await page.locator('#result-open').click()
        await page.wait_for_selector('.result-ticket')
        await page.locator('[data-action="replay"]').click()
        check(await page.evaluate('Kitting.current===0 && Kitting.run.elapsedMs===0 && Kitting.solved.length===10 && !Kitting.run.started'), 'replay resets clock and retains collection')
        check(not errors, 'zero console errors and uncaught exceptions')
        check(not failed, 'zero failed network resources')
        print('DONE', name, len(checks), 'checks;', sum(not c['pass'] for c in checks), 'failures', flush=True)
        result={'case':name,'checks':checks,'layouts':layouts,'errors':errors,'failed_requests':failed,'requests':requests}
    except Exception as e:
        result={'case':name,'checks':checks,'layouts':layouts,'errors':errors,'failed_requests':failed,'failure':str(e)}
        print('EXCEPTION', name, str(e), flush=True)
    finally:
        await browser.close()
    (OUT/(name+'.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
    return result

async def main():
    async with async_playwright() as p:
        results=await asyncio.gather(case(p,'mobile',390), case(p,'small-denied',320,True), case(p,'desktop-tablet',768))
    (OUT/'browser-summary.json').write_text(json.dumps(results,ensure_ascii=False,indent=2))
    if any('failure' in r or any(not c['pass'] for c in r['checks']) for r in results):
        raise SystemExit(1)
    print('ALL BROWSER AUDIT CHECKS PASSED',flush=True)

if __name__=='__main__':
    asyncio.run(main())
