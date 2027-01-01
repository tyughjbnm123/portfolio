// 轉換紀錄列表。使用者版：只顯示這台電腦（瀏覽器）的紀錄。後端版：登入後讀取 Firestore 全部紀錄並可刪除。
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=t=>{const d=new Date(t);if(isNaN(d))return '';const p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}/${p(d.getMonth()+1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`};
const first=s=>{const l=String(s).split('\n').find(x=>x.trim())||'';return l.length>60?l.slice(0,60)+'…':l};
function item(e,extra){
 return `<details class="hi" data-id="${esc(e.id||'')}"><summary><span class="ht">${esc(fmt(e.t))}</span>${e.ver?`<span class="hv">${e.ver==='admin'?'後端版':'使用者版'}</span>`:''}<span class="hn">處理 ${esc(e.total||0)} 處</span><span class="hp">${esc(first(e.src))}</span></summary>
<div class="hb"><div><b>原始資料</b><pre>${esc(e.src)}</pre></div><div><b>清理結果</b><pre>${esc(e.out)}</pre></div></div>${extra||''}</details>`}
const KEY='mdclean.hist',MAX=50;
function loadLocal(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return []}}
function saveLocal(e){let a=loadLocal();a.unshift(e);a=a.slice(0,MAX);
 while(a.length){try{localStorage.setItem(KEY,JSON.stringify(a));return}catch(err){a.pop()}}}
window.mdcleanHist={
 // 使用者版
 initLocal(el){this.el=el;this.renderLocal()},
 addLocal(src,out,total){saveLocal({t:new Date().toISOString(),src,out,total});if(this.el)this.renderLocal()},
 renderLocal(){const a=loadLocal();
  this.el.innerHTML=`<div class="hh"><h2>轉換紀錄</h2><small>只顯示這台電腦按過「儲存」的最近 ${MAX} 筆</small></div>`+(a.length?a.map(e=>item(e)).join(''):'<p class="he">還沒有紀錄。按「儲存」後會出現在這裡。</p>')},
 // 後端版
 async initAdmin(el){this.el=el;const c=window.MDCLEAN_LOG||{};this.c=c;
  if(!c.projectId||!c.apiKey){el.innerHTML='<div class="hh"><h2>轉換紀錄</h2></div><p class="he">尚未設定 Firebase（config.js）。</p>';return}
  let s=null;try{s=JSON.parse(sessionStorage.getItem('mdclean.auth')||'null')}catch(e){}
  if(s&&s.exp>Date.now())this.auth=s;
  this.auth?this.list():this.loginForm()},
 loginForm(msg){
  this.el.innerHTML=`<div class="hh"><h2>轉換紀錄</h2><small>登入後可查看所有人的紀錄並刪除</small></div>
<form class="lf" id="hLogin"><input id="hEmail" type="email" autocomplete="username" placeholder="Email" required><input id="hPw" type="password" autocomplete="current-password" placeholder="密碼" required><button class="pri">登入</button><span class="hm">${esc(msg||'')}</span></form>`;
  this.el.querySelector('#hLogin').addEventListener('submit',e=>{e.preventDefault();this.login(this.el.querySelector('#hEmail').value,this.el.querySelector('#hPw').value)})},
 async login(email,pw){
  try{const r=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(this.c.apiKey),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password:pw,returnSecureToken:true})});
   const j=await r.json();if(!r.ok)throw new Error((j.error&&j.error.message)||'登入失敗');
   this.auth={token:j.idToken,email:j.email,exp:Date.now()+(+j.expiresIn-60)*1000};try{sessionStorage.setItem('mdclean.auth',JSON.stringify(this.auth))}catch(e){}
   this.list()}
  catch(e){const m=String(e.message);this.loginForm(/INVALID|PASSWORD|EMAIL/.test(m)?'帳號或密碼錯誤':'登入失敗：'+m)}},
 logout(){this.auth=null;try{sessionStorage.removeItem('mdclean.auth')}catch(e){}this.loginForm()},
 base(){return `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(this.c.projectId)}/databases/(default)/documents/${encodeURIComponent(this.c.collection||'logs')}`},
 async list(){
  if(!this.auth||this.auth.exp<Date.now())return this.logout();
  this.el.innerHTML=`<div class="hh"><h2>轉換紀錄</h2><small>${esc(this.auth.email)}</small><button id="hRe">重新整理</button><button id="hOut">登出</button></div><p class="he">讀取中…</p>`;
  this.bindTop();
  try{const r=await fetch(this.base()+'?pageSize=200&orderBy=t%20desc',{headers:{Authorization:'Bearer '+this.auth.token}});
   const j=await r.json();if(!r.ok)throw new Error(r.status===403?'這個帳號沒有讀取權限':(j.error&&j.error.message)||r.status);
   const v=f=>f?(f.stringValue??f.integerValue??f.timestampValue??''):'';
   const a=(j.documents||[]).map(d=>({id:d.name.split('/').pop(),t:v(d.fields.t),ver:v(d.fields.ver),src:v(d.fields.src),out:v(d.fields.out),total:v(d.fields.total)}));
   this.el.querySelector('.he').outerHTML=a.length?`<p class="hc">共 ${a.length} 筆${a.length>=200?'（只列最新 200 筆）':''}</p>`+a.map(e=>item(e,'<div class="hd"><button class="del">刪除這筆</button></div>')).join(''):'<p class="he">目前沒有紀錄。</p>';
   this.el.querySelectorAll('.del').forEach(b=>b.addEventListener('click',()=>this.del(b)));
  }catch(e){const p=this.el.querySelector('.he');if(p)p.textContent='讀取失敗：'+e.message}},
 bindTop(){this.el.querySelector('#hRe').addEventListener('click',()=>this.list());this.el.querySelector('#hOut').addEventListener('click',()=>this.logout())},
 async del(b){
  if(b.dataset.c!=='1'){b.dataset.c='1';b.textContent='確定刪除？再按一次';b.classList.add('warn');setTimeout(()=>{if(b.isConnected){b.dataset.c='';b.textContent='刪除這筆';b.classList.remove('warn')}},4000);return}
  const d=b.closest('details');b.disabled=true;b.textContent='刪除中…';
  try{const r=await fetch(this.base()+'/'+encodeURIComponent(d.dataset.id),{method:'DELETE',headers:{Authorization:'Bearer '+this.auth.token}});
   if(!r.ok)throw new Error(r.status===403?'沒有刪除權限':r.status);d.remove()}
  catch(e){b.disabled=false;b.textContent='刪除失敗：'+e.message}}
};
})();
