# Garage Bontenbal — HTML-шаблоны (exec из build.py: E, ver, SITE, PAGES, P404, LANGS, T, TEL ...). Раскладки — _notes/SECTIONS.md (каждая секция своя).
# Механика head/header/footer/scripts — по образцу may-anne-eindhoven/_notes/templates.py; секции, шапка «Momentsleutel», шторка «Kuilplanken», footer «Gaatjesbord» — свои.
import json

LN = {'nl': 'NL', 'en': 'EN'}
NAV = ['werk', 'hoe', 'afspraak', 'over', 'contact']
ORDER = ['home'] + NAV

def P(key, L):
    return PAGES[key][LANGS.index(L)]

def plain(s):
    return s.replace('<em>', '').replace('</em>', '')

# ---------- контуры инструментов (белая «нарисованная» обводка + сам инструмент) ----------
TOOLS = {
    'ring': 'M30 96 L82 36 M24 92 a12 12 0 1 0 14 10 M88 40 a14 14 0 1 0 -6 -12',
    'steek': 'M34 98 L78 40 M70 30 l10 -12 l14 4 l-8 10 l6 6 l10 -8 l4 14 l-12 10 z M28 92 a8 8 0 1 0 10 8',
    'meter': 'M34 18 h52 a8 8 0 0 1 8 8 v70 a8 8 0 0 1 -8 8 h-52 a8 8 0 0 1 -8 -8 v-70 a8 8 0 0 1 8 -8 z M38 30 h44 v24 h-44 z M60 84 m-12 0 a12 12 0 1 0 24 0 a12 12 0 1 0 -24 0 M60 84 l8 -8 M44 104 l-8 14 M76 104 l8 14',
    'lamp': 'M40 84 h40 M44 94 h32 M60 26 c-18 0 -30 12 -30 28 c0 10 6 18 12 24 v6 h36 v-6 c6 -6 12 -14 12 -24 c0 -16 -12 -28 -30 -28 z M60 44 v18 M60 70 v2',
    'loep': 'M52 22 a30 30 0 1 0 0.1 0 z M74 74 l26 26 M96 96 l-6 6 M40 52 a12 12 0 0 1 12 -12',
    'blok': 'M30 22 h46 l14 14 v68 h-60 z M76 22 v14 h14 M40 52 h40 M40 64 h40 M40 76 h26 M88 70 l18 -30 l8 5 l-18 30 l-10 4 z',
}
def tool_svg(k, cls='tool'):
    d = TOOLS[k]
    return f'<svg class="{cls}" viewBox="0 0 120 124" aria-hidden="true"><path class="t-out" d="{d}" pathLength="1"/><path class="t-fill" d="{d}"/><circle class="t-hook" cx="60" cy="8" r="4"/></svg>'

def hole_wordmark(cls='wm'):
    """«BONTENBAL», O = дырка с крючком (кольцевой ключ висит)"""
    return f'<span class="{cls}" aria-hidden="true">B<span class="wm-o"><i class="wm-hole"></i><i class="wm-hook"></i></span>NTENBAL</span>'

def bougie_svg(cls='bsvg'):
    """свеча зажигания в разрезе (SVG-фолбэк без GPU и иконка)"""
    return f'''<svg class="{cls}" viewBox="0 0 120 420" aria-hidden="true">
  <g class="bp bp1"><rect x="44" y="8" width="32" height="34" rx="6"/><rect x="52" y="42" width="16" height="16"/></g>
  <g class="bp bp2"><path d="M40 58 h40 l-4 120 h-32 z"/>{''.join(f'<path class="rib" d="M38 {72 + k * 18} h44"/>' for k in range(5))}</g>
  <g class="bp bp3"><path d="M26 184 h68 l8 14 v26 l-8 14 h-68 l-8 -14 v-26 z"/></g>
  <g class="bp bp4"><rect x="30" y="242" width="60" height="10" rx="5"/></g>
  <g class="bp bp5"><rect x="38" y="256" width="44" height="96"/>{''.join(f'<path class="thr" d="M36 {262 + k * 12} l48 6"/>' for k in range(8))}</g>
  <g class="bp bp6"><rect x="56" y="352" width="8" height="34"/></g>
  <g class="bp bp7"><path d="M40 352 v52 h28"/><circle class="spk" cx="60" cy="394" r="5"/></g>
</svg>'''

