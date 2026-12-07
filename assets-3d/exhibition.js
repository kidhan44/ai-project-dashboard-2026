/* Hand-built rounded 3D models. Shared by the exhibition and dashboard. */
'use strict';
const projects=[
{id:'map',title:'AI 課程定位',name:'AI MAP學苑',color:'#9062cf',x:-3.15,z:-2.35,desc:'透過一致的課程構面，將 AI 課程精準定位，協助講師與業務同仁找到適合的學習內容。',steps:['課程構面與分類','AI MAP學苑','課程定位架構'],anchor:'axis-map'},
{id:'tools',title:'AI 工具開發',name:'證照考照通行證',color:'#31ad8a',x:-3.15,z:2.35,desc:'運用 AI 開發實用工具，持續累積個人與團隊使用工具，並完成證照考照通行證的開發與試用。',steps:['內容整理','先做 PA','擴充與整合','講師／業務同仁試用','上架沙盒或 NAP'],anchor:'axis-tool'},
{id:'course',title:'共同規劃 AI 課程',name:'跨區共創・教案開發',color:'#5595df',x:3.15,z:-2.35,desc:'北、中、南小組共同規劃適合業務同仁的 AI 課程，透過議題討論、教案試作與回饋完成課程。',steps:['議題交流與組隊','教案初稿','小組說明與回饋','完成修改並送審','成果展演'],anchor:'axis-course'},
{id:'video',title:'AI 運用短影音',name:'阿銘瘋AI',color:'#eea04e',x:3.15,z:2.35,desc:'將 AI 工作應用製作成容易學習的短影音。年度目標為三支影片完成並上架學習網。',steps:['規劃課程主題','製作短影音','上架學習網'],anchor:'axis-video'}
];
function initModels(){
const T=THREE,white='#f4f5ff',matCache=new Map();
function material(color,rough=.4){const key=color+rough;if(!matCache.has(key))matCache.set(key,new T.MeshStandardMaterial({color,roughness:rough,metalness:.03}));return matCache.get(key)}
function mesh(parent,geo,color,x=0,y=0,z=0){const m=new T.Mesh(geo,material(color));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function rounded(parent,w,h,d,r,color,x=0,y=0,z=0){
 r=Math.min(r,w/2-.001,h/2-.001,d/2-.001);const geo=new T.BoxGeometry(w,h,d,8,8,8),p=geo.attributes.position,n=geo.attributes.normal;
 const v=new T.Vector3(),core=new T.Vector3(),normal=new T.Vector3();
 for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);core.set(T.MathUtils.clamp(v.x,-w/2+r,w/2-r),T.MathUtils.clamp(v.y,-h/2+r,h/2-r),T.MathUtils.clamp(v.z,-d/2+r,d/2-r));normal.subVectors(v,core).normalize();v.copy(core).addScaledVector(normal,r);p.setXYZ(i,v.x,v.y,v.z);n.setXYZ(i,normal.x,normal.y,normal.z)}
 return mesh(parent,geo,color,x,y,z);
}
function extrude(parent,shape,depth,color,bevel=.04,x=0,y=0,z=0){const geo=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:true,bevelSegments:4,steps:1,bevelSize:bevel,bevelThickness:bevel,curveSegments:32});geo.translate(0,0,-depth/2);return mesh(parent,geo,color,x,y,z)}
function polygon(points){const s=new T.Shape();s.moveTo(...points[0]);points.slice(1).forEach(p=>s.lineTo(...p));s.closePath();return s}
function tube(parent,points,r,color){const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));return mesh(parent,new T.TubeGeometry(curve,Math.max(20,points.length*8),r,10,false),color)}
function ball(parent,r,color,x,y,z,sx=1,sy=1,sz=1){const m=mesh(parent,new T.SphereGeometry(r,32,24),color,x,y,z);m.scale.set(sx,sy,sz);return m}
function disc(parent,r,h,color,x=0,y=0,z=0){
 const bevel=Math.min(.07,h*.4),pts=[new T.Vector2(0,-h/2),new T.Vector2(r-bevel,-h/2)];
 for(let i=0;i<=8;i++){const a=-Math.PI/2+i*Math.PI/16;pts.push(new T.Vector2(r-bevel+Math.cos(a)*bevel,-h/2+bevel+Math.sin(a)*bevel))}
 pts.push(new T.Vector2(r,h/2-bevel));
 for(let i=0;i<=8;i++){const a=i*Math.PI/16;pts.push(new T.Vector2(r-bevel+Math.cos(a)*bevel,h/2-bevel+Math.sin(a)*bevel))}
 pts.push(new T.Vector2(0,h/2));return mesh(parent,new T.LatheGeometry(pts,96),color,x,y,z);
}
function ring(parent,r,thick,color,x=0,y=0,z=0){const m=mesh(parent,new T.TorusGeometry(r,thick,16,96),color,x,y,z);m.rotation.x=Math.PI/2;return m}
function gear(parent,r,color,x,y,z){
 const s=new T.Shape(),count=10;
 for(let i=0;i<count*4;i++){const a=i/(count*4)*Math.PI*2,rad=(i%4===1||i%4===2)?r:r*.79;const px=Math.cos(a)*rad,py=Math.sin(a)*rad;i?s.lineTo(px,py):s.moveTo(px,py)}s.closePath();
 const hole=new T.Path();hole.absarc(0,0,r*.36,0,Math.PI*2,true);s.holes.push(hole);return extrude(parent,s,.19,color,.035,x,y,z);
}
function cap(parent,x,y,z,scale=1){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);g.scale.setScalar(scale);
 disc(g,.36,.28,'#4264bc',0,.13,0);const top=rounded(g,1.05,.10,1.05,.045,'#5e79d1',0,.34,0);top.rotation.y=Math.PI/4;
 tube(g,[[0,.41,0],[.38,.42,.1],[.6,.35,.17],[.62,.06,.17]],.025,'#efbd4d');ball(g,.065,'#e8ac28',.62,.04,.17,1,1.9,1);return g;
}
function makeMap(){
 const g=new T.Group(),paper=new T.Group();g.add(paper);paper.rotation.x=-.38;paper.position.set(-.17,.98,.06);
 const folds=[-.08,.25,-.08,.25];for(let i=0;i<3;i++){
 const dx=.85,dz=folds[i+1]-folds[i],m=rounded(paper,Math.hypot(dx,dz)+.04,1.55,.12,.05,i===1?'#c3a6ec':'#ad88dc',(i-1)*.85,0,(folds[i]+folds[i+1])/2);
 m.rotation.y=-Math.atan2(dz,dx);
 const a=rounded(paper,.08,1.47,.04,.018,'#e6d5fa',(i-1)*.85-.26,0,(folds[i]+folds[i+1])/2+.075);a.rotation.y=m.rotation.y;
 }
 tube(paper,[[-1.15,-.35,.17],[-.85,-.15,.25],[-.5,.12,.22],[-.12,-.05,.2],[.25,.18,.22],[.65,.04,.25]],.026,'#8450bf');
 for(const p of [[-.85,-.15,.25],[-.12,-.05,.2],[.65,.04,.25]])ball(paper,.06,'#8450bf',...p);
 const pin=new T.Shape();pin.moveTo(0,-.74);pin.bezierCurveTo(-.12,-.58,-.63,.05,-.63,.43);pin.bezierCurveTo(-.63,1.2,.63,1.2,.63,.43);pin.bezierCurveTo(.63,.05,.12,-.58,0,-.74);
 const hole=new T.Path();hole.absarc(0,.47,.25,0,Math.PI*2,true);pin.holes.push(hole);
 extrude(g,pin,.27,'#8c4ecc',.075,.63,1.88,.26);
 return g;
}
function makeTools(){
 const g=new T.Group();rounded(g,2.15,1.25,.91,.19,'#37b58b',-.18,.7,-.09);rounded(g,2.2,.37,.96,.13,'#51c79c',-.18,1.43,-.09);
 const h=new T.Shape();h.moveTo(-.65,0);h.lineTo(-.65,.46);h.quadraticCurveTo(-.65,.68,-.42,.68);h.lineTo(.42,.68);h.quadraticCurveTo(.65,.68,.65,.46);h.lineTo(.65,0);h.lineTo(.42,0);h.lineTo(.42,.38);h.quadraticCurveTo(.42,.45,.34,.45);h.lineTo(-.34,.45);h.quadraticCurveTo(-.42,.45,-.42,.38);h.lineTo(-.42,0);h.closePath();
 extrude(g,h,.23,'#239b76',.055,-.18,1.59,-.09);
 rounded(g,.35,.38,.12,.055,'#e8f2ef',-.18,1.23,.43);
 // A true open-jaw wrench, raised on the face of the case.
 const w=polygon([[-.09,-.5],[.09,-.5],[.09,.13],[.28,.32],[.25,.57],[.09,.39],[-.09,.39],[-.25,.57],[-.28,.32],[-.09,.13]]);
 const wrench=extrude(g,w,.065,'#e6f6ed',.027,-.56,.64,.421);wrench.rotation.z=-.58;
 gear(g,.66,'#b6e7d4',.94,.69,.72).rotation.z=.18;
 gear(g,.28,'#83d9b4',1.37,.37,.88);return g;
}
function pageSurface(parent,side,color,yOffset=0){
 // Smooth bent page with a curved profile, rather than a flat block.
 const geo=new T.PlaneGeometry(1,1,24,16),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){const u=p.getX(i)+.5,v=p.getY(i);const x=side*(.04+u*1.07),y=.36+Math.sin(u*Math.PI)*.14+u*.1+yOffset,z=v*1.65;p.setXYZ(i,x,y,z)}
 geo.computeVertexNormals();const m=mesh(parent,geo,color);m.material=new T.MeshStandardMaterial({color,roughness:.47,side:T.DoubleSide});m.castShadow=false;m.receiveShadow=false;return m;
}
function makeCourse(){
 const g=new T.Group(),book=new T.Group();g.add(book);book.rotation.x=.43;book.position.set(-.35,.36,.15);
 rounded(book,2.4,.17,1.88,.07,'#5287d5',0,.22,0);
 for(let j=0;j<6;j++){pageSurface(book,-1,j%2?'#d9e2fb':'#f1f3ff',j*.025);pageSurface(book,1,j%2?'#d9e2fb':'#f1f3ff',j*.025)}
 for(const side of [-1,1])for(let j=0;j<4;j++)tube(book,[[side*.27,.53,-.51+j*.27],[side*.58,.67,-.51+j*.27],[side*.9,.64,-.51+j*.27]],.021,'#a9bddf');
 const bookmark=rounded(book,.15,.025,.73,.01,'#5d91da',.76,.67,-.39);
 const screen=new T.Group();screen.position.set(1.06,.6,-.30);screen.rotation.y=-.10;g.add(screen);
 rounded(screen,.67,.12,.54,.055,'#6589c8',0,0,0);rounded(screen,.12,.47,.12,.04,'#7596cb',0,.22,0);
 rounded(screen,.97,1.54,.20,.095,'#4e83cf',0,1.09,0);rounded(screen,.79,1.34,.045,.04,'#d9e8ff',0,1.09,.115);
 cap(screen,0,1.53,.18,.36);
 for(let i=0;i<3;i++){ball(screen,.064,'#44b89f',-.23,1.17-i*.23,.17,1,1,.3);rounded(screen,.31,.04,.035,.012,'#8fadd6',.08,1.17-i*.23,.16)}
 return g;
}
function makeVideo(){
 const g=new T.Group();const monitor=new T.Group();g.add(monitor);monitor.position.set(-.29,1.13,-.12);monitor.rotation.x=-.05;
 rounded(monitor,2.35,1.64,.31,.17,'#ed9c4b');rounded(monitor,2.08,1.38,.085,.12,'#ffd19a',0,0,.18);rounded(monitor,1.94,1.23,.055,.10,'#f0a04f',0,0,.235);
 const play=polygon([[-.24,-.31],[-.24,.31],[.3,0]]);extrude(monitor,play,.12,'#fff5df',.06,0,.08,.32);
 rounded(monitor,1.52,.055,.045,.02,'#ffe4b9',0,-.44,.29);ball(monitor,.105,'#fff2d7',-.39,-.44,.32,1,1,.42);
 rounded(g,.93,.13,.57,.055,'#efa963',-.29,.18,-.12);rounded(g,.19,.42,.18,.06,'#e5a370',-.29,.37,-.12);
 const slate=new T.Group();g.add(slate);slate.position.set(1,.1,.66);slate.rotation.y=-.17;
 rounded(slate,1.03,.76,.58,.085,'#4e5a72',0,.42,0);
 const top=new T.Group();slate.add(top);top.position.set(-.49,.88,0);top.rotation.z=.19;
 rounded(top,1.08,.20,.61,.045,'#dce4ee',.49,0,0);
 for(let i=0;i<4;i++){const stripe=rounded(top,.135,.19,.025,.01,'#48536b',.12+i*.25,0,.315);stripe.rotation.z=-.39}
 return g;
}
function tree(parent,x,z,h){
 const g=new T.Group();g.position.set(x,.02,z);parent.add(g);
 const points=[new T.Vector2(0,0),new T.Vector2(.2,0),new T.Vector2(.32,.12),new T.Vector2(.37,.35),new T.Vector2(.29,.7),new T.Vector2(.16,1.02),new T.Vector2(.03,1.15),new T.Vector2(0,1.16)];
 const m=mesh(g,new T.LatheGeometry(points,32),'#a2c681');m.scale.set(h,h,h);return g;
}
return {material,mesh,rounded,disc,ring,cap,tree,builders:{map:makeMap,tools:makeTools,course:makeCourse,video:makeVideo}};
}
function setupLight(scene,shadows=true){
 const T=THREE;scene.add(new T.HemisphereLight('#ffffff','#c1c5df',1.8));
 const key=new T.DirectionalLight('#fff9f1',2.5);key.position.set(-4,14,7);key.castShadow=shadows;
 key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-10,right:10,top:10,bottom:-10,near:.1,far:35});key.shadow.bias=-.0003;key.shadow.normalBias=.035;key.shadow.radius=6;key.shadow.blurSamples=12;scene.add(key);
 const fill=new T.DirectionalLight('#d7e8ff',1.1);fill.position.set(7,5,-5);scene.add(fill);
}
function createRenderer(){
 const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
 r.setPixelRatio(Math.min(devicePixelRatio,2));r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;r.shadowMap.enabled=true;r.shadowMap.type=THREE.VSMShadowMap;return r;
}
function buildThumbnails(models){
 const r=createRenderer();r.setSize(480,360,false);const scene=new THREE.Scene();setupLight(scene,false);
 const cam=new THREE.OrthographicCamera(-2.18,2.18,1.635,-1.635,.1,50);cam.position.set(3.1,3.15,7.4);cam.lookAt(0,1.38,0);
 const urls={};for(const p of projects){const obj=models.builders[p.id]();scene.add(obj);r.render(scene,cam);urls[p.id]=r.domElement.toDataURL('image/png');scene.remove(obj)}r.dispose();return urls;
}
function initExhibition(M,thumbs){
 const T=THREE,viewport=document.getElementById('viewport'),scene=new T.Scene(),renderer=createRenderer();viewport.prepend(renderer.domElement);setupLight(scene);
 const camera=new T.OrthographicCamera(-10,10,8,-8,.1,100),world=new T.Group();scene.add(world);
 const ground=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.13}));ground.rotation.x=-Math.PI/2;ground.position.y=-.49;ground.receiveShadow=true;scene.add(ground);
 M.disc(world,6.65,.38,'#e0e2ee',0,-.27,0);M.disc(world,6.59,.15,'#f5f5fc',0,-.03,0);
 const hub=M.disc(world,1.14,.22,'#8cd3cd',0,.19,0);M.disc(world,1.16,.15,'#fafaff',0,.36,0);M.cap(world,0,.47,-.27,.73);
 const textCanvas=document.createElement('canvas');textCanvas.width=512;textCanvas.height=128;
 const ctx=textCanvas.getContext('2d');ctx.font='bold 62px "Microsoft JhengHei",sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#25466a';ctx.fillText('AI 專案',256,64);
 const tex=new T.CanvasTexture(textCanvas);tex.colorSpace=T.SRGBColorSpace;
 const hubLabel=new T.Mesh(new T.PlaneGeometry(1.65,.42),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));hubLabel.rotation.x=-Math.PI/2;hubLabel.position.set(0,.45,.57);world.add(hubLabel);
 const rings=new Map(),labels=[],pickables=[],groups=new Map();
 for(const p of projects){
  const path=M.rounded(world,Math.hypot(p.x,p.z)-.9,.09,.22,.04,'#e3e9f4',p.x/2,.1,p.z/2);path.rotation.y=-Math.atan2(p.z,p.x);
  const g=new T.Group();g.position.set(p.x,.08,p.z);world.add(g);
  M.disc(g,1.69,.18,p.color,0,.16,0);M.disc(g,1.72,.19,'#ececf8',0,.34,0);M.disc(g,1.65,.1,'#ffffff',0,.48,0);
  const r=M.ring(g,1.73,.035,p.color,0,.27,0);rings.set(p.id,r);
  const model=M.builders[p.id]();model.position.y=.54;model.rotation.y=p.id==='tools'?.12:-.12;g.add(model);groups.set(p.id,g);
  g.traverse(n=>{if(n.isMesh){n.userData.project=p.id;pickables.push(n)}});
  const label=document.createElement('button');label.className='world-label';label.dataset.select=p.id;label.style.setProperty('--tone',p.color);label.textContent=p.title;viewport.appendChild(label);labels.push({el:label,position:new T.Vector3(p.x,3.95,p.z)});
 }
 [[-5,-2.4,.9],[-4.5,-3.8,.7],[4.8,-2.9,.85],[4.9,2.4,.75],[-4.9,2.4,.8],[-4.8,1.7,.6],[4.5,3.7,.5]].forEach(([x,z,h])=>M.tree(world,x,z,h));
 const focus=new T.Vector3(0,.75,0),orbit={yaw:0,pitch:43,zoom:1};let selected='tools',frame=0,drag=null;
 const raycaster=new T.Raycaster();const ndc=new T.Vector2();
 function resize(){const w=viewport.clientWidth,h=viewport.clientHeight;renderer.setSize(w,h);const aspect=w/h,half=Math.max(5.6,7.7/aspect);camera.left=-half*aspect;camera.right=half*aspect;camera.top=half;camera.bottom=-half;camera.updateProjectionMatrix();requestRender()}
 function render(){frame=0;const a=T.MathUtils.degToRad(orbit.yaw),p=T.MathUtils.degToRad(orbit.pitch);
  camera.position.set(Math.sin(a)*18*Math.cos(p),focus.y+18*Math.sin(p),Math.cos(a)*18*Math.cos(p));camera.lookAt(focus);camera.zoom=orbit.zoom;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  renderer.render(scene,camera);
  for(const l of labels){const v=l.position.clone().project(camera);l.el.style.left=(v.x*.5+.5)*viewport.clientWidth+'px';l.el.style.top=(-v.y*.5+.5)*viewport.clientHeight+'px';l.el.style.zIndex=String(Math.round(100-v.z*20));l.el.hidden=Math.abs(v.x)>1.1||Math.abs(v.y)>1.1}
  document.getElementById('zoom').value=Math.round(orbit.zoom*100);document.getElementById('zoomValue').textContent=Math.round(orbit.zoom*100)+'%';
 }
 function requestRender(){if(!frame)frame=requestAnimationFrame(render)}
 function zoomBy(v){orbit.zoom=Math.min(1.5,Math.max(.65,orbit.zoom+v));requestRender()}
 function reset(){Object.assign(orbit,{yaw:0,pitch:43,zoom:1});requestRender()}
 function select(id){const p=projects.find(x=>x.id===id);if(!p)return;selected=id;const panel=document.getElementById('panel');panel.style.setProperty('--accent',p.color);
  document.getElementById('panelIndex').textContent='WORKSTREAM '+String(projects.indexOf(p)+1).padStart(2,'0');
  document.getElementById('panelIcon').innerHTML='<img alt="" src="'+thumbs[id]+'">';
  document.getElementById('panelTitle').textContent=p.title;document.getElementById('panelName').textContent=p.name;document.getElementById('description').textContent=p.desc;
  const list=document.getElementById('milestones');list.replaceChildren();p.steps.forEach((s,i)=>{const li=document.createElement('li'),n=document.createElement('b');n.textContent=i+1;li.append(n,document.createTextNode(s));list.appendChild(li)});
  document.getElementById('detailLink').href='AI專案進度儀表版_3D儀表板.html#'+p.anchor;document.querySelectorAll('[data-select]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.select===id?'true':'false'));
  rings.forEach((r,key)=>{r.material=r.material.clone();r.material.emissive.set(key===id?p.color:'#000000');r.material.emissiveIntensity=key===id?1.1:0;r.scale.setScalar(key===id?1.035:1)});
  document.getElementById('announcement').textContent='已選擇'+p.title;requestRender();
 }
 document.addEventListener('click',e=>{const b=e.target.closest('[data-select]');if(b)select(b.dataset.select)});
 viewport.addEventListener('pointerdown',e=>{if(e.target.closest('button')||!e.isPrimary||e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,startX:e.clientX,startY:e.clientY,distance:0};viewport.setPointerCapture(e.pointerId);viewport.classList.add('dragging')});
 viewport.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.distance+=Math.abs(dx)+Math.abs(dy);orbit.yaw-=dx*.32;orbit.pitch=Math.min(72,Math.max(24,orbit.pitch+dy*.2));drag.x=e.clientX;drag.y=e.clientY;requestRender()});
 function stop(e){if(!drag)return;if(e.type==='pointerup'&&drag.distance<6){const rect=viewport.getBoundingClientRect();ndc.set((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1);raycaster.setFromCamera(ndc,camera);const hits=raycaster.intersectObjects(pickables,false);if(hits.length)select(hits[0].object.userData.project)}drag=null;viewport.classList.remove('dragging')}
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>viewport.addEventListener(type,stop));
 viewport.addEventListener('wheel',e=>{e.preventDefault();zoomBy(e.deltaY<0?.05:-.05)},{passive:false});
 viewport.addEventListener('keydown',e=>{if(e.target.closest('button'))return;const fn={ArrowLeft:()=>orbit.yaw-=15,ArrowRight:()=>orbit.yaw+=15,ArrowUp:()=>orbit.pitch=Math.min(72,orbit.pitch+5),ArrowDown:()=>orbit.pitch=Math.max(24,orbit.pitch-5),Home:reset,'+':()=>zoomBy(.1),'=':()=>zoomBy(.1),'-':()=>zoomBy(-.1)}[e.key];if(fn){e.preventDefault();fn();requestRender()}});
 document.getElementById('left').onclick=()=>{orbit.yaw-=20;requestRender()};document.getElementById('right').onclick=()=>{orbit.yaw+=20;requestRender()};document.getElementById('minus').onclick=()=>zoomBy(-.1);document.getElementById('plus').onclick=()=>zoomBy(.1);document.getElementById('reset').onclick=reset;
 document.getElementById('zoom').oninput=e=>{orbit.zoom=Number(e.target.value)/100;requestRender()};
 new ResizeObserver(resize).observe(viewport);resize();select(selected);render();
 window.exhibition={orbit,select,reset,render,scene,camera,renderer};
}
function initDashboard(thumbs){
 document.querySelectorAll('[data-project-image]').forEach(img=>img.src=thumbs[img.dataset.projectImage]);
 const read=()=>{try{return JSON.parse(localStorage.getItem('ai-project-dashboard-v1')||'null')}catch{return null}};
 const s=read();if(!s){document.getElementById('dataNote').textContent='此頁尚未讀取到本機紀錄。可由各卡片開啟正式儀表板，查看及更新實際進度。';return}
 document.getElementById('dataNote').textContent='已讀取此瀏覽器的儀表板紀錄'+(s.updatedAt?' · 最後更新 '+s.updatedAt:'');
 const percentages={map:s.mapStatus==='complete'?100:s.mapStatus==='draft'?50:0,tools:Math.round((s.passportStages||[]).filter(Boolean).length/5*100),course:Math.round((s.courseStages||[]).filter(Boolean).length/5*100),video:Math.round(Math.min(3,(s.videos||[]).filter(v=>v.published).length)/3*100)};
 for(const p of projects){const value=Math.min(100,percentages[p.id]);document.getElementById(p.id+'Progress').textContent=value+'%';document.getElementById(p.id+'Bar').style.width=value+'%'}
 const list=Array.isArray(s.tools)?s.tools:[];document.getElementById('personalTotal').textContent=list.filter(t=>t.usage!=='team').length;document.getElementById('teamTotal').textContent=list.filter(t=>t.usage==='team').length;
 const counts=new Map();for(const t of list){const name=String(t.lecturer||'未填姓名').trim();if(!counts.has(name))counts.set(name,{name,personal:0,team:0});counts.get(name)[t.usage==='team'?'team':'personal']++}
 const sorted=[...counts.values()].sort((a,b)=>b.team+b.personal-a.team-a.personal);const max=Math.max(1,...sorted.map(a=>a.team+a.personal));const chart=document.getElementById('developerChart');chart.replaceChildren();
 for(const a of sorted){const row=document.createElement('div');row.className='dev-row';const label=document.createElement('span');label.textContent=a.name;label.title=a.name;const track=document.createElement('div');track.className='dev-track';for(const type of ['personal','team']){const bar=document.createElement('i');bar.className=type;bar.style.width=a[type]/max*100+'%';track.append(bar)}const value=document.createElement('b');value.textContent=a.personal+a.team;row.append(label,track,value);chart.append(row)}
 if(!sorted.length)chart.textContent='新增工具後，將依開發者顯示統計。';
}
try{
 if(typeof THREE==='undefined')throw Error('3D 程式庫未載入');
 const models=initModels(),thumbs=buildThumbnails(models);
 if(document.body.dataset.view==='dashboard')initDashboard(thumbs);else initExhibition(models,thumbs);
 document.body.classList.add('ready');
}catch(e){console.error(e);const status=document.getElementById('renderStatus');if(status){status.hidden=false;status.textContent='3D 畫面無法啟動，請確認使用支援 WebGL 的瀏覽器，並保留同資料夾內的 assets-3d 檔案。'}document.body.classList.add('render-failed')}

