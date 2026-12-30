import re,os,shutil,json,zipfile
from playwright.sync_api import sync_playwright
shutil.rmtree('site',ignore_errors=True);os.mkdir('site')
h=open('namnyak-concept.html').read()
m=re.search(r'const PHOTOS=(\{.*?\});\n',h,re.S);team=json.loads(m.group(1))['team']
fonts=''.join(re.findall(r'@font-face\s*\{[^}]*\}',h))
og=f'''<meta charset=utf-8><style>{fonts}body{{margin:0;width:1200px;height:630px;display:flex;background:#161e3a;color:#fff;font-family:Manrope}}div{{width:520px;padding:0 56px;display:flex;flex-direction:column;justify-content:center}}b{{font:700 58px/1.15 "Playfair Display"}}p{{font-size:26px;line-height:1.45;color:#c3cbe8}}small{{font-size:20px;color:#8f9bc4}}img{{width:680px;height:630px;object-fit:cover}}</style><div><b>Namnyak Dental Office</b><p>Стоматологія у Верхньому Водяному та Тячеві</p><small>Концепт сайту</small></div><img src="{team}">'''
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':630});g.set_content(og);g.evaluate('document.fonts.ready');g.wait_for_timeout(500);g.screenshot(path='site/og.jpg',type='jpeg',quality=86)
    meta='<meta property="og:image" content="og.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">'
    assert h.count('<meta property="og:title"')==1
    open('site/index.html','w').write(h.replace('<meta property="og:title"',meta+'<meta property="og:title"'))
    open('site/404.html','w').write(f'''<!doctype html>
<html lang="uk"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Сторінку не знайдено: Namnyak Dental Office</title>
<style>{fonts}body{{margin:0;min-height:100dvh;display:grid;place-items:center;text-align:center;padding:24px;box-sizing:border-box;background:#f5f7fd;color:#161e3a;font-family:Manrope,sans-serif}}h1{{font:700 34px/1.2 "Playfair Display",serif;margin:18px 0 10px}}p{{color:#566089;margin:0 0 26px;line-height:1.6}}a{{display:block;min-width:240px;padding:16px 24px;border-radius:100px;border:1.5px solid #2b3fa8;text-decoration:none;font-weight:800;margin-top:10px;color:#2b3fa8}}a.m{{background:#2b3fa8;color:#fff}}svg{{width:88px;height:88px;fill:none;stroke:#2b3fa8;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}}
@media(prefers-color-scheme:dark){{body{{background:#0f1526;color:#eef1fb}}p{{color:#aab3d4}}a{{color:#b7c3ff;border-color:#b7c3ff}}a.m{{background:#4a61c4;border-color:#4a61c4;color:#fff}}svg{{stroke:#b7c3ff}}}}</style></head>
<body><main><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3c-2.500 0-4 2-4 4.500 0 2 1 3 1.500 5C5 15 5.500 21 7.500 21s1.500-6 4.500-6 2.500 6 4.500 6 2.500-6 3-8.500c.5-2 1.500-3 1.500-5C21 5 19.500 3 17 3c-2 0-3 1-5 1S9 3 7 3z"/></svg>
<h1>Такої сторінки немає</h1><p>Можливо, посилання застаріло.<br>Страница не найдена. Page not found.</p>
<a class="m" href="/">На головну</a><a href="tel:+380986465883">Подзвонити в клініку</a></main></body></html>''')
    g2=b.new_page(viewport={'width':393,'height':780});g2.goto('file://'+os.path.abspath('site/404.html'));g2.wait_for_timeout(500);g2.screenshot(path='404.png');b.close()
open('site/robots.txt','w').write('# Концепт: пошуковикам заборонено. Перед запуском замініть "Disallow: /" на "Allow: /".\nUser-agent: *\nDisallow: /\n')
open('site/ЗАПУСК.txt','w').write('''Як викласти сайт
1. Завантажте index.html, 404.html, og.jpg і robots.txt у корінь хостингу (Cloudflare Pages або Netlify).

Перед справжнім запуском, коли клініка погодить
1. У robots.txt замініть "Disallow: /" на "Allow: /".
2. В index.html приберіть тег meta name="robots" content="noindex" і напис про концепт.
3. Там само замініть content="og.jpg" на повну адресу, напр. https://ваш-домен/og.jpg
4. Заповніть блок SITE: статистика, строк відповіді, відгуки, фото до і після.
5. Підключіть справжню відправку заявок і заповніть дужки в політиці конфіденційності.

Відгуки лише справжні. Фото пацієнтів лише з їхньої письмової згоди.
''')
with zipfile.ZipFile('namnyak-site.zip','w',zipfile.ZIP_DEFLATED) as z:
    for f in ['index.html','404.html','og.jpg','robots.txt']: z.write('site/'+f,f)
print(os.listdir('site'),os.path.getsize('namnyak-site.zip'))
