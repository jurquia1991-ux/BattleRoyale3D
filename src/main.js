import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const root=document.querySelector('#game');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91c9df);
scene.fog=new THREE.Fog(0x91c9df,42,115);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,180);
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.35));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=false;root.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9f3ff,0x61734d,2.2));
const sun=new THREE.DirectionalLight(0xfff0d5,2.2);sun.position.set(-20,35,15);scene.add(sun);
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:1});
const ground=new THREE.Mesh(new THREE.PlaneGeometry(150,150),mat(0x83ad63));ground.rotation.x=-Math.PI/2;ground.position.y=-.12;scene.add(ground);
// Prado estilizado y luminoso: pequeños mechones de hojas planas cruzadas, no pinchos.
const tuftGeometry=new THREE.BufferGeometry();
const verts=[];
for(let j=0;j<3;j++){
  const a=j*Math.PI/3,dx=Math.cos(a)*.045,dz=Math.sin(a)*.045;
  const wx=-Math.sin(a)*.035,wz=Math.cos(a)*.035;
  verts.push(-wx,0,-wz, wx,0,wz, dx,.27,dz);
}
tuftGeometry.setAttribute('position',new THREE.Float32BufferAttribute(verts,3));
tuftGeometry.computeVertexNormals();
const grassMaterial=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1,side:THREE.DoubleSide});
const grass=new THREE.InstancedMesh(tuftGeometry,grassMaterial,6200);
grass.frustumCulled=false;
const dummy=new THREE.Object3D();
const bladeColors=[0x75ad50,0x83b95a,0x91c465,0x6fa349,0xa0c96c,0x80b653].map(c=>new THREE.Color(c));
let grassSeed=1937;const grassRand=()=>{grassSeed=(grassSeed*1664525+1013904223)>>>0;return grassSeed/4294967296};
for(let i=0;i<6200;i++){
  const x=(grassRand()-.5)*100,z=(grassRand()-.5)*100;
  if(Math.hypot(x,z)<4.5){dummy.position.set(x,-20,z);dummy.scale.setScalar(.001);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);continue}
  dummy.position.set(x,-.105,z);
  dummy.rotation.set(0,grassRand()*Math.PI*2,0);
  const s=.75+grassRand()*.75,h=.65+grassRand()*.7;
  dummy.scale.set(s,h,s);dummy.updateMatrix();grass.setMatrixAt(i,dummy.matrix);
  grass.setColorAt(i,bladeColors[Math.floor(grassRand()*bladeColors.length)]);
}
grass.instanceMatrix.needsUpdate=true;
if(grass.instanceColor)grass.instanceColor.needsUpdate=true;
grass.computeBoundingSphere();
scene.add(grass);
const obstacles=[];
function box(x,y,z,sx,sy,sz,color){const m=new THREE.Mesh(new THREE.BoxGeometry(sx,sy,sz),mat(color));m.position.set(x,y,z);scene.add(m);obstacles.push({x,z,r:Math.max(sx,sz)*.55});return m}
for(let i=0;i<22;i++){const a=i*2.399,r=13+(i%6)*5,x=Math.cos(a)*r,z=Math.sin(a)*r;const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.35,2.2,6),mat(0x765035));trunk.position.set(x,1.1,z);scene.add(trunk);const crown=new THREE.Mesh(new THREE.ConeGeometry(1.45,3.3,7),mat(i%2?0x26734b:0x328457));crown.position.set(x,3.4,z);scene.add(crown);obstacles.push({x,z,r:1.2})}
for(let i=0;i<10;i++){const x=(Math.random()-.5)*62,z=(Math.random()-.5)*62;if(Math.hypot(x,z)>9)box(x,.8,z,2.5,1.6,2.5,i%2?0xb58b58:0x87939b)}
// Landmark buildings
box(-12,1.5,-17,9,3,7,0xd4b98a);box(-12,3.5,-17,9,.35,7,0x9b5540);
box(18,1.4,13,8,2.8,8,0xc8d0d0);box(18,3.1,13,8,.35,8,0x426d8b);
const ring=new THREE.Mesh(new THREE.TorusGeometry(45,.18,8,100),new THREE.MeshBasicMaterial({color:0x55dfff}));ring.rotation.x=Math.PI/2;ring.position.y=.12;scene.add(ring);
function makeActor(color){
 const g=new THREE.Group(),suit=mat(color),dark=mat(0x26394d),skin=mat(0xe8b995),boots=mat(0x202b3b);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.39,.72,5,9),suit);torso.position.y=1.22;g.add(torso);
 const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,9),skin);head.position.y=2.02;g.add(head);
 const hair=new THREE.Mesh(new THREE.SphereGeometry(.3,10,6,0,Math.PI*2,0,Math.PI*.48),dark);hair.position.y=2.12;g.add(hair);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const pivot=new THREE.Group();pivot.position.set(side*.46,1.53,.04);g.add(pivot);
  const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.52,4,7),suit);arm.position.y=-.25;arm.rotation.z=side*-.12;pivot.add(arm);arms.push(pivot);
  const legPivot=new THREE.Group();legPivot.position.set(side*.19,.72,0);g.add(legPivot);
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.16,.55,4,7),dark);leg.position.y=-.26;legPivot.add(leg);
  const boot=new THREE.Mesh(new THREE.BoxGeometry(.29,.17,.43),boots);boot.position.set(0,-.54,.08);legPivot.add(boot);legs.push(legPivot);
 }
 const pack=new THREE.Mesh(new THREE.BoxGeometry(.55,.62,.25),dark);pack.position.set(0,1.25,-.43);g.add(pack);
 const gun=new THREE.Group();const barrel=new THREE.Mesh(new THREE.BoxGeometry(.13,.14,.82),dark);barrel.position.z=.34;gun.add(barrel);
 const grip=new THREE.Mesh(new THREE.BoxGeometry(.12,.28,.16),boots);grip.position.set(0,-.17,.16);gun.add(grip);gun.position.set(.38,1.27,.35);g.add(gun);
 g.userData={arms,legs,gun,phase:Math.random()*6.28};scene.add(g);return g
}
const player=makeActor(0x27c997);player.position.set(0,0,0);
const bots=[];for(let i=0;i<5;i++){const a=i*Math.PI*2/5,r=18+Math.random()*8;const g=makeActor([0xe56c4f,0xe2b84e,0x9b82d8,0x5e9fe0,0xd46b9c][i]);g.position.set(Math.cos(a)*r,0,Math.sin(a)*r);bots.push({g,hp:100,fire:Math.random()*3,alive:true})}
let hp=100,playing=false,elapsed=0,zone=52,shots=0,velocityY=0,grounded=true,yaw=0,pitch=.15,moveX=0,moveY=0,lookX=0,lookY=0;
const healthEl=document.querySelector('#health'),aliveEl=document.querySelector('#alive'),statusEl=document.querySelector('#status'),stormEl=document.querySelector('#storm');
const startScreen=document.querySelector('#startScreen'),endScreen=document.querySelector('#endScreen');
function updateHud(){healthEl.textContent='❤ '+Math.max(0,Math.round(hp));aliveEl.textContent='● '+(1+bots.filter(b=>b.alive).length)+' vivos';stormEl.textContent='Zona: '+Math.round(zone/52*100)+'%'}
function end(win){playing=false;document.querySelector('#endTitle').textContent=win?'¡VICTORIA!':'FIN DE LA PARTIDA';document.querySelector('#endText').textContent=win?'Eres el último superviviente. Eliminaciones: '+shots:'Te han eliminado. Eliminaciones: '+shots;endScreen.classList.remove('hidden')}
function start(){hp=100;elapsed=0;zone=52;shots=0;player.position.set(0,0,0);bots.forEach((b,i)=>{b.alive=true;b.hp=100;b.g.visible=true;const a=i*Math.PI*2/5;b.g.position.set(Math.cos(a)*23,0,Math.sin(a)*23)});playing=true;startScreen.classList.add('hidden');endScreen.classList.add('hidden');statusEl.textContent='¡Sobrevive y busca a los rivales!';updateHud()}
document.querySelector('#start').onclick=start;document.querySelector('#again').onclick=start;
function shoot(){if(!playing)return;let target=null,best=20;for(const b of bots){if(!b.alive)continue;const d=player.position.distanceTo(b.g.position);if(d<best){const dir=b.g.position.clone().sub(player.position).normalize();const facing=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));if(dir.dot(facing)>.45){best=d;target=b}}}if(target){target.hp-=35;if(target.hp<=0){target.alive=false;target.g.visible=false;shots++;statusEl.textContent='¡Rival eliminado!'}}else statusEl.textContent='Disparo';updateHud()}
document.querySelector('#fire').addEventListener('pointerdown',e=>{e.preventDefault();shoot()});
document.querySelector('#jump').addEventListener('pointerdown',e=>{e.preventDefault();if(playing&&grounded){velocityY=8;grounded=false}});
const joy=document.querySelector('#joystick'),stick=document.querySelector('#stick');let joyId=null;
function joyMove(e){const r=joy.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),len=Math.hypot(dx,dy),max=42,k=Math.min(1,max/(len||1));moveX=dx*k/max;moveY=dy*k/max;stick.style.transform=`translate(${dx*k}px,${dy*k}px)`}
joy.addEventListener('pointerdown',e=>{joyId=e.pointerId;joy.setPointerCapture(joyId);joyMove(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyId)joyMove(e)});function joyEnd(e){if(e.pointerId===joyId){joyId=null;moveX=moveY=0;stick.style.transform='translate(0,0)'}}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
let lookId=null,lastX=0,lastY=0;renderer.domElement.addEventListener('pointerdown',e=>{if(e.clientY>innerHeight-205||e.clientX<innerWidth*.2)return;lookId=e.pointerId;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(lookId)});renderer.domElement.addEventListener('pointermove',e=>{if(e.pointerId!==lookId)return;yaw-=(e.clientX-lastX)*.006;pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.003,-.15,.65);lastX=e.clientX;lastY=e.clientY});renderer.domElement.addEventListener('pointerup',()=>lookId=null);
const clock=new THREE.Clock();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);if(playing){elapsed+=dt;zone=Math.max(15,52-elapsed*.19);const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right=new THREE.Vector3(forward.z,0,-forward.x);const move=forward.multiplyScalar(-moveY).add(right.multiplyScalar(-moveX));if(move.lengthSq()>1)move.normalize();const moving=move.lengthSq()>.01;player.userData.phase+=dt*(moving?11:2);const swing=moving?Math.sin(player.userData.phase)*.62:0;player.userData.legs[0].rotation.x=swing;player.userData.legs[1].rotation.x=-swing;player.userData.arms[0].rotation.x=-swing*.65;player.userData.arms[1].rotation.x=swing*.65;player.position.addScaledVector(move,7*dt);if(move.lengthSq()>.01)player.rotation.y=Math.atan2(move.x,move.z);velocityY-=19*dt;player.position.y+=velocityY*dt;if(player.position.y<=0){player.position.y=0;velocityY=0;grounded=true}
for(const b of bots){if(!b.alive)continue;const dir=player.position.clone().sub(b.g.position);const d=dir.length();if(d>5){dir.normalize();b.g.position.addScaledVector(dir,dt*(d>zone*.72?4.3:2.1));b.g.rotation.y=Math.atan2(dir.x,dir.z)}b.g.userData.phase+=dt*(d>5?9:2);const bs=Math.sin(b.g.userData.phase)*.48;b.g.userData.legs[0].rotation.x=bs;b.g.userData.legs[1].rotation.x=-bs;b.g.userData.arms[0].rotation.x=-bs*.6;b.g.userData.arms[1].rotation.x=bs*.6;b.fire-=dt;if(d<22&&b.fire<=0){b.fire=1.6+Math.random()*1.5;if(Math.random()<.22)hp-=8;if(hp<=0){hp=0;updateHud();end(false)}}if(Math.hypot(b.g.position.x,b.g.position.z)>zone){b.hp-=dt*5;if(b.hp<=0){b.alive=false;b.g.visible=false}}}
if(Math.hypot(player.position.x,player.position.z)>zone){hp-=dt*7;if(hp<=0){hp=0;end(false)}}if(bots.every(b=>!b.alive))end(true);if(elapsed%1<dt)updateHud();ring.scale.setScalar(zone/45);ring.position.y=.12;
}
const target=new THREE.Vector3(player.position.x,player.position.y+1.1,player.position.z);const offset=new THREE.Vector3(Math.sin(yaw)*-7,3.2+pitch*2,Math.cos(yaw)*-7);camera.position.lerp(target.clone().add(offset),.12);camera.lookAt(target);
renderer.render(scene,camera)}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});updateHud();