def head(t, L, key, title, desc, path):
    alts = ''.join(f'<link rel="alternate" hreflang="{l}" href="{SITE}{P(key, l) if key else P404[l]}">' for l in LANGS)
    alts += f'<link rel="alternate" hreflang="x-default" href="{SITE}{P(key, "nl") if key else P404["nl"]}">'
    ld = ''
    if key == 'home':
        ld = '<script type="application/ld+json">' + json.dumps({'@context': 'https://schema.org', '@type': 'AutoRepair', 'name': NAME, 'legalName': LEGAL, 'url': SITE + P('home', L), 'telephone': TEL,
            'address': {'@type': 'PostalAddress', 'streetAddress': ADDR1, 'postalCode': '5612 HT', 'addressLocality': 'Eindhoven', 'addressCountry': 'NL'}, 'image': SITE + '/assets/img/og.jpg'}, ensure_ascii=False) + '</script>'
    return f'''<!doctype html>
<html lang="{L}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#16120F">
<link rel="canonical" href="{SITE}{path}">
{alts}
<meta property="og:type" content="website"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}">
<meta property="og:url" content="{SITE}{path}"><meta property="og:image" content="{SITE}/assets/img/og.jpg"><meta property="og:locale" content="{t['locale']}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/league-gothic-latin-normal-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/zilla-slab-latin-normal-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="{ver('/assets/fonts/fonts.css')}">
<link rel="stylesheet" href="{ver('/assets/vendor/motion-kit.css')}">
<link rel="stylesheet" href="{ver('/assets/css/site.css')}">
<script type="importmap">{{"imports":{{"three":"/assets/vendor/three.module.min.js","three/addons/":"/assets/vendor/three-addons/"}}}}</script>
<script>document.documentElement.classList.add('js');try{{if(sessionStorage.getItem('gb-cur'))document.documentElement.classList.add('kp-in');if(sessionStorage.getItem('gb-seen'))document.documentElement.classList.add('pl-seen')}}catch(e){{}}</script>
{ld}
</head>'''

def header(t, L, key):
    links = ''.join(f'<a class="hd-a{" is-cur" if k == key else ""}" href="{P(k, L)}"{" aria-current=page" if k == key else ""}><i></i>{E(t["nav"][k])}</a>' for k in NAV)
    mlinks = ''.join(f'<a class="mm-a" href="{P(k, L)}" style="--i:{i}"><i class="mm-hook"></i><span class="mm-tag"><small>{t["plank"]} {i + 1:02d}</small><b>{E(t["nav"][k])}</b></span></a>' for i, k in enumerate(ORDER))
    langs = ''.join(f'<a class="lg{" on" if l == L else ""}" href="{P(key, l) if key else P404[l]}" hreflang="{l}" lang="{l}">{LN[l]}</a>' for l in LANGS)
    ticks = ''.join(f'<i style="--k:{k}"></i>' for k in range(21))
    return f'''<a class="skip" href="#main">{E(t['skip'])}</a>
<header class="hd" data-hd>
  <a class="hd-logo" href="{P('home', L)}" aria-label="{NAME} — {E(t['nav']['home'])}"><img class="lg-l" src="/assets/logo.svg" alt="" width="122" height="44"><img class="lg-d" src="/assets/logo-dark.svg" alt="" width="122" height="44"></a>
  <nav class="hd-nav" aria-label="Menu">{links}</nav>
  <div class="hd-r"><span class="lgs" aria-label="{E(t['langs'])}">{langs}</span>
    <a class="pill" href="tel:{TEL}" data-magnetic data-cta><span class="pill-l">{E(t['call_s'])}</span> <span class="pill-n">{TEL_H}</span></a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="mm" data-burger><span></span><span></span><b>{E(t['menu'])}</b></button></div>
  <div class="hd-scale" aria-hidden="true"><span class="hs-t">{ticks}</span><i class="hs-n" data-hs></i></div>
</header>
<div class="mm" id="mm" hidden data-mm><div class="mm-board"></div><div class="mm-in"><nav class="mm-nav">{mlinks}</nav>
  <div class="mm-f"><a class="btn" href="tel:{TEL}" data-cta><span>{E(t['call'])}</span></a><span class="lgs">{langs}</span><p>{ADDR1}, {ADDR2}<br>{E(t['hours_s'])}</p></div></div></div>
<div class="kp" aria-hidden="true" data-kp>{''.join(f'<i class="kp-p" style="--i:{i}"></i>' for i in range(6))}<div class="kp-tag"><small data-kp-no>{t['plank']} 01/06</small><b data-kp-name>{NAME}</b></div></div>
<div class="cur" aria-hidden="true" data-cur><svg viewBox="0 0 40 40"><circle class="cu-r" cx="20" cy="20" r="17"/><path class="cu-h" d="M20 11 L27.8 15.5 V24.5 L20 29 L12.2 24.5 V15.5 Z"/></svg><i class="cu-d"></i></div>'''

def preloader(t):
    holes = ''.join('<i></i>' for _ in range(48))
    return f'''<div class="pl" data-pl aria-hidden="true"><div class="pl-in"><div class="pl-board">{holes}</div><p class="pl-w">{hole_wordmark('pl-wm')}</p><p class="pl-l">{E(t['preload'])} · <b data-pl-n>00</b>%</p><p class="pl-s">Gemmastraat 53 · Eindhoven</p></div></div>'''

