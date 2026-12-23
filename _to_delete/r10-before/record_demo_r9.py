#!/usr/bin/env python3
"""Garage Bontenbal: demo-видео прокрутки главной 1280x720 ~40 с -> sites/garage-bontenbal-eindhoven-demo.mp4 (H.264, ≤ 20 МБ).
Адаптация apk-huijsmans-tilburg/_notes/record_demo.py для Linux VM (device_bash): системного Chrome/GPU нет, а record_video Playwright
под SwiftShader теряет время (видео сжималось до 18 с) -> покадровая съёмка: кадр k -> scroll = H*map(k/NF) (та же кривая, что ?demo=1 в site.js),
скриншот JPEG; затем склейка 30 fps. r9: весь прогон одним вызовом `shoot 0 600` (~0.13 с/кадр, ~80 с) — без стыков перезагрузки; для частичной пересъёмки кусок начинается с прогрева 24 кадрами без съёмки, перед каждым кадром — ожидание готовности клипов (WAIT).
Свой сервер 8772 в этом же процессе (закрывается в конце).  Из корня фабрики:
  python3 sites/garage-bontenbal-eindhoven/_notes/record_demo.py shoot <k0> <k1>     # кадры k0..k1-1 в _notes/_rec/f00000.jpg…
  python3 sites/garage-bontenbal-eindhoven/_notes/record_demo.py join                 # -> mp4"""
import os, subprocess, threading, http.server, functools, sys, time
N = os.path.dirname(os.path.abspath(__file__)); SITE = os.path.dirname(N); PUB = os.path.join(SITE, 'public')
OUT = os.path.join(os.path.dirname(SITE), 'garage-bontenbal-eindhoven-demo.mp4'); TMP = os.path.join(N, '_rec')
SEC, FPS = 40, 15; NF = SEC * FPS
EXTRA = os.environ.get('REC_EXTRA', '')
MAP = "t=>{const pts=[[0,0],[.04,.004],[.42,.3],[.72,.58],[1,1]];for(let k=1;k<pts.length;k++)if(t<=pts[k][0]){const[a,A]=pts[k-1],[b,B]=pts[k],u=(t-a)/(b-a),e=u*u*(3-2*u);return A+(B-A)*e}return 1}"
WAIT = "()=>new Promise(r=>{const t0=performance.now();(function f(){const v=window.__film?__film.vids():[];if(v.every(([ok,rs])=>rs<0||rs>=2)||performance.now()-t0>1500)requestAnimationFrame(()=>requestAnimationFrame(r));else requestAnimationFrame(f)})()})"
def shoot(k0, k1):
    from playwright.sync_api import sync_playwright
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8772), functools.partial(Q, directory=PUB)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    os.makedirs(TMP, exist_ok=True)
    with sync_playwright() as p:
        br = p.chromium.launch(args=['--disable-gpu', '--enable-unsafe-swiftshader',   # с --use-angle=swiftshader скриншоты после прокрутки замедлялись экспоненциально
             '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars'])
        pg = br.new_page(viewport={'width': 1280, 'height': 720})
        pg.goto('http://127.0.0.1:8772/' + '?skip=1' + EXTRA, wait_until='load')
        pg.evaluate(f"window.__map={MAP};window.__go2=t=>{{const y=(document.documentElement.scrollHeight-innerHeight)*__map(t);window.__lenis?__lenis.scrollTo(y,{{immediate:true}}):scrollTo(0,y)}}")
        pg.evaluate(f"__go2({k0 / NF})"); pg.wait_for_timeout(2500 if k0 else 3500)
        for k in range(max(0, k0 - 24), k0): pg.evaluate(f"__go2({k / NF})"); pg.wait_for_timeout(35); pg.evaluate(WAIT)   # r9: прогрев — 24 кадра до начала куска без съёмки (стык куска = продолжение прогона)
        cdp = pg.context.new_cdp_session(pg); t0 = time.time()
        import base64
        for k in range(k0, k1):
            pg.evaluate(f"__go2({k / NF})"); pg.wait_for_timeout(35)
            pg.evaluate(WAIT)   # r9: ждём, пока догрузятся/досикаются клипы фильма (иначе на стыке клипов подпись новая, а кадр старый)
            d = cdp.send('Page.captureScreenshot', {'format': 'jpeg', 'quality': 88})['data']
            open(os.path.join(TMP, f'f{k:05d}.jpg'), 'wb').write(base64.b64decode(d))
            if k % 20 == 0: print('k', k, f'{time.time() - t0:.0f}s', flush=True)
        print('frames', k0, k1, f'{(time.time() - t0) / max(1, k1 - k0):.3f}s/frame'); br.close()
    srv.shutdown()
def join():
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(TMP, 'f%05d.jpg'), '-vf', 'minterpolate=fps=30:mi_mode=blend,format=yuv420p',
                    '-c:v', 'libx264', '-preset', 'slow', '-crf', '21', '-maxrate', '4M', '-bufsize', '8M', '-movflags', '+faststart', '-an', OUT], check=True)
    print('video', OUT, os.path.getsize(OUT))
if __name__ == '__main__':
    if sys.argv[1] == 'shoot': shoot(int(sys.argv[2]), int(sys.argv[3]))
    else: join()
