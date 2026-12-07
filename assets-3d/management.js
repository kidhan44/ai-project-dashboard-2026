(() => {
'use strict';
// Keep the original file URL and its storage; apply the theme only inside the 3D shell.
if(window.parent===window)return;
const parentOrigin=location.protocol==='file:'?'*':location.origin;
const send=type=>parent.postMessage({type,state},parentOrigin);
const link=document.createElement('link');link.rel='stylesheet';link.href='assets-3d/management.css';document.head.append(link);
document.body.classList.add('skin-3d');
const $id=id=>document.getElementById(id);
const sections=[...document.querySelectorAll('main.shell > section')];
const timeline=$id('courseTimelineTitle').closest('section');
const team=document.querySelector('.team-panel').closest('section');
const roadmap=document.querySelector('.bottom-grid').closest('section');
const toolPanel=$id('toolList').closest('article');
const videoPanel=$id('videoList').closest('article');
const feedbackPanel=$id('passportFeedbackList').closest('article');
const cards=[...document.querySelectorAll('.project-card')];
const detailPanels=[toolPanel,videoPanel,feedbackPanel];
const icons={'axis-map':'map','axis-tool':'tools','axis-course':'course','axis-video':'video'};
Object.entries(icons).forEach(([id,name])=>{const box=$id(id).querySelector('.icon-box');box.replaceChildren();const img=new Image();img.src='assets-3d/'+name+'.png';img.alt='';box.append(img)});
const dialogIcons={mapDialog:'map',passportDialog:'tools',courseDialog:'course',toolDialog:'tools',videoDialog:'video',contributionDialog:'course',passportFeedbackDialog:'tools'};
Object.entries(dialogIcons).forEach(([id,name])=>{const img=new Image();img.src='assets-3d/'+name+'.png';img.className='modal-3d-icon';img.alt='';$id(id).querySelector('.modal-head').prepend(img)});
function route(key){
 document.querySelectorAll('dialog[open]').forEach(d=>d.close());
 document.body.dataset.route=key;
 sections.forEach(s=>s.classList.remove('view-visible'));
 cards.forEach(s=>s.classList.remove('view-visible'));
 detailPanels.forEach(s=>s.classList.remove('view-visible'));
 const show=(...nodes)=>nodes.forEach(n=>n.classList.add('view-visible'));
 if(icons[key])show($id('goals'),$id(key));
 if(key==='axis-tool'||key==='feedback')show($id('details'),feedbackPanel);
 if(key==='axis-course')show(timeline);
 if(key==='axis-video')show($id('details'),videoPanel);
 if(key==='tools'||key==='statistics')show($id('details'),toolPanel);
 if(key==='performance')show($id('performance'));
 if(key==='team')show(team);
 if(key==='roadmap')show(roadmap);
 window.scrollTo({top:0,behavior:'instant'});
}
window.addEventListener('message',e=>{
 if(e.source!==parent||!(e.origin===location.origin||(location.protocol==='file:'&&e.origin==='null'))||e.data?.type!=='ai3d:route')return;
 route(e.data.route);
});
window.addEventListener('dashboard:render',()=>send('ai3d:state'));
window.addEventListener('storage',e=>{if(e.key===STORAGE_KEY){loadState();render()}});
window.addEventListener('focus',()=>{if(!document.querySelector('dialog[open]')){loadState();render()}});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#axis-"]');if(!a)return;
 e.preventDefault();parent.postMessage({type:'ai3d:navigate',route:a.hash.slice(1)},parentOrigin);
});
route('dashboard');send('ai3d:ready');
})();