def footer(t, L):
    nav = ''.join(f'<a href="{P(k, L)}">{E(t["nav"][k])}</a>' for k in ORDER)
    return f'''<footer class="ft" data-ft>
  <div class="ft-top">
    <div class="ft-c"><p class="ft-k">{E(t['ft_vis'])}</p><p>{ADDR1}<br>{ADDR2}</p><a class="ft-a" href="{ROUTE}" target="_blank" rel="noopener">{E(t['c_route'])} ↗</a></div>
    <div class="ft-c"><p class="ft-k">{E(t['ft_call'])}</p><a class="ft-a ft-tel" href="tel:{TEL}">{TEL_H}</a><a class="ft-a" href="{P('afspraak', L)}">{E(t['nav']['afspraak'])} →</a></div>
    <div class="ft-c"><p class="ft-k">{E(t['ft_hours'])}</p><p>{E(t['ft_hours_p'])}</p></div>
    <div class="ft-c"><p class="ft-k">{E(t['ft_nav'])}</p><nav class="ft-nav">{nav}</nav></div>
  </div>
  <div class="ft-word">{hole_wordmark('ft-wm')}</div>
  <div class="ft-bot"><p>{E(t['ft_tag'])}</p><p>{LEGAL} · {ADDR1}, Eindhoven</p><p>{E(t['sfeer'])} © 2026</p></div>
</footer>'''

def scripts(t, L, key, film=None):
    data = {'L': L, 'page': key or '404', 'clock': CLOCK, 'film': film, 'deel': t['deel'], 'part': t['part'], 'plank': t['plank'], 'agenda': t['agenda'],
            'paths': {k: list(v) for k, v in PAGES.items()}, 'names': {k: t['nav'][k] for k in PAGES}, 'order': ORDER, 'tel': TEL, 'telH': TEL_H,
            'parts': [(a, b) for a, b, c, d in t['h_parts']], 'steps': [(c, d) for a, b, c, d in t['h_parts']],
            'tx': {k: t[k] for k in ['copied', 'a_err_when', 'a_err_what', 'a_err_name', 'a_say_hi', 'a_say_when', 'a_say_gap', 'a_say_what', 'a_say_car', 'a_say_more', 'a_say_tel', 'a_and', 'a_empty']},
            'when': dict(t['a_when']), 'dpart': dict(t['a_part']), 'what': dict(t['a_what'])}
    return f'''<script>window.GB0={json.dumps(data, ensure_ascii=False)};</script>
<script src="{ver('/assets/vendor/lenis.min.js')}"></script>
<script src="{ver('/assets/vendor/gsap/gsap.min.js')}"></script>
<script src="{ver('/assets/vendor/gsap/ScrollTrigger.min.js')}"></script>
<script src="{ver('/assets/vendor/gsap/SplitText.min.js')}"></script>
<script src="{ver('/assets/vendor/gsap/Flip.min.js')}"></script>
<script src="{ver('/assets/vendor/gsap/ScrambleTextPlugin.min.js')}"></script>
<script src="{ver('/assets/vendor/gsap/DrawSVGPlugin.min.js')}"></script>
<script type="module" src="{ver('/assets/js/site.js')}"></script>'''

def doc(t, L, key, title, desc, body, film=None, cls=''):
    path = P(key, L) if key else P404[L]
    return head(t, L, key, title, desc, path) + f'\n<body data-page="{key or "404"}" class="{cls}">\n{preloader(t)}\n{header(t, L, key)}\n<main id="main">\n{body}\n</main>\n{footer(t, L)}\n{scripts(t, L, key, film)}\n</body>\n</html>\n'

def pic(name, alt='', cls='', speed=None, eager=False, w=1600, h=914):
    sp = f' data-speed="{speed}"' if speed else ''
    return f'<img class="{cls}" src="/assets/img/{name}.webp" alt="{E(alt)}" width="{w}" height="{h}" {"" if eager else "loading=lazy "}decoding="async"{sp}>'

def ctas(t, L, cls='', more=None, dark=False):
    o = ' btn-od' if dark else ''
    m = ''.join(f'<a class="btn btn-o{o}" href="{P(k, L)}" data-magnetic><span>{E(t["nav"][k])}</span></a>' for k in (more or []))
    return f'<div class="ctas {cls}"><a class="btn" href="tel:{TEL}" data-magnetic data-cta><span>{E(t["call"])}</span></a>{m}</div>'

def kicker(s, n=None):
    return f'<p class="kk">{"<b>" + n + "</b>" if n else ""}{E(s)}</p>'

def mood(t):
    return f'<span class="mood">{E(t["mood"])}</span>'

def gcv(cls='', mode='open', color='#B4865A'):
    """канвас фирменного эффекта «Gaatje» (дырочки hardboard расширяются и открывают слой под ними)"""
    return f'<canvas class="gj {cls}" data-gaatje="{mode}" data-c="{color}" aria-hidden="true"></canvas>'

