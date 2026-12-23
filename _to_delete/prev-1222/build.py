#!/usr/bin/env python3
"""Garage Bontenbal — Gemmastraat 53, 5612 HT Eindhoven — сборка сайта (NL в корне, /en/).
Запуск из корня фабрики:  python3 sites/garage-bontenbal-eindhoven/_notes/build.py [--no-media]
Механика — копия may-anne-eindhoven/_notes/build.py (данные -> HTML, фильм k/c + manifest, vendor из tools/vendor); раскладки свои (_notes/SECTIONS.md).
 1. media.py: кадры -> webp, клипы -> годные куски по clips_plan.py -> 1920 all-intra + mobile.  2. vendor.  3. Страницы NL+EN, 404 ×2, sitemap, robots, _headers.
Тексты — только публичные данные (имя, адрес, телефон). Часы — «bel even», цен/отзывов нет, WhatsApp/e-mail не публичны.
media.py нужен ffmpeg с libwebp (Linux VM device_bash).
"""
import hashlib, html, json, os, shutil, sys

N = os.path.dirname(os.path.abspath(__file__))
SITE_DIR = os.path.dirname(N)
PUB = os.path.join(SITE_DIR, 'public')
ROOT = os.path.abspath(os.path.join(SITE_DIR, '..', '..'))
VENDOR = os.path.join(ROOT, 'tools', 'vendor')
SITE = 'https://garage-bontenbal-eindhoven.krasnovaanastasiia.workers.dev'   # домен: поменять здесь и пересобрать
ARGS = set(sys.argv[1:])
sys.path.insert(0, N)

VENDOR_FILES = ['three.module.min.js', 'lenis.min.js', 'motion-kit.js', 'motion-kit.css', 'gsap/gsap.min.js', 'gsap/ScrollTrigger.min.js',
                'gsap/SplitText.min.js', 'gsap/ScrambleTextPlugin.min.js', 'gsap/DrawSVGPlugin.min.js', 'gsap/Flip.min.js',
                'three-addons/postprocessing/EffectComposer.js', 'three-addons/postprocessing/RenderPass.js', 'three-addons/postprocessing/ShaderPass.js',
                'three-addons/postprocessing/OutputPass.js', 'three-addons/postprocessing/MaskPass.js', 'three-addons/postprocessing/Pass.js',
                'three-addons/postprocessing/UnrealBloomPass.js', 'three-addons/shaders/CopyShader.js', 'three-addons/shaders/OutputShader.js',
                'three-addons/shaders/LuminosityHighPassShader.js', 'three-addons/environments/RoomEnvironment.js', 'three-addons/utils/BufferGeometryUtils.js']

def copy_vendor():
    for f in VENDOR_FILES:
        s, d = os.path.join(VENDOR, f), os.path.join(PUB, 'assets', 'vendor', f)
        if not os.path.exists(s): print('  нет vendor-файла', f); continue
        os.makedirs(os.path.dirname(d), exist_ok=True)
        if not os.path.exists(d) or open(s, 'rb').read() != open(d, 'rb').read(): shutil.copy2(s, d)
    for s, d in [(os.path.join(SITE_DIR, 'logo.svg'), 'assets/logo.svg'), (os.path.join(PUB, 'favicon.svg'), 'assets/favicon.svg')]:
        d = os.path.join(PUB, d)
        if os.path.exists(s) and (not os.path.exists(d) or open(s, 'rb').read() != open(d, 'rb').read()): shutil.copy2(s, d)

def ver(path):
    p = os.path.join(PUB, path.lstrip('/'))
    return path + '?v=' + (hashlib.md5(open(p, 'rb').read()).hexdigest()[:8] if os.path.exists(p) else '0')

E = html.escape
LANGS = ['nl', 'en']
PAGES = {'home': ('/', '/en/'), 'werk': ('/werkplaats/', '/en/workshop/'), 'hoe': ('/hoe-het-werkt/', '/en/how-it-works/'),
         'afspraak': ('/afspraak/', '/en/appointment/'), 'over': ('/over-ons/', '/en/about/'), 'contact': ('/contact/', '/en/contact/')}
P404 = {'nl': '/404.html', 'en': '/en/404.html'}

exec(open(os.path.join(N, 'content.py'), encoding='utf-8').read())
exec(open(os.path.join(N, 'templates.py'), encoding='utf-8').read())

def write(path, s):
    p = os.path.join(PUB, path.lstrip('/'))
    if p.endswith('/'): p += 'index.html'
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(s)

def main():
    os.makedirs(PUB, exist_ok=True)
    mf = os.path.join(N, '_film_manifest.json')
    if '--no-media' not in ARGS:
        import media; film = media.build_film(); json.dump(film, open(mf, 'w'), indent=1)
    else: film = json.load(open(mf))
    film = {'k': film['k'], 'c': [({k: v for k, v in c.items() if k in ('mp4', 'm', 'a', 'b', 'wipe', 'j')} if c else None) for c in film['c']]}
    copy_vendor()
    for L in LANGS:
        t = T[L]
        for key, fn in PAGE_FN.items():
            write(P(key, L), fn(t, L, film))
        write(P404[L], page_404(t, L))
    urls = ''.join(f'<url><loc>{SITE}{P(k, L)}</loc>' + ''.join(f'<xhtml:link rel="alternate" hreflang="{l}" href="{SITE}{P(k, l)}"/>' for l in LANGS) + '</url>' for k in PAGES for L in LANGS)
    write('/sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">{urls}</urlset>')
    write('/robots.txt', f'User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n')
    write('/_headers', '/assets/*\n  Cache-Control: public, max-age=604800\n/assets/film/*\n  Cache-Control: public, max-age=2592000\n/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n')
    print('OK ->', PUB)

if __name__ == '__main__':
    main()
