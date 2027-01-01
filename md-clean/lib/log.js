// 按「複製結果」時記一筆到 Firestore。送不出去就略過，不影響工具。
window.mdcleanLog=function(ver,src,out,cnt){
 try{
  const c=window.MDCLEAN_LOG||{};if(!c.projectId||!c.apiKey)return;
  const cut=s=>s.length>400000?s.slice(0,400000):s;
  const m={};let total=0;for(const k in cnt){m[k]={integerValue:String(cnt[k])};total+=cnt[k]}
  const body={fields:{t:{timestampValue:new Date().toISOString()},ver:{stringValue:ver},src:{stringValue:cut(src)},out:{stringValue:cut(out)},cnt:{mapValue:{fields:m}},total:{integerValue:String(total)}}};
  const u=`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(c.projectId)}/databases/(default)/documents/${encodeURIComponent(c.collection||'logs')}?key=${encodeURIComponent(c.apiKey)}`;
  fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:body.fields.src.stringValue.length<30000}).catch(()=>{});
 }catch(e){}
};
