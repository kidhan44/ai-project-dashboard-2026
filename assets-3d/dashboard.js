(() => {
'use strict';
const frame = document.getElementById('managementFrame');
const routes = {
 'axis-map':['AI 課程定位','AI MAP學苑 · 課程構面與定位架構','map','#9062cf'],
 'axis-tool':['AI 工具開發','證照考照通行證 · 開發進度與成員回饋','tools','#31ad8a'],
 'axis-course':['共同規劃 AI 課程','五階段共創 · 2026 年 10 月至 2027 年 1 月','course','#5595df'],
 'axis-video':['AI 運用短影音_阿銘瘋AI','課程主題 · 上架月份 · 影片成果','video','#eea04e'],
 tools:['工作上 AI 工具開發','個人使用與團隊使用 · 開發紀錄管理','tools','#31ad8a'],
 statistics:['工具開發統計','依使用分類與開發者掌握工具成果','tools','#31ad8a'],
 feedback:['成員建議回饋','證照考照通行證 · 試用意見與改善建議','tools','#31ad8a'],
 performance:['年度績效呈現','專案成員貢獻 · 年度回顧與 PNG 下載','course','#5595df'],
 team:['專案驅動團隊','北、中、南跨區協作 · 成員分工','course','#5595df'],
 roadmap:['年度推進藍圖','執行節點 · 近期行動焦點','map','#9062cf']
};
let ready=false;
const targetOrigin=location.protocol==='file:'?'*':location.origin;
function send(route){frame.contentWindow.postMessage({type:'ai3d:route',route},targetOrigin)}
function route(){
 const key=decodeURIComponent(location.hash.slice(1)),meta=routes[key],detail=!!meta;
 document.body.classList.toggle('detail-mode',detail);
 document.getElementById('homeView').hidden=detail;
 document.getElementById('detailHeading').hidden=!detail;
 document.getElementById('workspace').hidden=!detail;
 document.querySelectorAll('.sidebar a').forEach(a=>{const active=a.hash==='#'+key||(!detail&&a.hash==='#dashboard');a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 if(meta){
  document.getElementById('pageTitle').textContent=meta[0];document.getElementById('pageSubtitle').textContent=meta[1];
  document.getElementById('pageIcon').src='assets-3d/'+meta[2]+'.png';
  document.getElementById('detailHeading').style.setProperty('--tone',meta[3]);
  frame.title=meta[0]+'管理介面';document.title=meta[0]+'｜3D 專案儀表板';
  if(ready)send(key);
 }else{document.title='教育訓練部｜3D 專案儀表板';if(ready)send('dashboard')}
 if(innerWidth<=820)document.querySelector('.sidebar a.active')?.scrollIntoView({block:'nearest',inline:'center'});
 window.scrollTo(0,0);
}
function update(s){
 document.getElementById('dataNote').textContent=s.updatedAt?'與管理頁共用資料 · 最後更新 '+s.updatedAt:'與管理頁共用資料 · 尚未手動更新';
 const values={map:s.mapStatus==='complete'?100:s.mapStatus==='draft'?50:0,tools:(s.passportStages||[]).filter(Boolean).length*20,course:(s.courseStages||[]).filter(Boolean).length*20,video:Math.round(Math.min(3,(s.videos||[]).slice(0,3).filter(v=>v.published).length)/3*100)};
 Object.entries(values).forEach(([id,value])=>{document.getElementById(id+'Progress').textContent=value+'%';document.getElementById(id+'Bar').style.width=value+'%'});
 const publishedCount=Math.min(3,(s.videos||[]).slice(0,3).filter(v=>v.published).length);
 const counted=(s.videos||[]).filter(v=>v.views!==''&&v.views!=null&&Number.isFinite(Number(v.views)));
 const totalViews=counted.reduce((n,v)=>n+Number(v.views),0);
 const lastDate=counted.map(v=>String(v.viewsDate||'')).filter(Boolean).sort().pop()||'';
 const viewsText=counted.length?'累計觀看 '+totalViews.toLocaleString('zh-TW')+' 次'+(lastDate?' · 統計至 '+lastDate.replaceAll('-','/'):''):'累計觀看：尚未填寫';
 const viewsEl=document.getElementById('videoViews');if(viewsEl)viewsEl.textContent=viewsText;
 const overall=Math.round((values.map/100+values.tools/100+values.course/100+publishedCount)/6*100);
 const ring=document.getElementById('overallProgressRing');
 ring.style.setProperty('--overall',overall);
 ring.setAttribute('aria-valuenow',String(overall));
 ring.setAttribute('aria-valuetext','年度總進度 '+overall+'%');
 document.getElementById('overallProgressValue').textContent=overall+'%';
 document.getElementById('overallProgressBadge').textContent=overall===100?'年度目標已完成':overall===0?'準備啟動':'持續推進中';
 const counts=new Map(),list=s.tools||[];
 document.getElementById('personalTotal').textContent=list.filter(t=>t.usage!=='team').length;
 document.getElementById('teamTotal').textContent=list.filter(t=>t.usage==='team').length;
 list.forEach(t=>{const name=String(t.lecturer||'未填姓名').trim();if(!counts.has(name))counts.set(name,{name,personal:0,team:0});counts.get(name)[t.usage==='team'?'team':'personal']++});
 const sorted=[...counts.values()].sort((a,b)=>b.team+b.personal-a.team-a.personal),max=Math.max(1,...sorted.map(a=>a.team+a.personal)),chart=document.getElementById('developerChart');chart.replaceChildren();
 sorted.forEach(a=>{const row=document.createElement('div');row.className='dev-row';const label=document.createElement('span');label.textContent=a.name;label.title=a.name;const track=document.createElement('div');track.className='dev-track';['personal','team'].forEach(type=>{const bar=document.createElement('i');bar.className=type;bar.style.width=a[type]/max*100+'%';track.append(bar)});const value=document.createElement('b');value.textContent=a.personal+a.team;row.title=a.name+'：個人 '+a.personal+' 項、團隊 '+a.team+' 項';row.append(label,track,value);chart.append(row)});
 if(!sorted.length)chart.textContent='新增工具後，將依開發者顯示統計。';
}
window.addEventListener('message',e=>{
 if(e.source!==frame.contentWindow||!(e.origin===location.origin||(location.protocol==='file:'&&e.origin==='null'))||!e.data)return;
 if(e.data.type==='ai3d:ready'){ready=true;document.getElementById('workspaceStatus').hidden=true;update(e.data.state);route();document.body.classList.add('ready')}
 if(e.data.type==='ai3d:state')update(e.data.state);
 if(e.data.type==='ai3d:navigate'&&routes[e.data.route])location.hash=e.data.route;
});
window.addEventListener('hashchange',route);
document.querySelectorAll('[data-project-image]').forEach(img=>img.src='assets-3d/'+img.dataset.projectImage+'.png');
route();
frame.src='AI專案進度儀表版.html'+(location.protocol==='file:'?'':'?v='+Date.now());
setTimeout(()=>{if(!ready){document.getElementById('workspaceStatus').textContent='管理介面尚未載入，請確認原始儀表板與 assets-3d 資料夾皆位於同一目錄。';document.getElementById('dataNote').textContent='資料尚未連線，請重新整理頁面。'}},10000);
})();
