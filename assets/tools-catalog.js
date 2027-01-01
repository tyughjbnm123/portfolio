(() => {
  'use strict';
  const {tools,categories,text}=window.ToolRoom;
  let language='zh';try{language=localStorage.getItem('yichi-language')==='en'?'en':'zh';}catch{}
  const copy={skip:['跳至工具清單','Skip to tools'],back:['↖ 回到首頁','↖ Home'],footer:['回到首頁 ↗','Back home ↗'],about:['我是誰','About'],work:['我做過什麼','Work'],tools:['我的工具房','My tools'],lab:['我正在探索','Explorations'],games:['我的遊戲室','Games'],lead:['把想做的事，變成可以直接使用的工具。','Find a tool for the thing you want to make.'],searchLabel:['搜尋工具','Search tools'],empty:['沒有找到符合的工具','No matching tools'],emptyHint:['試試其他關鍵字，或清除篩選查看全部工具。','Try another keyword, or clear the filters to see all tools.'],reset:['查看全部工具','Show all tools'],all:['全部工具','All tools'],allFilter:['全部','All'],allDescription:['從用途出發，找到適合這次任務的工具。','Start with what you want to do.'],open:['開啟工具 ↗','Open tool ↗'],searchPlaceholder:['搜尋工具名稱或用途，例如：分鏡、鋼琴、LINE','Search tools or tasks: storyboard, piano, LINE'],clear:['清除搜尋','Clear search'],filter:['依用途篩選','Filter by purpose'],find:['尋找工具','Find a tool'],navigation:['主導覽','Main navigation']};
  Object.assign(copy,{chooseCategory:['先選一個分類','Choose a category'],browseAll:['瀏覽全部工具 ↗','Browse all tools ↗'],backCategories:['← 回到分類','← Back to categories'],explore:['查看工具 ↗','Explore tools ↗']});
  copy.lead=['選一個方向，找到這次用得上的工具。','Choose a direction. Find the tools for your next idea.'];
  const t=key=>copy[key][language==='en'?1:0];
  const icons={
    storyboard:'<g transform="rotate(-5 110 70)"><rect class="soft" x="45" y="18" width="127" height="95" rx="8"/><rect class="paper" x="31" y="30" width="142" height="88" rx="8"/><path d="M32 48h140" class="faint"/><circle class="solid" cx="42" cy="39" r="2"/><circle class="solid" cx="50" cy="39" r="2"/><rect x="43" y="60" width="32" height="30" rx="3"/><path d="m47 82 9-12 13 15M84 64h33m-33 9h48m-48 9h25M43 102h106"/><path class="solid" d="m147 64 15 10-15 10z"/></g>',
    video:'<rect class="soft" x="106" y="24" width="71" height="97" rx="8" transform="rotate(7 142 72)"/><rect class="paper" x="41" y="20" width="76" height="101" rx="8" transform="rotate(-6 79 70)"/><circle cx="77" cy="45" r="9"/><path d="M77 54v28m0-18-19 13m19-13 17 13M77 82l-13 24m13-24 16 23"/><circle cx="144" cy="49" r="8"/><path d="M144 57v26m0-19-15 13m15-13 14-15 2-16M144 83l-12 22m12-22 14 20"/>',
    facs:'<rect class="paper" x="49" y="16" width="104" height="108" rx="18"/><ellipse class="soft" cx="96" cy="64" rx="27" ry="33"/><path d="M83 57h5m16 0h5M96 60v12m-13 9q13 10 26 0M64 114q32-34 64 0"/><circle class="solid" cx="83" cy="57" r="2"/><circle class="solid" cx="109" cy="57" r="2"/><rect class="soft" x="138" y="41" width="40" height="59" rx="8"/><path d="M150 55v30m16-30v30"/><circle class="solid" cx="150" cy="64" r="4"/><circle class="solid" cx="166" cy="77" r="4"/>',
    music:'<rect class="soft" x="34" y="41" width="151" height="77" rx="10"/><rect class="paper" x="43" y="59" width="133" height="49" rx="4"/><path d="M62 59v49m19-49v49m19-49v49m19-49v49m19-49v49m19-49v49"/><path class="solid" d="M57 59h10v28H57zm19 0h10v28H76zm38 0h10v28h-10zm19 0h10v28h-10zm19 0h10v28h-10z"/><path d="M90 31V14l28-5v17"/><ellipse class="solid" cx="85" cy="32" rx="6" ry="4"/><ellipse class="solid" cx="113" cy="27" rx="6" ry="4"/>',
    line:'<rect class="soft" x="68" y="10" width="79" height="120" rx="15" transform="rotate(7 107 70)"/><rect class="paper" x="60" y="10" width="79" height="120" rx="14"/><path d="M86 18h27m-23 104h20" class="faint"/><rect class="soft" x="71" y="33" width="57" height="37" rx="5"/><path d="m76 64 14-17 14 13 8-8 11 12M72 81h41m-41 9h29"/><rect class="paper" x="125" y="77" width="40" height="25" rx="8"/><path d="m134 89 7 6 13-13"/>',
    utm:'<rect class="paper" x="28" y="28" width="161" height="84" rx="10"/><path class="faint" d="M28 47h161"/><circle class="solid" cx="40" cy="37" r="2"/><circle class="solid" cx="49" cy="37" r="2"/><path d="M48 66h37m-37 12h55m-55 12h27"/><g transform="rotate(-35 143 77)"><rect x="125" y="65" width="24" height="18" rx="9"/><rect x="140" y="65" width="24" height="18" rx="9"/><path d="M138 74h13"/></g><path d="M178 116v12m-6-6h12"/>',
    raffle:'<path class="soft" d="M71 98h78l13 28H58z"/><circle class="paper" cx="110" cy="60" r="43"/><circle class="soft" cx="110" cy="60" r="34"/><circle cx="94" cy="72" r="10"/><circle cx="117" cy="80" r="9"/><circle cx="131" cy="60" r="8"/><circle cx="103" cy="49" r="9"/><circle class="solid" cx="87" cy="52" r="5"/><rect class="paper" x="88" y="108" width="44" height="10" rx="5"/><path d="M49 27v14m-7-7h14m111 7 5-5m-2 23h10"/>',
    prompt:'<rect class="soft" x="47" y="17" width="124" height="98" rx="8" transform="rotate(7 109 66)"/><rect class="paper" x="33" y="26" width="135" height="93" rx="8"/><path d="M47 43h33m-33 13h61m-61 13h49m-49 13h37"/><rect class="soft" x="116" y="45" width="39" height="48" rx="5"/><path d="m122 84 10-15 8 9 9-17M48 103h53"/><path class="solid" d="M174 94v26l9-6 9 6V94z"/>',
    slides:'<rect class="soft" x="28" y="22" width="164" height="97" rx="8"/><rect class="paper" x="36" y="30" width="148" height="76" rx="4"/><path d="M52 44h53m-53 7h82M110 119v12m-22 0h44" class="faint"/><rect x="48" y="65" width="30" height="23" rx="4"/><rect x="95" y="65" width="30" height="23" rx="4"/><rect x="142" y="65" width="30" height="23" rx="4"/><path d="M79 76h13m-5-4 5 4-5 4m39-4h13m-5-4 5 4-5 4"/>',
    mdclean:'<rect class="soft" x="24" y="26" width="78" height="92" rx="8"/><path class="faint" d="M36 44h40m-40 13h54m-54 13h30m-30 13h48m-48 13h36"/><path d="M82 44h8m-24 26h10m18 13h4"/><rect class="paper" x="120" y="26" width="78" height="92" rx="8"/><path d="M132 44h40m-40 13h54m-54 13h30m-30 13h48m-48 13h36"/><path d="M104 72h12m-5-5 5 5-5 5"/><path class="solid" d="m178 12 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
    word2md:'<rect class="paper" x="26" y="20" width="76" height="100" rx="6"/><path d="M38 38h38"/><path class="faint" d="M38 52h52m-46 12h40m-40 12h34"/><rect class="soft" x="38" y="86" width="52" height="24" rx="2"/><path class="faint" d="M38 98h52M58 86v24"/><path d="M106 70h12m-5-5 5 5-5 5"/><rect class="paper" x="122" y="30" width="76" height="80" rx="8"/><path d="M134 84V58l10 12 10-12v26m14-26v22m-8-8 8 8 8-8"/>'
  };
  const search=document.getElementById('tool-search'),filters=document.getElementById('catalog-filters'),grid=document.getElementById('catalog-grid');
  let category='home';
  const normalize=value=>value.normalize('NFKC').toLocaleLowerCase().replace(/臺/g,'台').trim();
  const ordered=categories.flatMap(c=>tools.filter(tool=>tool.group===c.id));
  function readRoute(){const params=new URL(location.href).searchParams;search.value=(params.get('q')||'').slice(0,100);const requested=params.get('category');category=categories.some(c=>c.id===requested)?requested:requested==='all'||search.value.trim()?'all':'home';}
  function route(push=false){const url=new URL(location.href);category==='home'?url.searchParams.delete('category'):url.searchParams.set('category',category);search.value.trim()?url.searchParams.set('q',search.value.trim()):url.searchParams.delete('q');if(url.href!==location.href)history[push?'pushState':'replaceState'](null,'',url);}
  function node(tag,cls,value){const el=document.createElement(tag);if(cls)el.className=cls;if(value!==undefined)el.textContent=value;return el;}
  const countFor=id=>id==='all'?tools.length:tools.filter(tool=>tool.group===id).length;
  function navigate(value,focus=false){category=value;search.value='';route(true);renderResults();if(focus)document.getElementById(value==='home'?'catalog-landing-title':'category-title').focus({preventScroll:true});}
  function bindNavigation(link,value){link.addEventListener('click',event=>{if(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;event.preventDefault();navigate(value,true);});}
  function buildCategories(){
    const parent=document.getElementById('catalog-categories');parent.replaceChildren();
    const categoryIcons={visual:'storyboard',audio:'music',marketing:'line',work:'slides'};
    categories.forEach((cat,index)=>{
      const card=node('a','catalog-category-card');card.href='tools.html?category='+cat.id;card.setAttribute('aria-labelledby','category-'+cat.id);
      const art=node('div','catalog-art');art.setAttribute('aria-hidden','true');art.innerHTML=`<svg viewBox="0 0 220 140" focusable="false">${icons[categoryIcons[cat.id]]}</svg>`;
      const content=node('div','catalog-category-content'),title=node('h3','',language==='en'?cat.en:cat.title);title.id='category-'+cat.id;
      const count=countFor(cat.id),amount=language==='en'?`${count} ${count===1?'tool':'tools'}`:`${count} 個工具`;
      content.append(node('span','catalog-category-number',String(index+1).padStart(2,'0')+' / '+amount),title,node('p','',language==='en'?cat.descriptionEn:cat.description),node('span','catalog-category-examples',tools.filter(tool=>tool.group===cat.id).map(tool=>text(tool,'short',language)).join(' · ')),node('span','catalog-category-enter',t('explore')));
      card.append(art,content);bindNavigation(card,cat.id);parent.append(card);
    });
  }
  function buildFilters(){filters.replaceChildren();for(const cat of [{id:'all',title:t('allFilter'),en:t('allFilter')},...categories]){const b=node('button','');b.type='button';b.dataset.category=cat.id;b.append(node('span','',language==='en'?cat.en:cat.title),node('small','',String(countFor(cat.id))));b.setAttribute('aria-pressed',String(category===cat.id));b.setAttribute('aria-controls','catalog-grid');b.addEventListener('click',()=>{category=cat.id;route(true);renderResults();});filters.append(b);}}
  function renderResults(){
    const landing=category==='home';document.getElementById('catalog-landing').hidden=!landing;document.getElementById('catalog-results').hidden=landing;filters.hidden=landing;document.body.classList.toggle('catalog-is-landing',landing);document.getElementById('search-clear').hidden=!search.value;
    if(landing){grid.replaceChildren();document.getElementById('catalog-count').textContent='';return;}
    const terms=normalize(search.value).split(/\s+/).filter(Boolean);
    const matches=ordered.filter(tool=>{const haystack=normalize([tool.title,tool.short,tool.purpose,tool.description,tool.category,...tool.tags,...tool.tagsEn,...Object.values(tool.en).flat()].join(' '));return(category==='all'||tool.group===category)&&terms.every(q=>haystack.includes(q));});
    filters.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.category===category)));
    const cat=categories.find(c=>c.id===category);
    document.getElementById('category-title').textContent=cat?(language==='en'?cat.en:cat.title):t('all');
    document.getElementById('category-description').textContent=cat?(language==='en'?cat.descriptionEn:cat.description):t('allDescription');
    document.getElementById('catalog-count').textContent=language==='en'?`${matches.length} of ${countFor(category)} tools`:`顯示 ${matches.length} / ${countFor(category)} 個工具`;
    document.getElementById('catalog-empty').hidden=matches.length>0;document.getElementById('search-clear').hidden=!search.value;grid.replaceChildren();
    for(const tool of matches){
      const cat=categories.find(c=>c.id===tool.group),card=node('a','catalog-card');card.href=tool.path;card.dataset.tool=tool.id;card.setAttribute('aria-labelledby','tool-title-'+tool.id);
      const art=node('div','catalog-art');art.setAttribute('aria-hidden','true');art.innerHTML=`<svg viewBox="0 0 220 140" focusable="false">${icons[tool.id]}</svg>`;art.append(node('span','catalog-art-label',tool.group.toUpperCase()));
      const body=node('div','catalog-card-body'),title=node('h3','',text(tool,'title',language));title.id='tool-title-'+tool.id;body.append(node('span','catalog-card-category',language==='en'?cat.en:cat.title),title,node('p','',text(tool,'purpose',language)));
      const tags=node('div','catalog-tags');(language==='en'?tool.tagsEn:tool.tags).forEach(tag=>tags.append(node('span','',tag)));body.append(tags);
      const bottom=node('div','catalog-card-bottom');if(tool.notice)bottom.append(node('small','',language==='en'?tool.noticeEn:tool.notice));bottom.append(node('span','',t('open')));body.append(bottom);card.append(art,body);grid.append(card);
    }
  }
  function themeLabel(){const dark=document.documentElement.dataset.ykTheme==='dark';const b=document.querySelector('.yk-theme-toggle');b.setAttribute('aria-label',language==='en'?(dark?'Switch to light theme':'Switch to dark theme'):(dark?'切換至淺色':'切換至深色'));b.title=b.getAttribute('aria-label');}
  function translate(){document.documentElement.lang=language==='en'?'en':'zh-Hant';document.documentElement.dataset.language=language;document.title=t('tools')+'｜YI-CHI KUO';document.querySelectorAll('[data-copy]').forEach(el=>el.textContent=t(el.dataset.copy));search.placeholder=t('searchPlaceholder');filters.setAttribute('aria-label',t('filter'));document.querySelector('.catalog-controls').setAttribute('aria-label',t('find'));document.querySelector('.yk-content-nav').setAttribute('aria-label',t('navigation'));document.getElementById('search-clear').setAttribute('aria-label',t('clear'));const b=document.querySelector('.catalog-language');b.textContent=language==='en'?'中文':'EN';b.setAttribute('aria-label',language==='en'?'切換至繁體中文':'Switch to English');themeLabel();buildCategories();buildFilters();renderResults();}
  document.querySelector('.catalog-language').addEventListener('click',()=>{language=language==='en'?'zh':'en';try{localStorage.setItem('yichi-language',language);}catch{}translate();window.dispatchEvent(new CustomEvent('yk:language',{detail:{language}}));});
  search.addEventListener('input',()=>{if(category==='home')category='all';route();renderResults();});search.addEventListener('keydown',e=>{if(e.key==='Escape'){search.value='';route();renderResults();}});
  document.getElementById('catalog-landing-title').tabIndex=-1;bindNavigation(document.getElementById('catalog-back'),'home');bindNavigation(document.getElementById('catalog-all'),'all');
  document.getElementById('search-clear').addEventListener('click',()=>{search.value='';route();renderResults();search.focus();});
  document.getElementById('catalog-reset').addEventListener('click',()=>{search.value='';category='all';route(true);renderResults();search.focus();});
  window.addEventListener('popstate',()=>{readRoute();renderResults();});window.addEventListener('yk:theme',themeLabel);
  window.addEventListener('storage',event=>{if(event.key==='yichi-language'){language=event.newValue==='en'?'en':'zh';translate();}});
  readRoute();translate();
})();
