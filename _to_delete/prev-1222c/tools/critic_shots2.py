import threading, http.server, socketserver, functools, os, sys, json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
socketserver.ThreadingTCPServer.allow_reuse_address=True
srv=socketserver.ThreadingTCPServer(('127.0.0.1',8772),functools.partial(Q,directory=os.environ.get('PUB','public')))
threading.Thread(target=srv.serve_forever,daemon=True).start()
out=sys.argv[1]; os.makedirs(out,exist_ok=True)
U='http://127.0.0.1:8772'
A=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
errs=[]
def sc(pg,f,sel=None):
    if sel: pg.evaluate("([s,f])=>{const e=document.querySelector(s);const y=e.offsetTop+(e.offsetHeight-innerHeight)*f;window.__lenis?__lenis.scrollTo(y,{immediate:true}):scrollTo(0,y)}",[sel,f])
    else: pg.evaluate("f=>{const y=(document.documentElement.scrollHeight-innerHeight)*f;window.__lenis?__lenis.scrollTo(y,{immediate:true}):scrollTo(0,y)}",f)
    pg.wait_for_timeout(4000)
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome',args=A)
    for n,(w,h,m) in {'d':(1440,900,False),'m':(390,844,True)}.items():
        ctx=br.new_context(viewport={'width':w,'height':h},device_scale_factor=1,is_mobile=m,has_touch=m)
        pg=ctx.new_page(); pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda c:c.type=='error' and errs.append(c.text))
        pg.goto(U+'/',wait_until='load'); pg.wait_for_timeout(10000)
        pg.screenshot(path=f'{out}/{n}1-home-hero.png')
        if n=='d':
            sc(pg,.42); pg.screenshot(path=f'{out}/d2-home-42.png')
        pg.goto(U+'/hoe-het-werkt/',wait_until='load'); pg.wait_for_timeout(4000)
        sc(pg,float(os.environ.get('EXF','.3')),'.b3'); pg.screenshot(path=f'{out}/{n}3-hoe-explode.png')
        if n=='m': sc(pg,.55,'.b3'); pg.screenshot(path=f'{out}/{n}4-hoe-tour.png')
        if n=='d':
            pg.goto(U+'/over-ons/',wait_until='load'); pg.wait_for_timeout(4000); pg.evaluate("()=>{const e=document.querySelector('.ot');const y=e.getBoundingClientRect().top+scrollY+120;window.__lenis?__lenis.scrollTo(y,{immediate:true}):scrollTo(0,y)}"); pg.wait_for_timeout(4000); pg.screenshot(path=f'{out}/d5-over-trust.png')
        else:
            pg.goto(U+'/afspraak/',wait_until='load'); pg.wait_for_timeout(3500)
            pg.click('input[name=w][value=asap]',force=True); pg.click('[data-ap-next]')
            pg.click('input[name=x][value=geluid]',force=True); pg.click('[data-ap-next]'); pg.click('[data-ap-next]')
            pg.fill('input[name=n]','Test'); pg.fill('input[name=p]','040 000 0000')
            pg.click('[data-ap-done]'); pg.wait_for_timeout(2500)
            pg.evaluate("document.querySelector('.wb').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1500)
            pg.screenshot(path=f'{out}/m5-afspraak-stamp.png')
            print('hscroll',pg.evaluate("document.documentElement.scrollWidth-document.documentElement.clientWidth"))
        ctx.close()
    br.close()
print('errs',json.dumps(errs[:10]))
