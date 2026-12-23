from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
    c=br.new_context(viewport={'width':1440,'height':900}); 
    for u in ['/en/','/']:
        g=c.new_page(); g.goto('http://127.0.0.1:8775'+u+'?skip=1',wait_until='load'); g.wait_for_timeout(1500)
        for y in (.3,.6,1):
            g.evaluate(f"()=>{{const y=(document.documentElement.scrollHeight-innerHeight)*{y};scrollTo(0,y)}}"); g.wait_for_timeout(600)
            print(u,y,g.evaluate("()=>{const t=document.querySelector('.tg');const r=t.getBoundingClientRect();return [scrollY,document.documentElement.scrollHeight,Math.round(r.left),Math.round(r.top),Math.round(r.bottom)]}"))
        g.screenshot(path='_review/r10/dbg-'+u.strip('/').replace('/','')+'.png'); g.close()