# ---------------- home ----------------
def page_home(t, L, film):
    pos = ['c-lb', 'c-rt', 'c-lt', 'c-rb', 'c-l', 'c-r', 'c-c']
    caps = ''
    for i in range(7):
        tag = 'h1' if i == 0 else 'h2'
        extra = ctas(t, L, more=['afspraak'], dark=True) if i in (0, 6) else ''
        caps += f'<div class="cap {pos[i]}{" is-on" if i == 0 else ""}"><p class="cap-k">{CLOCK[i]} <span>· {t["deel"]} {i + 1:02d}/07</span></p><{tag} class="cap-h" data-gt>{t[f"f{i + 1}_h"]}</{tag}><p class="cap-p">{E(t[f"f{i + 1}_p"])}</p>{extra}</div>'
    k1 = film['k'][0]
    slots = ''.join(f'<i style="--k:{k}"><b>{8 + k:02d}</b></i>' for k in range(10))
    film_html = f'''<section class="film ch0" data-film id="film" aria-label="{E(plain(t['f1_h']))}">
  <div class="film-stick">
    <canvas class="film-cv" aria-hidden="true"></canvas>
    <picture class="film-poster"><source media="(max-width: 760px)" srcset="{k1['m']}"><img src="{k1['d']}" alt="" fetchpriority="high" width="1920" height="1097"></picture>
    <div class="film-veil"></div>
    {gcv('film-gj', 'hero', '#6E4A2A')}
    <div class="caps">{caps}</div>
    <div class="fh" aria-hidden="true"><span class="fh-c" data-clock>08:00</span><span class="fh-ag"><small>{t['agenda']}</small><span class="fh-sl">{slots}</span></span><span class="fh-n">{t['deel']} <b data-chn>01</b>/07</span></div>
    <p class="film-mood" aria-hidden="true">{E(t['mood'])}</p>
    <p class="film-hint" aria-hidden="true"><span>{E(t['scroll'])}</span><i></i></p>
  </div>
</section>'''
    cards = ''
    for i, (k, n, s, pg) in enumerate(t['tools']):
        cards += f'<a class="tg" href="{P(pg, L)}" style="--i:{i}"><span class="tg-c">{tool_svg(k)}</span><span class="tg-no">{i + 1:02d}/06</span><b class="tg-n">{E(n)}</b><span class="tg-s">{E(s)}</span><span class="tg-go">{E(t["nav"][pg])} →</span></a>'
    mu = f'''<section class="mu" data-horizontal id="de-muur">
  {gcv('mu-gj', 'enter', '#231D19')}
  <div class="track"><div class="mu-head">{kicker(t['mu_k'], '01')}<h2 class="mu-h" data-gt>{t['mu_h']}</h2><p>{E(t['mu_p'])}</p></div>{cards}
  <div class="mu-end"><span class="mu-empty">{tool_svg('steek', 'tool tool-e')}</span><p>{E(t['mu_end'])}</p><a class="btn" href="tel:{TEL}" data-cta><span>{E(t['call'])}</span></a></div></div>
</section>'''
    words = ''.join(f'<span class="w">{E(w)}</span> ' for w in t['mf_h'].split(' '))
    mf = f'''<section class="mf" data-mf>
  <div class="mf-in">{kicker(t['mf_k'], '02')}<h2 class="mf-h" aria-label="{E(t['mf_h'])}"><span aria-hidden="true">{words}</span></h2><p class="mf-p">{E(t['mf_p'])}</p></div>
  <div class="mf-bolt" aria-hidden="true"><svg viewBox="0 0 200 200"><path class="mf-hex" d="M100 20 L169 60 V140 L100 180 L31 140 V60 Z"/><circle class="mf-c" cx="100" cy="100" r="38"/></svg></div>
</section>'''
    calls = ''.join(f'<li class="bt-c bt-c{i}"><b>{E(a)}</b><span>{E(b)}</span></li>' for i, (a, b) in enumerate(t['bg_call']))
    bt = f'''<section class="bt" data-bt id="de-bougie">
  <div class="bt-stage"><canvas class="bt-cv" data-idle="bougie" aria-hidden="true"></canvas>{bougie_svg('bt-fb')}<ul class="bt-calls" aria-hidden="true">{calls}</ul></div>
  <div class="bt-t">{kicker(t['bg_k'], '03')}<h2 data-gt>{t['bg_h']}</h2><p>{E(t['bg_p'])}</p><div class="ctas"><a class="btn" href="{P('hoe', L)}" data-magnetic><span>{E(t['bg_cta'])} →</span></a></div></div>
</section>'''
    tags = ''.join(f'<li class="mn-t" style="--i:{i}"><i class="mn-hole"></i><span class="mn-card"><small>{i + 1:02d}</small><b>{E(a)}</b><span>{E(b)}</span></span></li>' for i, (a, b) in enumerate(t['mn_tags']))
    mn = f'''<section class="mn" data-mn data-bg="#B4865A" data-fg="#16120F">
  <div class="mn-head">{kicker(t['mn_k'], '04')}<h2 data-gt>{t['mn_h']}</h2><p>{E(t['mn_p'])}</p></div>
  <ul class="mn-row">{tags}</ul>
</section>'''
    when = ''.join(f'<span class="ag-r"><b>{E(n)}</b>' + ''.join(f'<a class="ag-s" href="{P("afspraak", L)}?w={w}&amp;d={d}"><i></i>{E(dn)}</a>' for d, dn in t['ag_part']) + '</span>' for w, n in t['ag_when'])
    digits = ''.join(f'<span class="ph-d">{c}</span>' if c != ' ' else '<span class="ph-s"> </span>' for c in TEL_H)
    mq = ' · '.join([t['call'], ADDR1, t['ag_note']]) + ' · '
    ag = f'''<section class="ag" data-ag id="gaatje">
  <div class="ag-l">{kicker(t['ag_k'], '05')}<h2 data-gt>{t['ag_h']}</h2><button class="ag-tel" type="button" data-copy="{TEL_H}" title="{E(t['ag_copy'])}">{digits}</button><a class="btn" href="tel:{TEL}" data-cta data-magnetic><span>{E(t['call'])}</span></a></div>
  <div class="ag-r0"><p>{E(t['ag_p'])}</p><div class="ag-grid">{when}</div><p class="note">{E(t['ag_note'])}</p></div>
  <div class="mq" aria-hidden="true"><div data-marquee="26"><span>{E(mq)}</span><span>{E(mq)}</span></div></div>
</section>'''
    fn = f'''<section class="fn" id="sleutels-terug">
  <div class="fn-bg">{pic('evening', '', 'fn-img')}</div>{mood(t)}
  <div class="fn-in">{kicker(CLOCK[6] + ' · ' + t['deel'] + ' 07/07')}<h2 data-gt>{t['fn_h']}</h2><p>{E(t['fn_p'])}</p>{ctas(t, L, more=['afspraak', 'contact'], dark=True)}</div>
</section>'''
    body = film_html + mu + mf + bt + mn + ag + fn
    return doc(t, L, 'home', t['title_home'], t['desc_home'], body, film=film)

