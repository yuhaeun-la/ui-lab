#!/usr/bin/env python3
"""recent.design 에서 실험 후보를 찾는다.
  python3 tools/recent.py            Interface, Motion 의 최근 글 목록 (이미 쓴 것은 "쓴 것" 표시)
  python3 tools/recent.py <slug>     글 하나의 설명, 만든 사람, 원문 주소, 영상 주소 (slug 예: dgbcars-eraser-and-broom-clear)
외부로 보내는 것은 공개 페이지를 읽는 요청뿐이다."""
import re, sys, json, urllib.request
from pathlib import Path
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA}), timeout=25).read().decode('utf-8', 'ignore')
def used():
    return set(re.findall(r'recent\.design/i/([a-z0-9]+)', (Path(__file__).resolve().parent.parent / 'lab' / 'experiments.js').read_text()))
def feed(cat):
    return re.findall(r'\{id:"([a-z0-9]{6,8})",slug:"([a-z0-9-]+)",title:"([^"]*)",format:"([a-z]+)"', get('https://recent.design/?category=' + cat))
def item(slug):
    h = get('https://recent.design/i/' + slug); i = h.find('slug:"' + slug.split('-', 1)[1] + '"'); s = h[i:i + 60000]; f = lambda p: (re.findall(p, s) or [''])[0]
    return dict(via='https://recent.design/i/' + slug, title=f(r'title:"([^"]*)"'), by=f(r'account:\$R\[\d+\]=\{[^}]*?name:"([^"]*)"'), handle=f(r'handle:"([^"]*)"'),
                url=f(r'url:"(https://(?:x|twitter)\.com/[^"]+/status/[^"]+)"') or f(r'type:"[^"]*",url:"([^"]+)"'), description=f(r'description:"([^"]{0,600})'),
                videos=sorted(set(re.findall(r'https://cdn\.recent\.design/items/[a-z0-9]+/\d+/[0-9x]+\.mp4', s)))[:6], posters=sorted(set(re.findall(r'https://cdn\.recent\.design/items/[a-z0-9]+/\d+/poster/\d+\.webp', s)))[:3])
if __name__ == '__main__':
    if len(sys.argv) > 1: print(json.dumps(item(sys.argv[1]), ensure_ascii=False, indent=1))
    else:
        u = used()
        for cat in ('interface', 'motion'):
            for i, slug, title, fmt in feed(cat): print(f"{cat:9} {'쓴 것' if i in u else '     '} {i}-{slug} | {title}")
