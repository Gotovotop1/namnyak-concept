import base64,json,glob,os
R={'latin':'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+2000-206F,U+2074,U+20AC,U+2122,U+2212','latin-ext':'U+0100-024F,U+0259,U+1E00-1EFF,U+2020,U+20A0-20AB,U+20AD-20CF','cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','cyrillic-ext':'U+0460-052F,U+1C80-1C8A,U+20B4,U+2DE0-2DFF,U+A640-A69F'}
css=[]
for fam,pkg,ws in [('Manrope','manrope',[400,600,700]),('Playfair Display','playfair-display',[600,700])]:
    for w in ws:
        for s,u in R.items():
            if s=='cyrillic-ext': continue
            if not os.path.exists(f'node_modules/@fontsource/{pkg}/files/{pkg}-{s}-{w}-normal.woff2'): continue
            d=base64.b64encode(open(f'node_modules/@fontsource/{pkg}/files/{pkg}-{s}-{w}-normal.woff2','rb').read()).decode()
            css.append(f"@font-face{{font-family:'{fam}';font-weight:{w};font-display:swap;src:url(data:font/woff2;base64,{d}) format('woff2');unicode-range:{u}}}")
ph={}
for f in glob.glob('photos/*'):
    k,ext=os.path.splitext(os.path.basename(f));ph[k]=f'data:image/{ext[1:].replace("jpg","jpeg")};base64,'+base64.b64encode(open(f,'rb').read()).decode()
open('namnyak-concept.html','w').write(open('src.html').read().replace('__FONTS__','\n'.join(css)).replace('__PHOTOS__',json.dumps(ph)).replace('__I18N__',(exec(open('i18n_build.py').read()),open('i18n.gen.js').read())[1]).replace('__BOT__',open('bot.js').read().replace("if(typeof module!=='undefined')module.exports=createBot;",'')))