# ---------------- werkplaats ----------------
def page_werk(t, L, film):
    svc = ''.join(f'<article class="ws" style="--i:{i}"><span class="ws-c">{tool_svg(k)}</span><div class="ws-tag"><span class="ws-no">{i + 1:02d}</span><h3>{E(n)}</h3><p>{E(d)}</p><a class="ws-a" href="tel:{TEL}">{E(t["w_ask"])}</a></div></article>' for i, (k, n, d) in enumerate(t['w_svc']))
    st = ''.join(f'<article class="card wst" style="--i:{i}"><b>{i + 1:02d}</b><h3>{E(a)}</h3><p>{E(b)}</p></article>' for i, (a, b) in enumerate(t['w_st']))
    ck = ''.join(f'<li class="ck-i" style="--i:{i}"><span class="ck-box"><i class="ck-stamp">OK</i></span><span>{E(x)}</span></li>' for i, x in enumerate(t['w_ck']))
    body = f'''<section class="wh">
  <div class="wh-img">{pic('wall', '', 'wh-i', eager=True)}{gcv('wh-gj', 'load', '#B4865A')}{mood(t)}</div>
  <div class="wh-t">{kicker(t['w_k'], '01')}<h1 data-gt>{t['w_h']}</h1><p>{E(t['w_p'])}</p>{ctas(t, L, more=['afspraak'])}</div>
</section>
<section class="wsv" data-wsv><div class="wsv-head">{kicker(t['w_svc_k'], '02')}<h2 data-gt>{t['w_svc_h']}</h2></div><div class="wsv-grid">{svc}</div></section>
<section class="wsk"><div class="wsk-head">{kicker(t['w_st_k'], '03')}</div><div class="wsk-stack" data-stack>{st}</div></section>
<section class="wck" data-wck><div class="wck-l">{kicker(t['w_ck_k'], '04')}<h2 data-gt>{t['w_ck_h']}</h2></div><ul class="wck-list">{ck}</ul><div class="wck-img" data-clip>{pic('bench', '', speed='-.08')}{mood(t)}</div></section>
<section class="band" data-band><div class="band-in"><h2 data-gt>{t['w_band']}</h2>{ctas(t, L, more=['afspraak'], dark=True)}</div></section>'''
    return doc(t, L, 'werk', t['title_werk'], t['desc_werk'], body)

