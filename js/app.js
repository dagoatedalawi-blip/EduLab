import * as THREE from 'three';

const departments = {
 chemistry:{name:'Chemistry',code:'DEPARTMENT 01 / 06',color:0x66e3d2,desc:'Matter, molecules and the transformations that connect them. Step up to the bench and investigate what the world is made of.',stations:[['Molecular foundry','Assemble atoms into molecular structures','molecule'],['Reaction chamber','Explore how temperature changes reaction rates','reaction'],['Element archive','Inspect the building blocks of matter','elements'],['Glassware bench','Learn the tools used in a chemistry lab','glassware']]},
 physics:{name:'Physics',code:'DEPARTMENT 02 / 06',color:0x79b9ff,desc:'The rules behind motion, energy, electricity and light. Build systems, change their conditions and see how nature responds.',stations:[['Circuit workbench','Connect components and complete a circuit','circuit'],['Motion track','Explore speed, distance and acceleration','motion'],['Magnetics station','Investigate magnetic fields','magnet'],['Wave tank','Change frequency and amplitude','waves']]},
 biology:{name:'Biology',code:'DEPARTMENT 03 / 06',color:0x9ce2a5,desc:'Explore living systems from the microscopic to the whole organism. Inspect structures and discover how their parts work together.',stations:[['Cell observatory','Inspect a cell and its organelles','cell'],['Anatomy table','Explore the major systems of the human body','anatomy'],['Genetics desk','Discover how traits are inherited','genetics'],['Ecosystem dome','Balance a small ecosystem','ecosystem']]},
 astronomy:{name:'Astronomy',code:'DEPARTMENT 04 / 06',color:0xc3a0ff,desc:'Travel through the scale of the cosmos. Explore orbital motion, planetary worlds and the extreme objects that shape space.',stations:[['Orbital simulator','Adjust orbital speed and observe the result','orbit'],['Planetarium','Explore the planets of our solar system','planets'],['Stellar nursery','Discover how stars form and evolve','stars'],['Deep-space scanner','Investigate galaxies and black holes','space']]},
 engineering:{name:'Engineering',code:'DEPARTMENT 05 / 06',color:0xffc47f,desc:'Design, test and improve. Explore structures, mechanisms and the engineering decisions that turn ideas into working systems.',stations:[['Structure stress rig','Test how a bridge responds to a load','bridge'],['Mechanics table','Explore gears and mechanical advantage','gears'],['Design studio','Prototype an object from simple shapes','design'],['Materials lab','Compare material properties','materials']]},
 mathematics:{name:'Mathematics',code:'DEPARTMENT 06 / 06',color:0xe5a6d2,desc:'A space for patterns, relationships and mathematical models. Change a rule and watch its geometry take shape.',stations:[['Function plotter','Explore how equations shape graphs','graph'],['Geometry table','Transform shapes and investigate area','geometry'],['Probability lab','Run a visual probability experiment','probability'],['Number observatory','Explore patterns in numbers','numbers']]}
};

const $=s=>document.querySelector(s);
const ui={hub:$('#hubPanel'),dept:$('#departmentPanel'),title:$('#deptTitle'),desc:$('#deptDescription'),code:$('#deptCode'),list:$('#stationList'),loc:$('#locationName'),hud:$('#hudText'),modal:$('#modalBackdrop'),content:$('#simContent'),simTitle:$('#simTitle'),simCat:$('#simCategory'),toast:$('#toast')};
let currentDept=null, motion=true, scene,camera,renderer,controlsGroup,raycaster,mouse,stations3D=[],clock,particles,animFrame;
const sceneColors={hub:0x0b1e2a};
const roomObjects=[];
const stationPositions=[[-4.1,0,-1.8],[-1.35,0,-4.1],[1.5,0,-4.1],[4.1,0,-1.8]];

function makeLabel(text,color){
 const c=document.createElement('canvas');c.width=512;c.height=128;
 const x=c.getContext('2d');x.fillStyle='rgba(5,17,25,.8)';x.fillRect(0,0,512,128);
 x.strokeStyle='#'+color.toString(16).padStart(6,'0');x.lineWidth=3;x.strokeRect(2,2,508,124);
 x.fillStyle='#e8f4f1';x.font='500 29px monospace';x.fillText(text.toUpperCase(),24,76);
 const tex=new THREE.CanvasTexture(c);
 const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide});
 return new THREE.Mesh(new THREE.PlaneGeometry(2.5,.62),m);
}

