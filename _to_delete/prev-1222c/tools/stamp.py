import os
import threading, http.server, socketserver, functools, os, json, sys
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
socketserver.ThreadingTCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',8770),functools.partial(Q,directory=os.environ.get('PUB','public')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
JS="""()=>{const R=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [Math.round(r.left),Math.round(r.top),Math.round(r.right),Math.round(r.bottom)]};
return {vw:innerWidth,stamp:R('.wb-stamp'),card:R('.wb-card'),dl:R('.wb-dl'),f:R('.wb-f'),holes:R('.wb-holes'),tag:R('.wb-tag'),board:R('.wb-board'),sw:document.documentElement.scrollWidth,cw:document.documentElement.clientWidth,
 stampText:getComputedStyle(document.querySelector('.wb-stamp')).opacity}}"""
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome')
    for n,(w,h,m) in {'d':(1440,900,False),'m':(390,844,True)}.items():
        pg=br.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=m,has_touch=m).new_page()
        pg.goto('http://127.0.0.1:8770/afspraak/',wait_until='load'); pg.wait_for_timeout(3500)
        pg.click('input[name=w][value=asap]',force=True); pg.click('[data-ap-next]')
        pg.click('input[name=x][value=geluid]',force=True); pg.click('[data-ap-next]'); pg.click('[data-ap-next]')
        pg.fill('input[name=n]','Test'); pg.fill('input[name=p]','040 244 2687')
        pg.click('[data-ap-done]'); pg.wait_for_timeout(2500)
        pg.evaluate("document.querySelector('.wb').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1500)
        print(n,json.dumps(pg.evaluate(JS)))
        pg.screenshot(path=f'{out}/{n}-afspraak-done.png')
    br.close()