# ---------------- hoe het werkt (3D De Bougie) ----------------
def page_hoe(t, L, film):
    labs = ''.join(f'<div class="b3-lab" data-lab><span class="b3-lt"><small>{t["part"]} {i + 1:02d}/07</small><b>{E(a)}</b><span>{E(b)}</span></span></div>' for i, (a, b, c, d) in enumerate(t['h_parts']))
    fbl = ''.join(f'<li style="--i:{i}"><small>{i + 1:02d}</small><b>{E(a)}</b><span>{E(c)} — {E(d)}</span></li>' for i, (a, b, c, d) in enumerate(t['h_parts']))
    steps = ''.join(f'<i style="--k:{k}"></i>' for k in range(7))
    d3 = f'''<section class="b3" data-b3 id="de-bougie" aria-label="{E(plain(t['h_h']))}">
  <div class="b3-stick">
    <canvas class="b3-cv" aria-hidden="true"></canvas>
    <div class="b3-fb" aria-hidden="true">{bougie_svg('b3-fsvg')}<ol class="b3-fbl">{fbl}</ol></div>
    <div class="b3-panel">{kicker(t['h_k'], '01')}<h1 class="b3-h" data-gt>{t['h_h']}</h1><p class="b3-p">{E(t['h_p'])}</p></div>
    <div class="b3-step"><span class="b3-dots">{steps}</span><span data-b3-step>01/07</span></div>
    <div class="b3-tour" aria-live="polite"><small data-b3-tour>{t['part']} 01/07</small><b data-b3-name></b><span data-b3-svc></span></div>
    <div class="b3-labs">{labs}</div>
    <div class="b3-end"><h2 data-gt>{t['h_end_h']}</h2><p>{E(t['h_end_p'])}</p>{ctas(t, L, more=['afspraak'], dark=True)}</div>
    <p class="b3-ov" aria-hidden="true"><small>{E(t['h_ov_k'])}</small>{E(t['h_ov'])}</p>
    <p class="b3-hint" aria-hidden="true">{E(t['h_hint'])} ↓</p>
  </div>
</section>'''
    imgs = ['bench', 'lift', 'engine', 'drawer']
    day = ''.join(f'<li class="dy-i" style="--i:{i}"><span class="dy-win">{pic(imgs[i], "", "dy-img")}</span><span class="dy-t"><b>{tm}</b><h3>{E(a)}</h3><p>{E(b)}</p></span></li>' for i, (tm, a, b) in enumerate(t['h_day']))
    faq = ''.join(f'<details class="fq"{" open" if i == 0 else ""}><summary><b>{i + 1:02d}</b><span>{E(q)}</span><i></i></summary><p>{E(a)}</p></details>' for i, (q, a) in enumerate(t['h_faq']))
    body = d3 + f'''
<section class="dy" data-dy><div class="dy-head">{kicker(t['h_day_k'], '02')}<h2 data-gt>{t['h_day_h']}</h2><p>{E(t['sfeer'])}</p></div><svg class="dy-line" viewBox="0 0 10 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M5 0 V1000" pathLength="1"/></svg><ol class="dy-list">{day}</ol></section>
<section class="fqs" data-fqs><div class="fqs-l">{kicker(t['h_faq_k'], '03')}<h2 data-gt>{t['h_faq_h']}</h2>{ctas(t, L)}</div><div class="fqs-r">{faq}</div></section>'''
    return doc(t, L, 'hoe', t['title_hoe'], t['desc_hoe'], body, cls='has-3d')

