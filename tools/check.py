#!/usr/bin/env python3
"""실험과 첫 화면을 실제 브라우저로 검사한다. 통과하지 못하면 0 이 아닌 값으로 끝난다.
  python3 tools/check.py <key>   demos/<key>/ 와 첫 화면을 검사
  python3 tools/check.py         첫 화면만 검사
준비: pip install playwright pillow  (Chrome 이 없으면 python3 -m playwright install chromium)
찍은 그림은 /tmp/lab_check_<key>.jpg, /tmp/lab_check_site.jpg 에 남는다. 그림을 반드시 직접 본다."""
import asyncio, sys, os, re, functools, threading, http.server, socketserver
from pathlib import Path
from PIL import Image, ImageChops, ImageStat
from playwright.async_api import async_playwright
ROOT = Path(__file__).resolve().parent.parent
KEY = sys.argv[1] if len(sys.argv) > 1 else None
FAIL = []
def gate(ok, what):
    print(('통과  ' if ok else '실패  ') + what, flush=True)
    if not ok: FAIL.append(what)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
def serve():
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    s = socketserver.ThreadingTCPServer(('127.0.0.1', 0), functools.partial(H, directory=str(ROOT)))
    threading.Thread(target=s.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{s.server_address[1]}/'
def moved(a, b): return sum(ImageStat.Stat(ImageChops.difference(Image.open(a).convert('RGB'), Image.open(b).convert('RGB'))).mean) / 3
FPS = "()=>new Promise(r=>{let n=0;const t=performance.now();(function f(){n++;performance.now()-t<2000?requestAnimationFrame(f):r(Math.round(n/2))})()})"
OV = '[document.documentElement.scrollWidth-innerWidth,document.documentElement.scrollHeight-innerHeight]'
def watch(p, base):
    er, out = [], []
    p.on('pageerror', lambda e: er.append(str(e)[:160])); p.on('console', lambda m: er.append(m.text[:160]) if m.type == 'error' else None)
    p.on('request', lambda r: out.append(r.url[:80]) if not (r.url.startswith(base) or r.url.startswith('data:') or r.url.startswith('blob:') or re.match(r'https://(fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.jsdelivr\.net)/', r.url)) else None)
    return er, out
async def demo(b, base, w, tag):
    c = await b.new_context(viewport={'width': w, 'height': 460}, device_scale_factor=2, has_touch=w < 500, is_mobile=w < 500); p = await c.new_page(); er, out = watch(p, base)
    T = f'/tmp/lab_check_{KEY}_{tag}'; await p.goto(base + f'demos/{KEY}/')
    await p.wait_for_timeout(1500); await p.screenshot(path=T + '0.png'); await p.wait_for_timeout(2500); await p.screenshot(path=T + '1.png')
    fps = await p.evaluate(FPS); ov = await p.evaluate(OV)
    gate(not er, f'{tag} 오류 없음 {er[:3]}'); gate(not out, f'{tag} 허용되지 않은 외부 요청 없음 {out[:3]}'); gate(ov == [0, 0], f'{tag} 스크롤이 생기지 않음 {ov}')
    gate(moved(T + '0.png', T + '1.png') > .12, f'{tag} 손대지 않아도 스스로 움직임')
    band = Image.open(T + '1.png').convert('L').crop((0, 460 - 120, w * 2, 460 + 120)); gate(ImageStat.Stat(band).stddev[0] > 6, f'{tag} 가운데 띠(120px)가 비어 있지 않음')
    y = 230; await p.mouse.move(w * .2, y); await p.mouse.down(); await p.mouse.move(w * .55, y, steps=16); await p.screenshot(path=T + '2.png'); await p.mouse.move(w * .82, y, steps=12); await p.mouse.up()
    await p.wait_for_timeout(800); await p.screenshot(path=T + '3.png')
    print(f'참고  {tag} 초당 프레임 {fps} (클라우드처럼 그래픽 장치가 없으면 낮게 나온다), 끌었을 때 화면 변화 {moved(T + "1.png", T + "2.png"):.2f}', flush=True)
    er2 = [e for e in er]; gate(not er2, f'{tag} 끈 뒤에도 오류 없음 {er2[:3]}'); await c.close()
async def site(b, base, w, h, tag):
    c = await b.new_context(viewport={'width': w, 'height': h}, has_touch=w < 500, is_mobile=w < 500); p = await c.new_page(); er, _ = watch(p, base)
    await p.goto(base); await p.wait_for_timeout(2500)
    n = await p.evaluate('window.LAB.length'); nos = await p.evaluate("[...document.querySelectorAll('.dr .no')].map(e=>+e.textContent)")
    gate(len(nos) == n and nos == sorted(set(nos), reverse=True), f'{tag} 서랍 {len(nos)}개, 번호가 겹치지 않고 큰 것부터 {nos[:6]}')
    await p.screenshot(path=f'/tmp/lab_check_site_{tag}0.png')
    noref = await p.evaluate("[...document.querySelectorAll('.dr')].filter(d=>![...d.querySelectorAll('.more h3')].some(h=>h.textContent==='Reference'&&h.parentElement.querySelector('a[href^=http]'))).map(d=>d.id)")
    gate(not noref, f'{tag} 모든 서랍에 Reference 와 원문 주소가 있음 {noref}')
    for k in ([KEY] if KEY else []) + [await p.evaluate("document.querySelector('.dr').id")]:
        d = p.locator(f'#{k}'); gate(await d.count() == 1, f'{tag} 서랍 #{k} 있음')
        if await d.count() != 1: continue
        await d.locator('.face').click(); await p.wait_for_timeout(2600)
        gate(await d.evaluate("d=>d.classList.contains('open')&&d.querySelector('.note').offsetHeight>80"), f'{tag} #{k} 열리고 메모가 보임')
        st = d.locator('.stage')
        if await st.count(): gate(bool(await st.get_attribute('src')), f'{tag} #{k} 무대를 불러옴')
        await p.screenshot(path=f'/tmp/lab_check_site_{tag}1.png'); await d.locator('.face').click(); await p.wait_for_timeout(1000)
    gate(not er, f'{tag} 첫 화면 오류 없음 {er[:3]}'); ov = (await p.evaluate(OV))[0]; gate(ov == 0, f'{tag} 가로로 넘치지 않음 {ov}'); await c.close()
def sheet(names, out, width=1100):
    ims = [Image.open(n).convert('RGB') for n in names if os.path.exists(n)]
    if not ims: return
    ims = [i.resize((width, int(i.height * width / i.width))) if i.width > i.height else i.resize((int(i.width * 640 / i.height), 640)) for i in ims]
    o = Image.new('RGB', (max(i.width for i in ims), sum(i.height + 8 for i in ims)), 'white'); y = 0
    for i in ims: o.paste(i, (0, y)); y += i.height + 8
    o.save(out, quality=80); print('그림  ' + out, flush=True)
async def main():
    base = serve(); pw = await async_playwright().start()
    try: b = await pw.chromium.launch(channel='chrome', args=['--use-angle=metal', '--ignore-gpu-blocklist'])
    except Exception: b = await pw.chromium.launch()
    jobs = [site(b, base, 1440, 900, 'pc'), site(b, base, 390, 844, 'm')] + ([demo(b, base, 1440, 'pc'), demo(b, base, 390, 'm')] if KEY else [])
    for r in await asyncio.gather(*[asyncio.wait_for(j, 50) for j in jobs], return_exceptions=True):
        if r is not None: gate(False, '검사가 끝까지 돌지 못함 ' + repr(r)[:200])
    if KEY: sheet([f'/tmp/lab_check_{KEY}_pc{i}.png' for i in range(4)] + [f'/tmp/lab_check_{KEY}_m1.png'], f'/tmp/lab_check_{KEY}.jpg')
    sheet(['/tmp/lab_check_site_pc0.png', '/tmp/lab_check_site_pc1.png', '/tmp/lab_check_site_m1.png'], '/tmp/lab_check_site.jpg')
    print('결과  ' + ('모두 통과' if not FAIL else f'실패 {len(FAIL)}개'), flush=True); os._exit(1 if FAIL else 0)
asyncio.run(main())
