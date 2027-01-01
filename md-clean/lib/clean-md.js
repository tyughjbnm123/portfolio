// Markdown 清理規則與引擎（取自 index.html，供同資料夾其他工具共用）。
(function(root){
const RULES=[
 {id:'zw',name:'零寬字元',desc:'刪除看不見的零寬空白（U+200B 等），常從網頁或編輯器複製時帶入。',on:true},
 {id:'span',name:'span / font 標籤',desc:'拿掉 <span>、<font> 標籤，保留裡面的文字。',on:true},
 {id:'nbspLine',name:'只有 &nbsp; 的行',desc:'整行只有 &nbsp; 的「撐空行」改為空行。若是刻意用 &nbsp; 留空白，請關閉。',on:true},
 {id:'nbspInline',name:'文字中的 &nbsp;',desc:'文字中的 &nbsp; 改回一般空格。',on:true},
 {id:'brLine',name:'只有 <br> 的行',desc:'整行只有 <br /> 的行改為空行。',on:true},
 {id:'brEnd',name:'行尾 <br>',desc:'表格以外，行尾多出來的 <br />（換行本身已會斷行，<br /> 會再多一行空白）。表格內的 <br /> 不動。',on:true},
 {id:'quadStar',name:'相鄰粗體 ****',desc:'「**甲****乙**」合併成「**甲乙**」；單獨的「****」刪除。',on:true},
 {id:'emptyBold',name:'空的粗體 ** **',desc:'刪除中間沒有文字的粗體符號。',on:true},
 {id:'boldSpace',name:'粗體內前後空白',desc:'「**文字 **」的空白移到 ** 外面；粗體內側有空白時不會變粗。',on:true},
 {id:'boldPunct',name:'粗體旁全形標點',desc:'「**說明：**內容」改成「**說明**：內容」，讓 ** 不再外露。只在改了以後真的會變粗時才改。',on:true},
 {id:'escape',name:'多餘跳脫字元 \\',desc:'刪除不影響顯示的反斜線（例如 \\_、\\#、1\\.）。每一個都先試算預覽，畫面相同才刪。',on:true},
 {id:'listDouble',name:'重疊清單符號 * *',desc:'「* * 內容」（按了兩次列表或縮排）改成單一「* 內容」。',on:true},
 {id:'emptyItem',name:'空的清單項目',desc:'刪除只有「*」「-」「1.」沒有內容的清單行。',on:true},
 {id:'emptyHeading',name:'空的標題',desc:'刪除只有「#」沒有文字的標題行。',on:true},
 {id:'lead',name:'行首半形空格',desc:'段落行首 1–3 個半形空格刪除。清單底下的縮排、4 格以上的縮排不動。',on:true},
 {id:'leadFull',name:'行首全形空格',desc:'段落行首的全形空白（　）刪除。中文刻意縮排時請關閉。',on:false},
 {id:'trail',name:'行尾空白',desc:'刪除行尾空格與 Tab。',on:true},
 {id:'blank',name:'連續空行',desc:'兩行以上的空行合併成一行，並去掉開頭結尾的空行。',on:true}
];
function cleanMd(src,opt,lute){
 const on=id=>opt[id]!==false&&(opt[id]||RULES.find(r=>r.id===id).on);
 const cnt={};RULES.forEach(r=>cnt[r.id]=0);
 const hit=(id,n=1)=>{cnt[id]+=n};
 const render=s=>{try{return lute.Md2HTML(s)}catch(e){return null}};
 let s=src.replace(/\r\n?/g,'\n');
 if(on('zw')){s=s.replace(/[​‌‍⁠﻿]/g,()=>{hit('zw');return ''})}
 let L=s.split('\n');
 // mark fenced code
 const code=[];let fence=null;
 for(let i=0;i<L.length;i++){const m=L[i].match(/^\s{0,3}(`{3,}|~{3,})/);
  if(fence){code[i]=true;if(m&&m[1][0]===fence[0]&&m[1].length>=fence.length&&/^\s{0,3}[`~]+\s*$/.test(L[i]))fence=null;}
  else if(m){fence=m[1];code[i]=true}else code[i]=false}
 const isTable=l=>/^\s*\|/.test(l)||/\|\s*$/.test(l);
 const listRe=/^\s{0,3}([*+-]|\d{1,9}[.)])(\s|$)/;
 let inList=false,prevBlank=true,out=[];
 for(let i=0;i<L.length;i++){
  let l=L[i];
  if(code[i]){out.push(l);prevBlank=false;continue}
  if(on('span')){l=l.replace(/<\/?(span|font)\b[^>]*>/gi,()=>{hit('span');return ''})}
  if(on('nbspLine')&&/\S/.test(l)&&/^(\s|&nbsp;| )+$/i.test(l)){hit('nbspLine');l=''}
  if(on('nbspInline')){l=l.replace(/(&nbsp;| )+/gi,()=>{hit('nbspInline');return ' '})}
  const br=/<br\s*\/?>/i;
  if(on('brLine')&&/\S/.test(l)&&/^(\s*<br\s*\/?>\s*)+$/i.test(l)){hit('brLine');l=''}
  if(on('brEnd')&&!isTable(l)&&/<br\s*\/?>\s*$/i.test(l)&&/\S/.test(l.replace(/(<br\s*\/?>\s*)+$/i,''))){hit('brEnd');l=l.replace(/(\s*<br\s*\/?>)+\s*$/i,'')}
  if(on('emptyHeading')&&/^\s{0,3}#{1,6}\s*$/.test(l)){hit('emptyHeading');l=''}
  if(on('listDouble')){const m=l.match(/^(\s*)([*+-])[ \t]+(?:[*+-][ \t]+)+(?=\S)/);if(m){hit('listDouble');l=m[1]+m[2]+' '+l.slice(m[0].length)}}
  if(on('emptyItem')&&/^\s*([*+-]|\d{1,9}[.)])\s*$/.test(l)){
   // a lone "-" right under a paragraph is a heading underline: leave it
   const prev=out.length?out[out.length-1]:'';
   if(!( /^\s*-\s*$/.test(l)&&/\S/.test(prev)&&!listRe.test(prev))){hit('emptyItem');l=''}}
  if(on('emptyBold')&&/^\s*\*\*[ \t\u3000]+\*\*\s*$/.test(l)){hit('emptyBold');l=''}
  // bold
  if(/\*\*/.test(l)&&!/^\s*(\*\s*){3,}$/.test(l))l=fixBold(l,on,hit,render);
  if(on('escape')&&/\\[!-\/:-@\[-`{-~]/.test(l)&&!isTable(l))l=fixEsc(l,hit,render);
  // leading spaces
  const blank=!/\S/.test(l);
  if(!blank){
   const ind=l.match(/^ */)[0].length;
   if(listRe.test(l)){inList=true}
   else if(inList&&(ind>0||!prevBlank)){/* list continuation */}
   else{inList=false;
    if(on('lead')&&ind>0&&ind<4){hit('lead');l=l.slice(ind)}
    if(on('leadFull')&&/^[ 　]*　/.test(l)){hit('leadFull');l=l.replace(/^[ 　]+/,'')}}
  }
  if(on('trail')&&/[ \t]+$/.test(l)&&/\S/.test(l)){hit('trail');l=l.replace(/[ \t]+$/,'')}
  else if(on('trail')&&!/\S/.test(l))l='';
  prevBlank=!/\S/.test(l);
  out.push(l);
 }
 if(on('blank')){const o=[];let b=0;
  for(let i=0;i<out.length;i++){const isB=out[i]===''&&!code[i];
   if(isB){b++;if(b>1){hit('blank');continue}}else b=0;o.push(out[i])}
  while(o.length&&o[0]===''){o.shift();}
  while(o.length&&o[o.length-1]===''){o.pop();}
  out=o}
 return {text:out.join('\n')+(out.length?'\n':''),cnt};
}
function protectCode(l){const keep=[];return{t:l.replace(/(`+)[\s\S]*?\1/g,m=>{keep.push(m);return '\u0000'+(keep.length-1)+'\u0000'}),back:t=>t.replace(/\u0000(\d+)\u0000/g,(_,i)=>keep[+i])}}
const strongN=h=>h==null?-1:(h.match(/<strong>/g)||[]).length;
function fixBold(line,on,hit,render){
 const p=protectCode(line);let t=p.t;
 if(on('quadStar')){t=t.replace(/(^|[^*])\*{4}(?!\*)/g,(m,a)=>{hit('quadStar');return a})}
 // pair ** runs
 const pos=[];const re=/(?<!\*)\*\*(?!\*)/g;let m;while(m=re.exec(t))pos.push(m.index);
 if(pos.length<2||pos.length%2)return p.back(t);
 const WS=/^[ \t　]+|[ \t　]+$/g;
 const CLOSE='：:，,。、；;！!？?）)」』】》〉…—．.';const OPEN='（(「『【《〈';
 let res='',last=0;
 for(let k=0;k<pos.length;k+=2){
  const a=pos[k],b=pos[k+1];let inner=t.slice(a+2,b);
  res+=t.slice(last,a);last=b+2;
  if(on('emptyBold')&&!/[^ \t　]/.test(inner)){hit('emptyBold');res+=inner?' ':'';continue}
  let pre='',post='';
  if(on('boldSpace')){const l0=inner.match(/^[ \t　]+/),r0=inner.match(/[ \t　]+$/);
   if(l0||r0){hit('boldSpace');pre=l0?l0[0]:'';post=r0?r0[0]:'';inner=inner.replace(WS,'')}}
  if(on('boldPunct')){
   let p2='',q2='',ii=inner;
   const after=t[b+2]||'',before=res.slice(-1)||'';
   while(ii.length>1&&CLOSE.includes(ii.slice(-1))&&after&&!/\s/.test(after)&&!post){q2=ii.slice(-1)+q2;ii=ii.slice(0,-1)}
   while(ii.length>1&&OPEN.includes(ii[0])&&before&&!/\s/.test(before)&&!pre){p2+=ii[0];ii=ii.slice(1)}
   // also matching closing bracket if we moved an opening one
   if(p2&&!q2){const pair={'（':'）','(':')','「':'」','『':'』','【':'】','《':'》','〈':'〉'};const c=pair[p2.slice(-1)];if(c&&ii.endsWith(c)){q2=c;ii=ii.slice(0,-1)}}
   if(p2||q2){const cand=pre+p2+'**'+ii+'**'+q2+post, orig=pre+'**'+inner+'**'+post;
    const ctx=s=>res+s+t.slice(b+2);
    if(strongN(render(p.back(ctx(cand))))>strongN(render(p.back(ctx(orig))))){hit('boldPunct');res+=cand;continue}}
  }
  res+=pre+'**'+inner+'**'+post;
 }
 res+=t.slice(last);
 return p.back(res);
}
function fixEsc(line,hit,render){
 const p=protectCode(line);let t=p.t;const base=render(p.back(t));if(base==null)return line;
 let i=0;
 while((i=t.indexOf('\\',i))>=0){
  const c=t[i+1];
  if(c&&/[!-\/:-@\[-`{-~]/.test(c)&&c!=='|'&&c!=='\\'&&c!=='*'){
   const cand=t.slice(0,i)+t.slice(i+1);
   if(render(p.back(cand))===base){t=cand;hit('escape');i+=1;continue}
   i+=2;continue}
  i+=(c==='\\')?2:1;
 }
 return p.back(t);
}
root.MDClean={RULES,cleanMd};
})(window);