# ---------------- afspraak ----------------
def page_afspraak(t, L, film):
    when = ''.join(f'<label class="opt big"><input type="radio" name="w" value="{v}"><span>{E(n)}</span></label>' for v, n in t['a_when'])
    part = ''.join(f'<label class="opt"><input type="radio" name="d" value="{v}"{" checked" if v == "any" else ""}><span>{E(n)}</span></label>' for v, n in t['a_part'])
    what = ''.join(f'<label class="opt"><input type="checkbox" name="x" value="{v}"><span>{E(n)}</span></label>' for v, n in t['a_what'])
    dots = ''.join(f'<li><i></i><b>{i + 1:02d}</b> {E(s)}</li>' for i, s in enumerate(t['a_s']))
    how = ''.join(f'<li class="ah-s" style="--i:{i}"><b>{i + 1:02d}</b><div class="ah-card"><h3>{E(a)}</h3><p>{E(b)}</p></div></li>' for i, (a, b) in enumerate(t['a_how']))
    body = f'''<section class="ap">
  <div class="ap-in">
    <div class="ap-l">{kicker(t['a_k'], '01')}<h1 data-gt>{t['a_h']}</h1><p class="ap-p">{E(t['a_p'])}</p>
      <form class="ap-f" data-ap novalidate>
        <ol class="ap-dots">{dots}</ol>
        <fieldset class="ap-s on"><legend>{E(t['a_q'][0])}</legend><div class="opts">{when}</div><div class="opts opts-s">{part}</div></fieldset>
        <fieldset class="ap-s"><legend>{E(t['a_q'][1])}</legend><div class="opts">{what}</div><label class="fld w2">{E(t['a_more'])}<textarea name="m" rows="2" maxlength="200"></textarea></label></fieldset>
        <fieldset class="ap-s"><legend>{E(t['a_q'][2])}</legend><div class="ap-who"><label class="fld">{E(t['a_plate'])}<input name="k" maxlength="10" autocomplete="off" class="plate" placeholder="XX-123-X"></label><label class="fld">{E(t['a_model'])}<input name="c" maxlength="40" autocomplete="off"></label></div></fieldset>
        <fieldset class="ap-s"><legend>{E(t['a_q'][3])}</legend><div class="ap-who"><label class="fld">{E(t['a_name'])}<input name="n" autocomplete="given-name" maxlength="40" required></label><label class="fld">{E(t['a_phone'])}<input name="p" type="tel" autocomplete="tel" maxlength="20" inputmode="tel"></label></div></fieldset>
        <p class="ap-err" role="alert" data-ap-err></p>
        <div class="ap-nav"><button class="btn btn-o" type="button" data-ap-back><span>{E(t['a_back'])}</span></button><button class="btn" type="button" data-ap-next><span>{E(t['a_next'])}</span></button><button class="btn" type="submit" data-ap-done hidden><span>{E(t['a_done'])}</span></button></div>
      </form></div>
    <aside class="wb" aria-live="polite" data-wb>
      <div class="wb-board" data-wb-board><span class="wb-peg" aria-hidden="true"></span><span class="wb-peg r" aria-hidden="true"></span><span class="wb-tag" aria-hidden="true">{E(t['deel'])} · {ADDR1}</span>
      <div class="wb-card"><p class="wb-k">{E(t['a_ticket'])} · {NAME}</p><dl class="wb-dl"><dt>{E(t['a_s'][0])}</dt><dd data-wb-when>—</dd><dt>{E(t['a_s'][1])}</dt><dd data-wb-what>—</dd><dt>{E(t['a_s'][2])}</dt><dd data-wb-car>—</dd><dt>{E(t['a_s'][3])}</dt><dd data-wb-who>—</dd></dl>
        <span class="wb-holes" aria-hidden="true">{''.join('<i></i>' for _ in range(4))}</span><p class="wb-f">{ADDR1} · {TEL_H}</p><span class="wb-stamp" aria-hidden="true">{E(t['deel'])}</span></div></div>
      <div class="wb-out" data-wb-out hidden><p class="wb-k">{E(t['a_ready'])}</p><p class="wb-say" data-wb-say></p>
        <div class="ctas"><a class="btn" href="tel:{TEL}" data-cta><span>{E(t['call'])}</span></a><button class="btn btn-o" type="button" data-wb-copy><span>{E(t['a_copy'])}</span></button></div>
        <button class="lnk" type="button" data-wb-restart>{E(t['a_restart'])} ↺</button></div>
      <p class="wb-honest">{E(t['a_honest'])}</p>
    </aside>
  </div>
</section>
<section class="ah" data-ah><div class="ah-head">{kicker(t['a_how_k'], '02')}</div><svg class="ah-line" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden="true"><path d="M10 30 H990" pathLength="1"/></svg><ol class="ah-row">{how}</ol></section>'''
    return doc(t, L, 'afspraak', t['title_afspraak'], t['desc_afspraak'], body)

# ---------------- over ons ----------------
def page_over(t, L, film):
    vals = ''.join(f'<article class="ws ow" style="--i:{i}"><span class="ws-c">{tool_svg(["steek", "loep", "blok"][i])}</span><div class="ws-tag"><span class="ws-no">{i + 1:02d}</span><h3>{E(a)}</h3><p>{E(b)}</p></div></article>' for i, (a, b) in enumerate(t['o_v']))
    stars = lambda n: '★' * n + '☆' * (5 - n)
    qs = ''.join(f'<figure class="ot-q{" ot-big" if i == 0 else ""}" style="--i:{i}"><span class="ot-peg" aria-hidden="true"></span><blockquote lang="nl"><p>«{E(q)}»</p></blockquote><figcaption><span class="ot-st" role="img" aria-label="{n}/5">{stars(n)}</span> {E(m)}</figcaption></figure>' for i, (q, n, m) in enumerate(t['o_q']))
    facts = ''.join(f'<li><b>{E(a)}</b><span>{E(b)}</span></li>' for a, b in t['o_facts'])
    mq = ' · '.join([LEGAL, ADDR1, ADDR2, TEL_H]) + ' · '
    body = f'''<section class="oh"><div class="oh-t">{kicker(t['o_k'], '01')}<h1 data-gt>{t['o_h']}</h1><p>{E(t['o_p'])}</p>{ctas(t, L, more=['contact'])}</div>
  <div class="oh-img" data-clip>{pic('door-p', '', 'oh-i', eager=True, w=620, h=768)}{mood(t)}</div></section>
<section class="oc" data-oc><div class="oc-head">{kicker(t['o_cmp_k'], '02')}<h2 data-gt>{t['o_cmp_h']}</h2></div>
  <div class="cmp" data-cmp><div class="cmp-a">{pic('door', '')}<b>{t['o_cmp_a']}</b></div><div class="cmp-b">{pic('evening', '')}<b>{t['o_cmp_b']}</b></div>
  <button class="cmp-h" type="button" aria-label="{E(t['o_cmp_hint'])}" role="slider" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><i></i><span>{E(t['o_cmp_hint'])}</span></button>{mood(t)}</div></section>
<section class="ov" data-ov data-bg="#E6E7E2" data-fg="#16120F"><div class="ov-head">{kicker(t['o_v_k'], '03')}</div><div class="ov-wall"><div class="ow-grid">{vals}</div></div>
  <div class="mq mq-l" aria-hidden="true"><div data-marquee="30"><span>{E(mq)}</span><span>{E(mq)}</span></div></div></section>
<section class="ot" data-ot><div class="ot-head">{kicker(t['o_t_k'], '04')}<h2 data-gt>{t['o_t_h']}</h2><p>{E(t['o_t_p'])}</p></div><div class="ot-wall">{qs}</div><ul class="ot-facts">{facts}</ul><p class="ot-note">{E(t['o_t_note'])}</p></section>
<section class="og"><div class="og-head">{kicker(t['o_gal_k'], '05')}<h2 data-gt>{t['o_gal_h']}</h2><p>{E(t['sfeer'])}</p></div>
  <div class="og-grid"><figure class="og-a" data-clip>{pic('wall', '', speed='.08')}<figcaption>09:00</figcaption></figure><figure class="og-b" data-clip>{pic('bench-p', '', speed='-.1', w=700, h=668)}<figcaption>10:30</figcaption></figure>
  <figure class="og-c" data-clip>{pic('lift', '', speed='.12')}<figcaption>12:00</figcaption></figure><figure class="og-d" data-clip>{pic('drawer-p', '', speed='-.06', w=620, h=768)}<figcaption>15:30</figcaption></figure></div></section>'''
    return doc(t, L, 'over', t['title_over'], t['desc_over'], body)

