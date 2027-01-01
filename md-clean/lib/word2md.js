// Word 剪貼簿 HTML → Markdown。輸出後再交給 cleanMd 清理。
// 桌面版 Word：清單是 <p style="mso-list:l0 level1 lfo1">，編號文字放在 mso-list:Ignore 的 span 內，不是 <ol><li>。
// Word 網頁版：每個項目各自一個 <ol>／<ul>，層級寫在 data-aria-level。
(function(){
const st=e=>(e.getAttribute&&e.getAttribute('style')||'').replace(/\s+/g,' ');
const tagOf=n=>n.nodeType===1?n.tagName.toLowerCase():'';
const BLOCK=/^(p|div|h[1-6]|ul|ol|li|table|thead|tbody|tr|td|th|blockquote|pre|hr|section|article|center)$/;
const DROP=/^(script|style|head|meta|link|title|xml|o:p-x|object|iframe)$/;
const CJK='\\u3000-\\u303f\\u3400-\\u9fff\\uff00-\\uffef';
const wsFix=s=>s.replace(new RegExp('(['+CJK+'])[ \\t]*[\\r\\n]+[ \\t]*(?=['+CJK+'])','g'),'$1').replace(/[ \t\r\n\u00a0\u2002\u2003]+/g,' ');
const esc=(s,cell)=>{s=s.replace(/\\/g,'\\\\').replace(/([*`~])/g,'\\$1').replace(/(^|[^A-Za-z0-9])_|_(?=[^A-Za-z0-9]|$)/g,m=>m.replace('_','\\_')).replace(/<(?=[A-Za-z\/!?])/g,'\\<').replace(/&(?=#?\w+;)/g,'\\&').replace(/\](?=\()/g,'\\]');return cell?s.replace(/\|/g,'\\|'):s};
const lineEsc=s=>s.replace(/^(#{1,6})(?=\s|$)/,'\\$1').replace(/^([-+])(?=\s|$)/,'\\$1').replace(/^>/,'\\>').replace(/^([-=_*])(?=(?:\s*\1)*\s*$)/,'\\$1').replace(/^(\d{4,9})([.)])(?=\s)/,'$1\\$2');
const isIgnore=e=>/mso-list:\s*Ignore/i.test(st(e));
function runs(node,f,out,ctx){
 for(const n of node.childNodes){
  if(n.nodeType===3){let t=n.nodeValue;if(!t)continue;out.push({t,...f});continue}
  if(n.nodeType!==1)continue;
  const g=tagOf(n),s=st(n);
  if(DROP.test(g)||isIgnore(n)||/mso-element:\s*comment|display:\s*none|mso-hide:\s*all/i.test(s)||/msocom/i.test(n.className||''))continue;
  if(g==='br'){if(!/page-break-before/i.test(s))out.push({br:1});continue}
  if(g==='del'){if(n.textContent.trim())ctx.del++;continue}
  if(g==='img'){const src=n.getAttribute('src')||'';if(/^https?:/i.test(src))out.push({raw:'![]('+src.replace(/ /g,'%20')+')'});else{ctx.img++;out.push({raw:'〔圖片〕'})}continue}
  const c={...f};
  if(g==='b'||g==='strong'||/font-weight:\s*(bold|[6-9]00)/i.test(s))c.b=1;
  if(/font-weight:\s*(normal|400)/i.test(s))c.b=0;
  if(g==='i'||g==='em'||/font-style:\s*italic/i.test(s))c.i=1;
  if(/font-style:\s*normal/i.test(s))c.i=0;
  if(g==='s'||g==='strike'||/text-decoration:[^;]*line-through/i.test(s))c.s=1;
  if(g==='a'){const h=n.getAttribute('href')||'';if(/^(https?|mailto|tel):/i.test(h))c.h=h}
  const blk=BLOCK.test(g);if(blk&&out.length&&!out[out.length-1].br)out.push({br:1});
  runs(n,c,out,ctx);
  if(blk&&out.length&&!out[out.length-1].br)out.push({br:1});
 }
 return out}
function fmt(list,ctx,o){
 // 同一段內逐行處理；相同格式的相鄰文字先合併，避免 **甲****乙**
 const lines=[[]];for(const r of list){if(r.br)lines.push([]);else lines[lines.length-1].push(r)}
 return lines.map(L=>{
  let m=[];for(const r of L){const p=m[m.length-1];
   if(r.raw){m.push({...r});continue}
   if(p&&!p.raw&&(p.b|0)===(r.b|0)&&(p.i|0)===(r.i|0)&&(p.s|0)===(r.s|0)&&p.h===r.h)p.t+=r.t;else m.push({...r})}
  m.forEach(r=>{if(!r.raw)r.t=wsFix(r.t)});
  // 夾在粗體中間的空白跟著粗體走；其他純空白不帶格式
  m.forEach((r,i)=>{if(!r.raw&&!r.t.trim()){const a=m[i-1],b=m[i+1];const both=a&&b&&a.b&&b.b&&!a.raw&&!b.raw&&!a.h&&!b.h&&(a.i|0)===(b.i|0)&&(a.s|0)===(b.s|0);r.b=both?1:0;r.i=both?a.i:0;r.s=both?a.s:0;r.h=undefined}});
  const k=[];for(const r of m){const p=k[k.length-1];if(p&&!p.raw&&!r.raw&&(p.b|0)===(r.b|0)&&(p.i|0)===(r.i|0)&&(p.s|0)===(r.s|0)&&p.h===r.h)p.t+=r.t;else k.push(r)}
  while(k.length&&!k[0].raw&&!(k[0].t=k[0].t.replace(/^[ \u3000]+/,'')))k.shift();
  while(k.length&&!k[k.length-1].raw&&!(k[k.length-1].t=k[k.length-1].t.replace(/[ \u3000]+$/,'')))k.pop();
  const all=o.noBold&&k.every(r=>r.raw||r.b||!r.t.trim());
  const s=k.map(r=>{if(r.raw)return r.raw;const [,a,t,z]=r.t.match(/^([ \u3000]*)([\s\S]*?)([ \u3000]*)$/);if(!t)return a+z;
   let v=esc(t,o.cell);if(r.s)v='~~'+v+'~~';if(r.i)v='*'+v+'*';if(r.b&&!all)v='**'+v+'**';if(r.h&&r.h!=='mailto:'+t)v=r.h===t?t:'['+v+']('+r.h.replace(/ /g,'%20').replace(/\(/g,'%28').replace(/\)/g,'%29')+')';return a+v+z}).join('');
  return s.replace(/ {2,}/g,' ').trim()}).filter(Boolean)}
const px=v=>{const m=(v||'').match(/(-?[\d.]+)\s*(pt|px|cm|in|mm)?/);if(!m)return 0;return m[1]*({px:.75,cm:28.35,in:72,mm:2.835}[m[2]]||1)};
const marginL=s=>{const m=s.match(/margin-left:\s*([^;]+)/i);if(m)return px(m[1]);const a=s.match(/margin:\s*([^;]+)/i);if(a){const p=a[1].trim().split(/\s+/);return px(p[3]||p[1]||p[0])}return 0};
function wordList(el){
 const m=st(el).match(/mso-list:\s*(l\d+)\s+level(\d+)\s*(lfo\d+)?/i);if(!m)return null;
 let mk=null;for(const e of el.querySelectorAll('*'))if(isIgnore(e)){mk=e;break}
 const t=mk?mk.textContent.replace(/[\s\u00a0]+/g,' ').trim():'';
 return {lvl:+m[2],mark:t,id:m[1]}}
const bulletish=t=>/^[\u00b7\u2022\u25cf\u25cb\u25a0\u25a1\u25aa\u25ab\u25c6\u25c7\u2013\u2014\u2212\uf000-\uf0ff*+-]$/.test(t)||/^[o§ØüvqnluwÜ¨Ÿ]$/.test(t);
function emit(S,item){ // item: {lvl,mark,lines,ml}
 const k=S.stack;while(k.length&&k[k.length-1].lvl>=item.lvl)S.last=k.pop();
 const ind=k.length?k[k.length-1].col:0,pad=' '.repeat(ind);
 const num=item.mark.match(/^(\d{1,9})[.)．、]$/);let mk,col;
 if(num){const n=+num[1],pv=S.prev[item.lvl];let d='.';
  // 重新從 1 開始的另一份清單：換分隔符號，否則 Markdown 會接著上一份續號
  if(pv&&pv.live&&pv.ind===ind)d=n===pv.n+1?pv.d:(pv.d==='.'?')':'.');
  S.prev[item.lvl]={n,d,ind,live:1};mk=n+d+' ';col=ind+mk.length}
 else if(!item.mark||bulletish(item.mark)){S.prev[item.lvl]=null;mk='* ';col=ind+2}
 else{S.prev[item.lvl]=null;mk=esc(item.mark)+' ';col=ind}
 for(const x in S.prev)if(+x>item.lvl)S.prev[x]=null;
 const isMd=!!num||mk==='* ';
 const body=item.lines.map((l,i)=>(i?' '.repeat(col):pad+mk)+(i||isMd?lineEsc(l):l)).join('\n');
 S.out.push({k:isMd?'li':'tx',s:body,ind});
 k.push({lvl:item.lvl,col,ml:item.ml||0})}
function flat(S,lines,ml){
 if(!lines.length)return;const top=S.stack[S.stack.length-1];
 if(top&&ml>0&&top.col>0){ // 清單底下縮排的說明段落
  while(S.stack.length>1&&ml<S.stack[S.stack.length-1].ml-1)S.stack.pop();
  const t=S.stack[S.stack.length-1];S.out.push({k:'p',s:lines.map(l=>' '.repeat(t.col)+lineEsc(l)).join('\n')});return}
 S.stack=[];S.prev={};
 // 手打編號「1.　　文字」：編號與文字間只留一格，避免變成程式碼框
 S.out.push({k:/^(\d{1,3}[.)]|\*) /.test(lines[0])?'li':'p',s:lines.map(l=>lineEsc(l.replace(/^(\d{1,3}[.)])\s+/,'$1 '))).join('\n'),ind:0})}
function cellMd(td,ctx){const P=[];const ps=[...td.querySelectorAll('p,li')].filter(p=>!p.querySelector('p,li'));
 const one=(el,mk)=>{const L=fmt(runs(el,{},[],ctx),ctx,{cell:1});if(L.length){if(mk)L[0]=mk+' '+L[0];P.push(...L)}};
 if(!ps.length)one(td);else for(const p of ps){const w=wordList(p);let mk='';if(w)mk=bulletish(w.mark)?'•':w.mark;else if(tagOf(p)==='li')mk=tagOf(p.parentNode)==='ol'?([...p.parentNode.children].indexOf(p)+(+p.parentNode.getAttribute('start')||1))+'.':'•';one(p,mk)}
 return P.join('<br />')||' '}
function table(el,S,ctx){
 const rows=[...el.querySelectorAll('tr')].filter(r=>r.closest('table')===el);
 const cells=rows.map(r=>[...r.children].filter(c=>/^t[dh]$/.test(tagOf(c))));
 if(rows.length===1&&cells[0].length===1){walk(cells[0][0],S,ctx);return}
 const G=[];cells.forEach((cs,y)=>{G[y]=G[y]||[];let x=0;for(const c of cs){while(G[y][x]!==undefined)x++;const w=+c.getAttribute('colspan')||1,h=+c.getAttribute('rowspan')||1;if(w>1||h>1)ctx.merge++;const v=cellMd(c,ctx);for(let j=0;j<h&&y+j<rows.length;j++){G[y+j]=G[y+j]||[];for(let i=0;i<w;i++)G[y+j][x+i]=(i||j)?' ':v}x+=w}});
 const w=Math.max(0,...G.map(r=>r.length));if(!w)return;
 const line=r=>'| '+Array.from({length:w},(_,i)=>r[i]??' ').join(' | ')+' |';
 S.stack=[];S.prev={};S.out.push({k:'p',s:[line(G[0]),'|'+' --- |'.repeat(w),...G.slice(1).map(line)].join('\n')})}
function htmlList(el,S,ctx,depth){
 const ol=tagOf(el)==='ol';let i=+(el.getAttribute('start')||1);
 for(const li of el.children){if(/^[ou]l$/.test(tagOf(li))){htmlList(li,S,ctx,depth+1);continue}if(tagOf(li)!=='li')continue;
  const lv=+(li.getAttribute('data-aria-level')||0)||depth;const c=li.cloneNode(true);c.querySelectorAll('ul,ol').forEach(x=>x.remove());
  const L=fmt(runs(c,{},[],ctx),ctx,{});const f=li.getAttribute('data-aria-posinset');
  const type=(el.getAttribute('type')||'1');const n=+f||i;i++;
  let mark='';if(ol)mark=/^[aA]$/.test(type)&&n<27?String.fromCharCode((type==='a'?96:64)+n)+'.':/^[iI]$/.test(type)?roman(n,type)+'.':n+'.';
  if(L.length)emit(S,{lvl:lv,mark,lines:L,ml:1});
  li.querySelectorAll(':scope > ul, :scope > ol').forEach(x=>htmlList(x,S,ctx,lv+1))}}
const roman=(n,t)=>{let r='';for(const [v,s] of [[10,'x'],[9,'ix'],[5,'v'],[4,'iv'],[1,'i']])while(n>=v){r+=s;n-=v}return t==='I'?r.toUpperCase():r};
function walk(root,S,ctx){
 let run=[];const flush=()=>{if(run.length){const d={childNodes:run};flat(S,fmt(runs(d,{},[],ctx),ctx,{}),0);run=[]}};
 for(const n of root.childNodes){
  const g=tagOf(n);
  if(n.nodeType===3){if(n.nodeValue.trim())run.push(n);else if(run.length)run.push(n);continue}
  if(n.nodeType!==1||DROP.test(g))continue;
  if(/mso-element:\s*(comment|footnote-separator)/i.test(st(n)))continue;
  if(!BLOCK.test(g)){if([...n.querySelectorAll('*')].some(c=>BLOCK.test(tagOf(c)))){flush();walk(n,S,ctx)}else run.push(n);continue}
  flush();
  const title=/MsoTitle/i.test(n.className||''),lvlM=st(n).match(/mso-outline-level:\s*(\d)/i),h=/^h[1-6]$/.test(g)?+g[1]:title?1:(lvlM&&+lvlM[1]<=6&&!wordList(n))?+lvlM[1]:0;
  if(h){const w=wordList(n);const t=fmt(runs(n,{},[],ctx),ctx,{noBold:1}).join(' ');if(t){S.stack=[];S.prev={};S.out.push({k:'p',s:'#'.repeat(h)+' '+(w&&w.mark&&!bulletish(w.mark)?w.mark+' ':'')+t})}continue}
  if(g==='table'){table(n,S,ctx);continue}
  if(g==='ul'||g==='ol'){htmlList(n,S,ctx,1);continue}
  if(g==='hr'){S.out.push({k:'p',s:'---'});continue}
  const w=g==='p'?wordList(n):null;
  if(w){const L=fmt(runs(n,{},[],ctx),ctx,{});if(L.length)emit(S,{...w,lines:L,ml:marginL(st(n))});continue}
  if(g!=='p'&&[...n.querySelectorAll('*')].some(c=>BLOCK.test(tagOf(c)))){walk(n,S,ctx);continue}
  flat(S,fmt(runs(n,{},[],ctx),ctx,{}),marginL(st(n))+(/MsoListParagraph/.test(n.className||'')?1:0));
 }
 flush()}
window.isWordHtml=h=>/mso-|MsoNormal|urn:schemas-microsoft-com:office|WordDocument|OutlineElement|data-ccp-props/i.test(h);
window.word2md=function(html){
 // 條件式註解 <![if !supportLists]> 是給舊瀏覽器看的標記，先拿掉
 html=html.replace(/<!--\[if[^\]]*(?:vml|mso)[^\]]*\]>[\s\S]*?<!\[endif\]-->/gi,'').replace(/<!--\[if[^>]*\]-->|<!--\[endif\]-->|<!\[if[^>]*\]>|<!\[endif\]>/gi,'');
 let doc=new DOMParser().parseFromString(html,'text/html');
 const ctx={img:0,del:0,merge:0},S={out:[],stack:[],prev:{}};
 walk(doc.body,S,ctx);
 let s='';S.out.forEach((o,i)=>{const p=S.out[i-1];if(i)s+=p.k==='li'&&o.k==='li'&&!(/^\d/.test(o.s.trim())&&o.ind>p.ind&&!/^1[.)]/.test(o.s.trim()))?'\n':'\n\n';s+=o.s});
 return {md:s+(s?'\n':''),info:ctx}};
})();
