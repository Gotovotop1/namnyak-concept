import json
rows=[l.split('|') for l in open('i18n.tsv').read().split('\n') if l.strip()]
assert all(len(r)==2 for r in rows),[r for r in rows if len(r)!=3]
open('i18n.gen.js','w').write(open('i18n.js').read().replace('__DICT__',json.dumps(rows,ensure_ascii=False,separators=(',',':'))))