# ---------------- contact ----------------
def page_contact(t, L, film):
    digits = ''.join(f'<span class="ph-d">{c}</span>' if c != ' ' else '<span class="ph-s"> </span>' for c in TEL_H)
    body = f'''<section class="ci"><div class="ci-in">{kicker(t['c_k'], '01')}<h1 data-gt>{t['c_h']}</h1><p class="ci-a">{E(t['c_p'])}</p>
  <a class="ci-tel" href="tel:{TEL}" aria-label="{E(t['call'])}">{digits}</a>
  <div class="ctas"><a class="btn" href="tel:{TEL}" data-cta data-magnetic><span>{E(t['call'])}</span></a><a class="btn btn-o" href="{ROUTE}" target="_blank" rel="noopener"><span>{E(t['c_route'])} ↗</span></a><button class="btn btn-o" type="button" data-copy="{NAME}, {ADDR1}, {ADDR2}"><span>{E(t['c_copy'])}</span></button></div>
  <p class="ci-note">{E(t['c_note'])}</p></div>
  <figure class="cm"><div class="cm-board"><svg class="cm-svg" viewBox="0 0 400 300" aria-hidden="true"><path class="cm-st" d="M-10 190 C80 176 160 200 250 168 S360 140 410 150" pathLength="1"/><path class="cm-st cm-st2" d="M150 -10 C160 80 170 160 190 310" pathLength="1"/><g class="cm-pin"><circle cx="214" cy="178" r="16"/><circle cx="214" cy="178" r="5"/></g><text class="cm-lb" x="232" y="214">53</text></svg>{gcv('cm-gj', 'enter', '#231D19')}</div>
  <figcaption><b>{E(t['c_map_k'])}</b> {E(t['c_map_cap'])} · <a href="{OSM}" target="_blank" rel="noopener">{E(t['c_osm'])} ↗</a></figcaption></figure></section>
<section class="chr" data-chr><div class="chr-in"><div>{kicker(t['c_hours_k'], '02')}<h2 data-gt>{t['c_hours_h']}</h2><p>{E(t['c_hours_p'])}</p></div>
  <div class="chr-dial" aria-hidden="true"><svg viewBox="0 0 200 200"><circle class="chr-r" cx="100" cy="100" r="86"/>{''.join(f'<path class="chr-t" d="M100 18 v{14 if k % 3 == 0 else 7}" transform="rotate({k * 30} 100 100)"/>' for k in range(12))}<path class="chr-hh" d="M100 100 V58"/><path class="chr-mh" d="M100 100 V30"/><circle cx="100" cy="100" r="6" class="chr-c"/></svg></div>
  <a class="btn" href="tel:{TEL}" data-cta data-magnetic><span>{E(t['call'])}</span></a></div></section>'''
    return doc(t, L, 'contact', t['title_contact'], t['desc_contact'], body)

def page_404(t, L):
    links = ''.join(f'<a class="btn btn-o" href="{P(k, L)}"><span>{E(t["nav"][k])}</span></a>' for k in ORDER)
    body = f'''<section class="e4">{gcv('e4-gj', 'idle', '#B4865A')}<div class="e4-in"><span class="e4-t">{tool_svg('steek', 'tool tool-e')}</span><h1 data-gt>{t['e_h']}</h1><p>{E(t['e_p'])}</p><div class="ctas">{links}</div></div></section>'''
    return doc(t, L, None, t['title_404'], t['e_p'], body)

PAGE_FN = {'home': page_home, 'werk': page_werk, 'hoe': page_hoe, 'afspraak': page_afspraak, 'over': page_over, 'contact': page_contact}