function init3D(){
 const canvas=$('#world');scene=new THREE.Scene();
 scene.background=new THREE.Color(0x07131d);scene.fog=new THREE.FogExp2(0x07131d,.035);
 camera=new THREE.PerspectiveCamera(52,innerWidth/innerHeight,.1,100);
 camera.position.set(0,5.8,11.5);
 renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
 renderer.setSize(innerWidth,innerHeight);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
 controlsGroup=new THREE.Group();scene.add(controlsGroup);
 raycaster=new THREE.Raycaster();mouse=new THREE.Vector2();clock=new THREE.Clock();
 scene.add(new THREE.HemisphereLight(0x9dcbd1,0x15202b,2));
 const key=new THREE.DirectionalLight(0x9adbd5,3);
 key.position.set(5,9,5);key.castShadow=true;scene.add(key);
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(40,40),new THREE.MeshStandardMaterial({color:0x0b202b,roughness:.75,metalness:.25}));
 floor.rotation.x=-Math.PI/2;floor.position.y=-.04;floor.receiveShadow=true;controlsGroup.add(floor);
 const grid=new THREE.GridHelper(40,40,0x28505a,0x183541);
 grid.position.y=.005;controlsGroup.add(grid);
 const mat=(color,metalness=.35,roughness=.5)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const wallMat=mat(0x102b37,.45,.65), trim=mat(0x39717a,.65,.35);
 for(let i=0;i<4;i++){
  let wall=new THREE.Mesh(new THREE.BoxGeometry(40,8,.35),wallMat);
  wall.position.set(0,4,-20);controlsGroup.add(wall);
  wall=new THREE.Mesh(new THREE.BoxGeometry(.35,8,40),wallMat);
  wall.position.set(-20,4,0);controlsGroup.add(wall);
 }
 for(let x=-12;x<=12;x+=4){
  const p=new THREE.Mesh(new THREE.BoxGeometry(.06,7,.08),trim);
  p.position.set(x,3.5,-19.78);controlsGroup.add(p);
 }
 for(let i=0;i<3;i++){
  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.4+i*1.25,.035,8,100),new THREE.MeshBasicMaterial({color:0x4c9f9d,transparent:true,opacity:.55}));
  ring.rotation.x=Math.PI/2;ring.position.set(0,7.2-i*.12,-1);controlsGroup.add(ring);
 }
 const core=new THREE.Mesh(new THREE.CylinderGeometry(.65,.85,3.5,32,1,true),new THREE.MeshBasicMaterial({color:0x69e6d7,wireframe:true,transparent:true,opacity:.25}));
 core.position.set(0,1.8,-.5);controlsGroup.add(core);
 const orb=new THREE.Mesh(new THREE.IcosahedronGeometry(.68,2),new THREE.MeshStandardMaterial({color:0x6ce5d5,emissive:0x1d8c85,emissiveIntensity:1.7,metalness:.5,roughness:.2,wireframe:true}));
 orb.position.set(0,2,-.5);controlsGroup.add(orb);roomObjects.push(orb);
 const count=550,positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){
  positions[i*3]=(Math.random()-.5)*34;
  positions[i*3+1]=Math.random()*8;
  positions[i*3+2]=(Math.random()-.5)*34;
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
 particles=new THREE.Points(geo,new THREE.PointsMaterial({color:0x6acdc4,size:.035,transparent:true,opacity:.55}));
 controlsGroup.add(particles);
 buildDepartmentObjects('hub');
 let dragging=false,lastX=0,lastY=0;
 canvas.addEventListener('pointerdown',e=>{
  dragging=true;lastX=e.clientX;lastY=e.clientY;
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  if(!dragging)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  lastX=e.clientX;lastY=e.clientY;
  camera.position.applyAxisAngle(new THREE.Vector3(0,1,0),-dx*.004);
  camera.position.y=THREE.MathUtils.clamp(camera.position.y+dy*.018,2.5,11);
 });
 canvas.addEventListener('pointerup',()=>dragging=false);
 canvas.addEventListener('pointercancel',()=>dragging=false);
 canvas.addEventListener('wheel',e=>{
  camera.position.multiplyScalar(e.deltaY>0?1.07:.93);
  camera.position.clampLength(6,19);e.preventDefault();
 },{passive:false});
 canvas.addEventListener('click',e=>{
  if(dragging)return;
  const r=canvas.getBoundingClientRect();
  mouse.x=((e.clientX-r.left)/r.width)*2-1;
  mouse.y=-((e.clientY-r.top)/r.height)*2+1;
  raycaster.setFromCamera(mouse,camera);
  const hits=raycaster.intersectObjects(stations3D,true);
  if(hits.length){
   const id=hits[0].object.userData.stationId;
   if(id)openStation(id);
  }
 });
 addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
 });
 animate();
}function clearDept(){
 for(const o of roomObjects){controlsGroup.remove(o);o.geometry?.dispose()}
 roomObjects.length=0;stations3D=[];
}
function buildDepartmentObjects(dept){
 clearDept();
 const data=departments[dept];const c=data?.color||0x6ce5d5;
 const metal=new THREE.MeshStandardMaterial({color:0x183744,metalness:.72,roughness:.3});
 const accent=new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.55,metalness:.4,roughness:.25});
 const list=data?.stations||[['Chemistry','Explore the labs','molecule'],['Physics','Build a circuit','circuit'],['Biology','Inspect a cell','cell'],['Astronomy','Explore orbit','orbit'],['Engineering','Test structures','bridge'],['Mathematics','Plot functions','graph']];
 list.slice(0,4).forEach((s,i)=>{
  const [x,,z]=stationPositions[i];const group=new THREE.Group();group.position.set(x,0,z);
  const top=new THREE.Mesh(new THREE.BoxGeometry(2.2,.18,1.15),metal);
  top.position.y=1.15;top.castShadow=true;top.receiveShadow=true;group.add(top);
  for(const dx of [-.9,.9])for(const dz of [-.4,.4]){
   const leg=new THREE.Mesh(new THREE.BoxGeometry(.12,1.1,.12),metal);
   leg.position.set(dx,.55,dz);group.add(leg);
  }
  const glow=new THREE.Mesh(new THREE.BoxGeometry(1.8,.025,.8),new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.55}));
  glow.position.y=1.26;group.add(glow);
  let device;
  if(i===0){device=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,.65,24),accent);device.position.set(-.45,1.62,0)}
  else if(i===1){device=new THREE.Mesh(new THREE.TorusKnotGeometry(.3,.08,80,12),accent);device.position.set(0,1.65,0)}
  else if(i===2){device=new THREE.Mesh(new THREE.IcosahedronGeometry(.38,1),accent);device.position.set(.25,1.65,0)}
  else{device=new THREE.Mesh(new THREE.TorusGeometry(.36,.09,12,48),accent);device.position.set(.2,1.62,0)}
  group.add(device);
  const label=makeLabel(s[0],c);label.position.set(0,2.45,.1);group.add(label);
  group.traverse(o=>{if(o.isMesh){o.userData.stationId=s[2];o.userData.isStation=true}});
  controlsGroup.add(group);roomObjects.push(group);stations3D.push(group);
 });
 const sign=makeLabel(dept==='hub'?'ATLAS / SCIENCE FACILITY':data.name+' / ACTIVE WORKSPACE',c);
 sign.position.set(0,5.5,-8);sign.scale.set(3.8,.95,1);controlsGroup.add(sign);roomObjects.push(sign);
 for(let i=0;i<5;i++){
  const cabinet=new THREE.Mesh(new THREE.BoxGeometry(1.1,2.8,.55),metal);
  cabinet.position.set(-8+i*4,1.4,-7.5);controlsGroup.add(cabinet);roomObjects.push(cabinet);
  const strip=new THREE.Mesh(new THREE.BoxGeometry(.05,2.2,.04),accent);
  strip.position.set(-7.48+i*4,1.4,-7.19);controlsGroup.add(strip);roomObjects.push(strip);
 }
}
function animate(){
 animFrame=requestAnimationFrame(animate);const t=clock.getElapsedTime();
 if(motion){
  roomObjects.forEach(o=>{
   if(o.geometry?.type==='IcosahedronGeometry'||o.geometry?.type==='TorusKnotGeometry')o.rotation.y=t*.35
  });
  if(particles)particles.rotation.y=t*.008;
 }
 renderer.render(scene,camera);
}
function enterDepartment(key){
 currentDept=key;const d=departments[key];
 ui.hub.classList.add('hidden');ui.dept.classList.remove('hidden');
 ui.loc.textContent=d.name.toUpperCase()+' / LAB';
 ui.hud.textContent=d.name.toUpperCase()+' / WORKSTATIONS';
 ui.code.textContent=d.code;
 ui.title.innerHTML=d.name+'<br><em>laboratory.</em>';
 ui.desc.textContent=d.desc;
 $('#roomStatus').textContent='ALL WORKSTATIONS ONLINE';
 ui.list.innerHTML='';
 d.stations.forEach((s,i)=>{
  const b=document.createElement('button');b.className='station-card';
  b.innerHTML=`<span class="station-num">0${i+1}</span><span><b>${s[0]}</b><small>${s[1]}</small></span><span class="station-arrow">↗</span>`;
  b.addEventListener('click',()=>openStation(s[2]));
  ui.list.appendChild(b);
 });
 buildDepartmentObjects(key);
 document.querySelectorAll('.rail-item').forEach(b=>b.classList.toggle('active',b.dataset.dept===key));
}
function goHome(){
 currentDept=null;ui.dept.classList.add('hidden');ui.hub.classList.remove('hidden');
 ui.loc.textContent='CENTRAL ATRIUM';ui.hud.textContent='ATRIUM / OVERVIEW';
 buildDepartmentObjects('hub');
 document.querySelectorAll('.rail-item').forEach(b=>b.classList.toggle('active',b.dataset.view==='hub'));
}
function toast(msg){
 ui.toast.textContent=msg;ui.toast.classList.add('show');
 setTimeout(()=>ui.toast.classList.remove('show'),1900);
}
function openStation(id){
 const map={
 molecule:['CHEMISTRY / MOLECULAR FOUNDRY',simMolecule],
 reaction:['CHEMISTRY / REACTION CHAMBER',simReaction],
 elements:['CHEMISTRY / ELEMENT ARCHIVE',simElements],
 glassware:['CHEMISTRY / GLASSWARE BENCH',simGlassware],
 circuit:['PHYSICS / CIRCUIT WORKBENCH',simCircuit],
 motion:['PHYSICS / MOTION TRACK',simMotion],
 magnet:['PHYSICS / MAGNETICS STATION',simMagnet],
 waves:['PHYSICS / WAVE TANK',simWaves],
 cell:['BIOLOGY / CELL OBSERVATORY',simCell],
 anatomy:['BIOLOGY / ANATOMY TABLE',simAnatomy],
 genetics:['BIOLOGY / GENETICS DESK',simGenetics],
 ecosystem:['BIOLOGY / ECOSYSTEM DOME',simEcosystem],
 orbit:['ASTRONOMY / ORBITAL SIMULATOR',simOrbit],
 planets:['ASTRONOMY / PLANETARIUM',simPlanets],
 stars:['ASTRONOMY / STELLAR NURSERY',simStars],
 space:['ASTRONOMY / DEEP-SPACE SCANNER',simSpace],
 bridge:['ENGINEERING / STRUCTURE STRESS RIG',simBridge],
 gears:['ENGINEERING / MECHANICS TABLE',simGears],
 design:['ENGINEERING / DESIGN STUDIO',simDesign],
 materials:['ENGINEERING / MATERIALS LAB',simMaterials],
 graph:['MATHEMATICS / FUNCTION PLOTTER',simGraph],
 geometry:['MATHEMATICS / GEOMETRY TABLE',simGeometry],
 probability:['MATHEMATICS / PROBABILITY LAB',simProbability],
 numbers:['MATHEMATICS / NUMBER OBSERVATORY',simNumbers]
 };
 const item=map[id]||map.molecule;
 ui.simCat.textContent=item[0];
 ui.simTitle.textContent=item[0].split('/').pop().trim();
 ui.content.innerHTML='';item[1](ui.content);
 ui.modal.classList.remove('hidden');
}
function closeModal(){ui.modal.classList.add('hidden')}
function shell(el,visual,controls,note='Change a control to see the model respond.'){
 el.innerHTML=`<div class="sim-grid"><div class="sim-visual">${visual}</div><div class="sim-controls">${controls}<p class="sim-note">${note}</p></div></div>`;
}
function range(label,min,max,val,unit,id){
 return `<label class="control-label">${label}<div class="control-row"><span>${label}</span><output id="${id}out">${val}${unit}</output></div><input id="${id}" type="range" min="${min}" max="${max}" value="${val}"></label>`;
}
function simMolecule(el){
 shell(el,`<div style="text-align:center"><div class="atom"><i class="nucleus"></i><i class="electron"></i></div><div class="metric" id="atomCount">H₂O<small>MOLECULAR MODEL</small></div></div>`,
 `<div class="control-label">BUILD A MOLECULE</div><div class="chip-row"><button class="chip active" data-mol="H₂O">WATER</button><button class="chip" data-mol="CO₂">CARBON DIOXIDE</button><button class="chip" data-mol="CH₄">METHANE</button><button class="chip" data-mol="NH₃">AMMONIA</button></div><div class="metric" id="atomInfo">3 atoms<small>2 hydrogen · 1 oxygen</small></div><p class="sim-note">A molecular formula tells you which atoms are present and how many of each. This simplified orbital illustration is a learning model, not a scale-accurate electron map.</p>`);
 el.querySelectorAll('[data-mol]').forEach(b=>b.onclick=()=>{
  el.querySelectorAll('[data-mol]').forEach(x=>x.classList.remove('active'));
  b.classList.add('active');const v=b.dataset.mol;
  $('#atomCount').textContent=v;
  $('#atomInfo').innerHTML=({'H₂O':'3 atoms<small>2 hydrogen · 1 oxygen</small>','CO₂':'3 atoms<small>1 carbon · 2 oxygen</small>','CH₄':'5 atoms<small>1 carbon · 4 hydrogen</small>','NH₃':'4 atoms<small>1 nitrogen · 3 hydrogen</small>'})[v];
 });
}
function simReaction(el){
 shell(el,`<div style="text-align:center"><div class="metric" id="reactionRate">50%</div><div style="font:10px var(--mono);color:#9bb0b4">RELATIVE REACTION RATE</div><div style="height:8px;background:#1b3944;margin:20px auto;width:80%;border-radius:8px;overflow:hidden"><div id="rateBar" style="height:100%;width:50%;background:#7ce8db;transition:.2s"></div></div><div class="chip-row" style="justify-content:center"><span class="chip">REACTANTS</span><span>→</span><span class="chip">PRODUCTS</span></div></div>`,
 range('TEMPERATURE',0,100,50,'°C','temp'),
 `Higher temperature generally increases particle kinetic energy and can increase reaction rate. The displayed rate is a simplified illustrative model.`);
 el.querySelector('#temp').oninput=e=>{
  let v=+e.target.value;el.querySelector('#tempout').textContent=v+'°C';
  let r=Math.round(10+v*1.3);
  el.querySelector('#reactionRate').textContent=r+'%';
  el.querySelector('#rateBar').style.width=Math.min(100,r)+'%';
 };
}
function simElements(el){
 shell(el,`<div style="text-align:center"><div class="atom"><i class="nucleus"></i><i class="electron"></i></div><div class="metric" id="elementSymbol">O<small>OXYGEN · 8</small></div></div>`,
 `<div class="control-label">SELECT AN ELEMENT</div><div class="chip-row">${[['H','Hydrogen','1'],['C','Carbon','6'],['N','Nitrogen','7'],['O','Oxygen','8'],['Na','Sodium','11'],['Fe','Iron','26'],['Au','Gold','79']].map(x=>`<button class="chip" data-el="${x.join('|')}">${x[0]}</button>`).join('')}</div><p class="sim-note">The atomic number is the number of protons in an atom's nucleus. A neutral atom has the same number of electrons.</p>`);
 el.querySelectorAll('[data-el]').forEach(b=>b.onclick=()=>{
  const [s,n,a]=b.dataset.el.split('|');
  el.querySelector('#elementSymbol').innerHTML=s+`<small>${n.toUpperCase()} · ${a}</small>`;
 });
}function simGlassware(el){
 shell(el,`<div style="display:flex;align-items:end;gap:18px;height:150px"><div style="width:45px;height:110px;border:2px solid #8bd9d2;border-top:0;border-radius:0 0 12px 12px;position:relative"><i style="position:absolute;bottom:0;left:0;right:0;height:45%;background:#64b9cf88"></i></div><div style="width:65px;height:90px;border:2px solid #8bd9d2;border-top:0;border-radius:0 0 25px 25px;position:relative"><i style="position:absolute;bottom:0;left:0;right:0;height:65%;background:#d7b46b88"></i></div><div style="width:35px;height:125px;border:2px solid #8bd9d2;border-top:0;border-radius:0 0 9px 9px"></div></div>`,
 `<div class="metric">LAB KIT<small>COMMON GLASSWARE</small></div><div class="chip-row"><button class="chip" data-tool="Beaker">BEAKER</button><button class="chip" data-tool="Flask">FLASK</button><button class="chip" data-tool="Cylinder">CYLINDER</button></div><p id="toolInfo" class="sim-note">Select a piece of equipment to learn what it is used for.</p>`,
 `A virtual equipment guide. Always follow real laboratory safety rules in a supervised lab.`);
 const info={Beaker:'A beaker holds, mixes and heats liquids. Its markings give approximate volume measurements.',Flask:'A conical flask can be swirled to mix liquids while reducing splashes.',Cylinder:'A graduated cylinder measures liquid volume more accurately than a beaker.'};
 el.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>el.querySelector('#toolInfo').textContent=info[b.dataset.tool]);
}
function simCircuit(el){
 shell(el,`<div style="text-align:center"><div class="circuit"><span>＋</span><i class="wire"></i><div class="bulb" id="bulb">●</div><i class="wire"></i><span>−</span></div><div class="metric" id="circuitState" style="margin-top:30px">OPEN</div></div>`,
 `<div class="control-label">BUILD YOUR CIRCUIT</div><div class="chip-row"><button class="chip active" id="switchBtn">SWITCH: OPEN</button><button class="chip active" id="wireBtn">WIRE: CONNECTED</button></div><div class="metric" id="circuitPower">0 W<small>ILLUSTRATIVE POWER</small></div><p class="sim-note">A closed conducting path allows current to flow. This conceptual model does not represent a particular real circuit or voltage.</p>`);
 let sw=false,wire=true;
 const update=()=>{
  const on=sw&&wire;el.querySelector('#bulb').classList.toggle('on',on);
  el.querySelector('#circuitState').textContent=on?'CLOSED · CURRENT FLOWING':'OPEN';
  el.querySelector('#circuitPower').innerHTML=(on?'6.0 W':'0 W')+'<small>ILLUSTRATIVE POWER</small>';
  el.querySelector('#switchBtn').textContent='SWITCH: '+(sw?'CLOSED':'OPEN');
  el.querySelector('#wireBtn').textContent='WIRE: '+(wire?'CONNECTED':'BROKEN');
 };
 el.querySelector('#switchBtn').onclick=()=>{sw=!sw;update()};
 el.querySelector('#wireBtn').onclick=()=>{wire=!wire;update()};
}
function simMotion(el){
 shell(el,`<div style="text-align:center"><div class="metric" id="motionDistance">20 m</div><div style="width:85%;height:5px;background:#29444f;margin:25px auto;position:relative"><i id="motionDot" style="position:absolute;width:15px;height:15px;border-radius:50%;background:#7ce8db;top:-5px;left:0;box-shadow:0 0 15px #7ce8db"></i></div><div class="metric" id="motionSpeed">5 m/s</div><small style="font:9px var(--mono);color:#9bb0b4">SPEED</small></div>`,
 range('TIME',1,10,4,'s','time'),
 `Distance = speed × time. This simple constant-speed model assumes no acceleration.`);
 el.querySelector('#time').oninput=e=>{
  let t=+e.target.value;el.querySelector('#timeout').textContent=t+'s';
  el.querySelector('#motionDistance').textContent=5*t+' m';
  el.querySelector('#motionDot').style.left=(t*9)+'%';
 };
}
function simMagnet(el){
 shell(el,`<div style="font-size:60px;color:#7ce8db;text-shadow:0 0 20px #7ce8db">N ━━━━━ S</div><div class="metric" id="magnetField">MEDIUM<small>FIELD STRENGTH</small></div>`,
 range('MAGNET DISTANCE',1,10,5,' cm','distance'),
 `Magnetic field strength generally becomes weaker as you move farther from a magnet. The scale here is qualitative.`);
 el.querySelector('#distance').oninput=e=>{
  let d=+e.target.value;el.querySelector('#distanceout').textContent=d+' cm';
  el.querySelector('#magnetField').innerHTML=(d<4?'STRONG':d<8?'MEDIUM':'WEAK')+'<small>FIELD STRENGTH</small>';
 };
}
function simWaves(el){
 shell(el,`<div class="graph-wrap"><svg viewBox="0 0 300 180" preserveAspectRatio="none"><path id="wavePath" d="" fill="none" stroke="#7ce8db" stroke-width="3"/></svg></div>`,
 range('AMPLITUDE',1,8,4,' units','amp')+range('FREQUENCY',1,8,3,' Hz','freq'),
 `Amplitude describes wave height; frequency describes how many cycles pass per second.`);
 const draw=()=>{
  let a=+el.querySelector('#amp').value*8,f=+el.querySelector('#freq').value;
  el.querySelector('#ampout').textContent=el.querySelector('#amp').value+' units';
  el.querySelector('#freqout').textContent=f+' Hz';
  let d='';
  for(let x=0;x<=300;x+=3)d+=`${x===0?'M':'L'}${x} ${90-Math.sin(x/300*f*Math.PI*2)*a} `;
  el.querySelector('#wavePath').setAttribute('d',d);
 };
 el.querySelectorAll('input').forEach(x=>x.oninput=draw);draw();
}
function simCell(el){
 shell(el,`<div style="text-align:center"><div class="cell-art"><i class="organelle" data-org="Nucleus"></i><i class="organelle" data-org="Mitochondrion"></i><i class="organelle" data-org="Vacuole"></i></div><p class="sim-note">Select an organelle in the cell model.</p></div>`,
 `<div class="metric" id="orgName">CELL STRUCTURE<small>ORGANELLE GUIDE</small></div><p id="orgDesc" class="sim-note">The cell is the basic structural and functional unit of life.</p><div class="chip-row"><button class="chip" data-org="Nucleus">NUCLEUS</button><button class="chip" data-org="Mitochondrion">MITOCHONDRION</button><button class="chip" data-org="Vacuole">VACUOLE</button></div>`,
 `This simplified illustration is not to scale. Cell structures vary between cell types.`);
 const desc={Nucleus:'Contains most of the cell’s genetic material and helps control cell activities.',Mitochondrion:'Carries out many of the reactions involved in aerobic respiration and ATP production.',Vacuole:'A storage compartment. Plant cells often have a large central vacuole.'};
 el.querySelectorAll('[data-org]').forEach(b=>b.onclick=()=>{
  let n=b.dataset.org;el.querySelector('#orgName').innerHTML=n.toUpperCase()+'<small>ORGANELLE GUIDE</small>';
  el.querySelector('#orgDesc').textContent=desc[n];
 });
}
function simAnatomy(el){
 shell(el,`<div style="font-size:100px;color:#9ce2a5">♙</div><div class="metric" id="bodySystem">HUMAN BODY<small>INTERACTIVE OVERVIEW</small></div>`,
 `<div class="chip-row">${['Circulatory','Respiratory','Digestive','Nervous'].map(x=>`<button class="chip" data-system="${x}">${x.toUpperCase()}</button>`).join('')}</div><p id="systemInfo" class="sim-note">Choose a body system to see its main role.</p>`,
 `An introductory overview of body systems, not a medical diagnostic tool.`);
 const d={Circulatory:'The heart and blood vessels move blood, carrying oxygen, nutrients and waste products.',Respiratory:'The lungs and airways exchange oxygen and carbon dioxide with the environment.',Digestive:'The digestive system breaks food into molecules that can be absorbed and used by the body.',Nervous:'The brain, spinal cord and nerves coordinate sensing, processing and responses.'};
 el.querySelectorAll('[data-system]').forEach(b=>b.onclick=()=>{
  el.querySelector('#bodySystem').innerHTML=b.dataset.system.toUpperCase()+'<small>BODY SYSTEM</small>';
  el.querySelector('#systemInfo').textContent=d[b.dataset.system];
 });
}
function simGenetics(el){
 shell(el,`<div style="font-size:58px;color:#9ce2a5;letter-spacing:8px;transform:rotate(90deg)">〰〰〰</div><div class="metric">DNA<small>INFORMATION MOLECULE</small></div>`,
 `<div class="control-label">SIMPLE TRAIT MODEL</div><div class="chip-row"><button class="chip" data-trait="A">ALLELE A</button><button class="chip" data-trait="a">ALLELE a</button></div><div id="genotype" class="metric">Aa<small>GENOTYPE</small></div><p id="traitInfo" class="sim-note">Choose two alleles to create a genotype.</p>`,
 `This is a simplified Mendelian inheritance model. Real traits are often influenced by many genes and the environment.`);
 let alleles=[];
 el.querySelectorAll('[data-trait]').forEach(b=>b.onclick=()=>{
  alleles.push(b.dataset.trait);
  if(alleles.length===2){
   el.querySelector('#genotype').innerHTML=alleles.join('')+'<small>GENOTYPE</small>';
   el.querySelector('#traitInfo').textContent=alleles[0]===alleles[1]?'Two matching alleles.':'Two different alleles.';
   alleles=[];
  }
 });
}
function simEcosystem(el){
 shell(el,`<div style="font-size:55px">☀️ 🌿 🐇 🦊</div><div class="metric" id="ecoBalance">BALANCED<small>ECOSYSTEM STATUS</small></div>`,
 range('PLANT POPULATION',0,100,60,'%','plants')+range('HERBIVORES',0,100,45,'%','herb'),
 `A simplified ecosystem model. Changing one population can affect the others.`);
 const update=()=>{
  let p=+el.querySelector('#plants').value,h=+el.querySelector('#herb').value;
  el.querySelector('#plantsout').textContent=p+'%';
  el.querySelector('#herbout').textContent=h+'%';
  el.querySelector('#ecoBalance').innerHTML=(h>p?'HERBIVORES HIGH':p>h+35?'PLANTS HIGH':'BALANCED')+'<small>ECOSYSTEM STATUS</small>';
 };
 el.querySelectorAll('input').forEach(x=>x.oninput=update);update();
}function simOrbit(el){
 shell(el,`<div class="planet-system"><div class="sun"></div><div class="planet" id="orbitPlanet"></div></div>`,
 range('ORBITAL SPEED',1,10,4,'×','orbitSpeed')+`<div class="metric" id="orbitReadout">4×<small>SIMULATION SPEED</small></div>`,
 `This is a conceptual orbit animation. It does not calculate a real planet's orbit or gravitational dynamics.`);
 let angle=0;const p=el.querySelector('#orbitPlanet');
 let timer=setInterval(()=>{
  if(!document.body.contains(p)){clearInterval(timer);return}
  angle+=+el.querySelector('#orbitSpeed').value*.4;
  p.style.transform=`rotate(${angle}deg)`;
 },30);
 el.querySelector('#orbitSpeed').oninput=e=>{
  el.querySelector('#orbitSpeedout').textContent=e.target.value+'×';
  el.querySelector('#orbitReadout').innerHTML=e.target.value+'×<small>SIMULATION SPEED</small>';
 };
}
function simPlanets(el){
 shell(el,`<div style="font-size:54px">☀️ 🪐 🌍 🌕</div><div class="metric" id="planetName">EARTH<small>TERRESTRIAL PLANET</small></div>`,
 `<div class="chip-row">${[['Mercury','Smallest planet'],['Venus','Dense atmosphere'],['Earth','Known life'],['Mars','Red planet'],['Jupiter','Gas giant'],['Saturn','Ring system']].map(x=>`<button class="chip" data-planet="${x.join('|')}">${x[0].toUpperCase()}</button>`).join('')}</div><p id="planetFact" class="sim-note">Earth is the third planet from the Sun.</p>`,
 `A quick planetarium index. The displayed facts are introductory summaries.`);
 const facts={Mercury:'Smallest planet and closest to the Sun.',Venus:'A rocky planet with a very dense atmosphere.',Earth:'The third planet from the Sun and the only world currently known to support life.',Mars:'A cold desert world with a reddish surface.',Jupiter:'The largest planet in the solar system.',Saturn:'A gas giant famous for its extensive ring system.'};
 el.querySelectorAll('[data-planet]').forEach(b=>b.onclick=()=>{
  let n=b.dataset.planet.split('|')[0];
  el.querySelector('#planetName').innerHTML=n.toUpperCase()+'<small>PLANET SELECTED</small>';
  el.querySelector('#planetFact').textContent=facts[n];
 });
}
function simStars(el){
 shell(el,`<div style="font-size:65px;color:#ffcf83;text-shadow:0 0 30px #ffcf83">✦</div><div class="metric" id="starStage">NEBULA<small>STELLAR EVOLUTION</small></div>`,
 `<div class="chip-row">${['Nebula','Protostar','Main sequence','Red giant','White dwarf'].map(x=>`<button class="chip" data-stage="${x}">${x.toUpperCase()}</button>`).join('')}</div><p id="starDesc" class="sim-note">Stars form inside clouds of gas and dust called nebulae.</p>`,
 `A simplified pathway for a star similar in mass to the Sun. More massive stars follow a different evolution.`);
 const d={Nebula:'A cloud of gas and dust where stars can begin to form.',Protostar:'Gravity pulls material together and the forming star heats up.','Main sequence':'Hydrogen fusion in the core provides energy for a long stable phase.','Red giant':'After core hydrogen is depleted, a Sun-like star expands into a red giant.','White dwarf':'The remaining hot, dense core becomes a white dwarf.'};
 el.querySelectorAll('[data-stage]').forEach(b=>b.onclick=()=>{
  let n=b.dataset.stage;
  el.querySelector('#starStage').innerHTML=n.toUpperCase()+'<small>STELLAR EVOLUTION</small>';
  el.querySelector('#starDesc').textContent=d[n];
 });
}
function simSpace(el){
 shell(el,`<div style="font-size:62px;color:#c3a0ff">✧　·　✦</div><div class="metric">DEEP SPACE<small>SCANNER ONLINE</small></div>`,
 `<div class="chip-row"><button class="chip" data-space="Galaxy">GALAXY</button><button class="chip" data-space="Nebula">NEBULA</button><button class="chip" data-space="Black hole">BLACK HOLE</button></div><p id="spaceInfo" class="sim-note">Choose a target to inspect.</p>`,
 `These are conceptual descriptions, not a scale model of the universe.`);
 const d={Galaxy:'A galaxy is a gravitationally bound system of stars, gas, dust and dark matter.',Nebula:'A nebula is an interstellar cloud of gas and dust. Some are regions where stars form.','Black hole':'A black hole is a region where gravity is so strong that nothing, not even light, can escape from within its event horizon.'};
 el.querySelectorAll('[data-space]').forEach(b=>b.onclick=()=>el.querySelector('#spaceInfo').textContent=d[b.dataset.space]);
}
function simBridge(el){
 shell(el,`<div class="bridge"><span></span><span></span><span></span><span></span><span></span></div><div class="metric" id="bridgeState">STABLE<small>STRUCTURE STATUS</small></div>`,
 range('APPLIED LOAD',0,100,30,'%','load'),
 `A simplified demonstration of load capacity. It does not model real structural engineering or certify a design.`);
 el.querySelector('#load').oninput=e=>{
  let v=+e.target.value;el.querySelector('#loadout').textContent=v+'%';
  el.querySelector('#bridgeState').innerHTML=(v>80?'HIGH LOAD':v>55?'STRESSED':'STABLE')+'<small>STRUCTURE STATUS</small>';
 };
}
function simGears(el){
 shell(el,`<div style="font-size:60px;color:#ffc47f;animation:spin 8s linear infinite">⚙</div><div class="metric">GEAR TRAIN<small>MECHANICAL SYSTEM</small></div>`,
 `<div class="control-label">DRIVER GEAR TEETH</div><div class="chip-row"><button class="chip" data-gear="10">10 TEETH</button><button class="chip" data-gear="20">20 TEETH</button><button class="chip" data-gear="40">40 TEETH</button></div><div id="gearRatio" class="metric">2:1<small>ILLUSTRATIVE GEAR RATIO</small></div><p class="sim-note">When two gears mesh, a larger driven gear rotates more slowly but with greater torque (ignoring losses).</p>`,
 `Select a driver gear size. The driven gear is fixed at 20 teeth.`);
 el.querySelectorAll('[data-gear]').forEach(b=>b.onclick=()=>{
  let n=+b.dataset.gear;
  el.querySelector('#gearRatio').innerHTML=(20/n).toFixed(2)+':1<small>DRIVEN / DRIVER TEETH</small>';
 });
}
function simDesign(el){
 shell(el,`<div id="designShape" style="width:90px;height:90px;border:2px solid #ffc47f;background:#ffc47f33;transition:.3s"></div><div class="metric">PROTOTYPE<small>LIVE PREVIEW</small></div>`,
 `<div class="chip-row"><button class="chip" data-shape="square">SQUARE</button><button class="chip" data-shape="circle">CIRCLE</button><button class="chip" data-shape="diamond">DIAMOND</button></div><div class="control-label">SIZE</div><input id="shapeSize" type="range" min="40" max="150" value="90"><p class="sim-note">A tiny concept-design canvas. Change the form and dimensions to explore iteration.</p>`,
 `Engineering design is iterative: create, test, learn and refine.`);
 el.querySelectorAll('[data-shape]').forEach(b=>b.onclick=()=>{
  let s=el.querySelector('#designShape');
  s.style.borderRadius=b.dataset.shape==='circle'?'50%':'0';
  s.style.transform=b.dataset.shape==='diamond'?'rotate(45deg)':'none';
 });
 el.querySelector('#shapeSize').oninput=e=>{
  let s=el.querySelector('#designShape');
  s.style.width=e.target.value+'px';s.style.height=e.target.value+'px';
 };
}
function simMaterials(el){
 shell(el,`<div class="metric" id="materialName">STEEL<small>MATERIAL SAMPLE</small></div><div style="font-size:50px;color:#ffc47f">▰</div>`,
 `<div class="chip-row"><button class="chip" data-mat="Steel">STEEL</button><button class="chip" data-mat="Wood">WOOD</button><button class="chip" data-mat="Rubber">RUBBER</button><button class="chip" data-mat="Glass">GLASS</button></div><p id="materialInfo" class="sim-note">Steel is strong and stiff, and is widely used in structures.</p>`,
 `Material properties depend on the exact grade, composition and conditions.`);
 const d={Steel:'Strong and stiff; commonly used in buildings, tools and machines.',Wood:'A natural material with direction-dependent strength and stiffness.',Rubber:'An elastomer that can undergo large reversible deformation.',Glass:'Hard and often transparent, but relatively brittle.'};
 el.querySelectorAll('[data-mat]').forEach(b=>b.onclick=()=>{
  let n=b.dataset.mat;
  el.querySelector('#materialName').innerHTML=n.toUpperCase()+'<small>MATERIAL SAMPLE</small>';
  el.querySelector('#materialInfo').textContent=d[n];
 });
}
function simGraph(el){
 shell(el,`<div class="graph-wrap"><svg viewBox="0 0 300 180" preserveAspectRatio="none"><path id="functionPath" d="" fill="none" stroke="#e5a6d2" stroke-width="3"/></svg></div>`,
 range('SLOPE (m)',-5,5,2,'','slope')+range('INTERCEPT (b)',-5,5,0,'','intercept'),
 `The graph represents y = mx + b. Change m (slope) and b (vertical intercept) to see how the line changes.`);
 const draw=()=>{
  let m=+el.querySelector('#slope').value,b=+el.querySelector('#intercept').value;
  el.querySelector('#slopeout').textContent=m;
  el.querySelector('#interceptout').textContent=b;
  let y1=90-(m*(-5)+b)*10,y2=90-(m*5+b)*10;
  el.querySelector('#functionPath').setAttribute('d',`M0 ${y1} L300 ${y2}`);
 };
 el.querySelectorAll('input').forEach(x=>x.oninput=draw);draw();
}function simGeometry(el){
 shell(el,`<div id="geoShape" style="width:120px;height:120px;background:#e5a6d255;border:2px solid #e5a6d2"></div><div class="metric" id="geoArea">AREA: 14400<small>SQUARE UNITS</small></div>`,
 `<div class="chip-row"><button class="chip" data-geo="square">SQUARE</button><button class="chip" data-geo="circle">CIRCLE</button></div>${range('SIDE / RADIUS',1,20,12,' units','geoSize')}`,
 `For a square, area = side². For a circle, area = πr².`);
 let shape='square';
 const update=()=>{
  let n=+el.querySelector('#geoSize').value;
  el.querySelector('#geoSizeout').textContent=n+' units';
  let a=shape==='square'?n*n:Math.PI*n*n;
  el.querySelector('#geoArea').innerHTML='AREA: '+a.toFixed(1)+'<small>SQUARE UNITS</small>';
  let s=el.querySelector('#geoShape');
  s.style.width=(n*8)+'px';s.style.height=(n*8)+'px';
  s.style.borderRadius=shape==='circle'?'50%':'0';
 };
 el.querySelectorAll('[data-geo]').forEach(b=>b.onclick=()=>{shape=b.dataset.geo;update()});
 el.querySelector('#geoSize').oninput=update;
}
function simProbability(el){
 shell(el,`<div style="font-size:65px" id="coin">◉</div><div class="metric" id="coinResult">READY<small>COIN FLIP SIMULATOR</small></div>`,
 `<button class="primary-btn" id="flipBtn">FLIP COIN ↗</button><div class="metric" id="headsTails">0 / 0<small>HEADS / TOTAL FLIPS</small></div><p class="sim-note">A fair coin has a 50% theoretical chance of landing heads. Short runs can differ from that probability.</p>`,
 `This uses random outcomes for an illustrative experiment.`);
 let h=0,t=0;
 el.querySelector('#flipBtn').onclick=()=>{
  let head=Math.random()<.5;
  if(head)h++;else t++;
  el.querySelector('#coin').textContent=head?'◉':'◎';
  el.querySelector('#coinResult').innerHTML=(head?'HEADS':'TAILS')+'<small>LAST RESULT</small>';
  el.querySelector('#headsTails').innerHTML=`${h} / ${h+t}<small>HEADS / TOTAL FLIPS</small>`;
 };
}
function simNumbers(el){
 shell(el,`<div class="metric" id="sequence">1, 2, 3, 4, 5, 6</div><div class="metric">PATTERN<small>NUMBER SEQUENCE</small></div>`,
 `<div class="chip-row"><button class="chip" data-seq="add">ADD 3</button><button class="chip" data-seq="double">DOUBLE</button><button class="chip" data-seq="square">SQUARE</button></div><p id="sequenceRule" class="sim-note">Choose a rule to generate a sequence.</p>`,
 `Look for the rule that connects each term to the next.`);
 el.querySelectorAll('[data-seq]').forEach(b=>b.onclick=()=>{
  let a=[1,2,3,4,5,6],r=b.dataset.seq;
  let out=a.map(x=>r==='add'?x+3:r==='double'?x*2:x*x);
  el.querySelector('#sequence').textContent=out.join(', ');
  el.querySelector('#sequenceRule').textContent=r==='add'?'Add 3 to each term.':r==='double'?'Multiply each term by 2.':'Square each term.';
 });
}

$('#exploreBtn').onclick=()=>{enterDepartment('chemistry');toast('WELCOME TO THE CHEMISTRY LAB')};
$('#backToHub').onclick=goHome;
$('#homeBtn').onclick=goHome;
document.querySelectorAll('[data-dept]').forEach(b=>b.onclick=()=>enterDepartment(b.dataset.dept));
document.querySelector('[data-view="hub"]').onclick=goHome;
$('#closeModal').onclick=closeModal;
ui.modal.addEventListener('click',e=>{if(e.target===ui.modal)closeModal()});
$('#helpBtn').onclick=()=>$('#helpBackdrop').classList.remove('hidden');
$('#closeHelp').onclick=()=>$('#helpBackdrop').classList.add('hidden');
$('#gotIt').onclick=()=>$('#helpBackdrop').classList.add('hidden');
$('#motionBtn').onclick=()=>{
 motion=!motion;
 $('#motionBtn').style.opacity=motion?'1':'.5';
 toast(motion?'AMBIENT MOTION ON':'AMBIENT MOTION PAUSED');
};
init3D();
setTimeout(()=>$('#loadingScreen').classList.add('done'),1500);
