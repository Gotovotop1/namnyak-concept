// мова інтерфейсу: ключем є український текст
const LANGS={uk:['UA','Українська'],ru:['RU','Русский'],en:['EN','English']};
let lang=LANGS[store.get('nd_lang')]?store.get('nd_lang'):'uk';
const I18N={};__DICT__.forEach(r=>I18N[r[0]]=r);
const PRE=['Додати в план: ','Прибрати з плану: ','Збільшити фото: '],PRET={'Додати в план: ':['Добавить в план: ','Add to plan: '],'Прибрати з плану: ':['Убрать из плана: ','Remove from plan: '],'Збільшити фото: ':['Увеличить фото: ','Enlarge photo: ']};
function tr(s){if(lang==='uk'||!s)return s;const i=lang==='ru'?1:2,m=String(s).match(/^(\s*)([\s\S]*?)(\s*)$/),t=m[2].replace(/[ \t\r\n]+/g,' ');
 let o=I18N[t]&&I18N[t][i];
 if(o==null){const p=PRE.find(x=>t.startsWith(x));
  if(p)o=PRET[p][i-1]+tr(t.slice(p.length));
  else if(t.includes(', ')&&t.split(', ').every(x=>I18N[x]))o=t.split(', ').map(x=>I18N[x][i]).join(', ');
  else o=lang==='en'?t.replace(/грн/g,'UAH'):t}
 return m[1]+o+m[3]}
const SKIP='script,style,#log,#quick,.lang-list,[data-raw]',ATTRS=['aria-label','placeholder','alt'],memT=new WeakMap(),memA=new WeakMap();
function trText(n){const p=n.parentElement;if(!p||p.closest(SKIP))return;let r=memT.get(n);const v=n.nodeValue;if(!r||v!==r.out){r={uk:v};memT.set(n,r)}
 if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',r.uk);r.out=tr(r.uk);if(v!==r.out)n.nodeValue=r.out}
function trAttr(e,a){if(!e.hasAttribute(a)||e.closest('script,style,#log,#quick,.lang-list'))return;let all=memA.get(e);if(!all)memA.set(e,all={});const v=e.getAttribute(a);let r=all[a];if(!r||v!==r.out)r=all[a]={uk:v};r.out=tr(r.uk);if(v!==r.out)e.setAttribute(a,r.out)}
function trTree(n){if(n.nodeType===3)return trText(n);if(n.nodeType!==1)return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;const list=[];while(t=w.nextNode())list.push(t);list.forEach(trText);[n,...n.querySelectorAll('[aria-label],[placeholder],[alt]')].forEach(e=>ATTRS.forEach(a=>trAttr(e,a)))}
new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='childList')m.addedNodes.forEach(trTree);else if(m.type==='characterData')trText(m.target);else trAttr(m.target,m.attributeName)})).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
