
// A secondary host keeps the tour working if one CDN is unavailable.
const THREE=await Promise.any([
 import('https://cdn.jsdelivr.net/npm/three@0.165.0/build/three.module.js'),
 import('https://unpkg.com/three@0.165.0/build/three.module.js')
]);
const $=s=>document.querySelector(s), clamp=THREE.MathUtils.clamp;
const compact=matchMedia('(max-width:780px)').matches, reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const zones=await fetch('https://cserver.learnwithchampak.live/punya/master/ghats-zones.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('Ghat data unavailable');return r.json()});
let selected=0,mode='overview',dusk=false,clock=0,cruise=0,dragging=false,startingX=0,startingY=0;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc4da);scene.fog=new THREE.FogExp2(0xacc9db,.0034);
const camera=new THREE.PerspectiveCamera(64,innerWidth/innerHeight,.1,1050); camera.position.set(-270,44,-104);
const renderer=new THREE.WebGLRenderer({antialias:!compact,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,compact?1:1.65));renderer.setSize(innerWidth,innerHeight);
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.23;
$('#scene').appendChild(renderer.domElement);
const ambient=new THREE.HemisphereLight(0xeaf6ff,0x9c5c35,2.1);scene.add(ambient);
const sun=new THREE.DirectionalLight(0xffdfaa,2.55);sun.position.set(-65,85,-95);scene.add(sun);
const gold=new THREE.MeshStandardMaterial({color:0xe6be8b,roughness:.9}),dark=new THREE.MeshStandardMaterial({color:0x5a3b32,roughness:.95}),stone=new THREE.MeshStandardMaterial({color:0xae9a85,roughness:.95});
const mats=[0xbf9076,0xd8b393,0xb8a08d,0xd7a886,0xa9988c,0xe2b99d,0x9f7969,0xc9b19d].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.94}));
const boxG=new THREE.BoxGeometry(1,1,1),cylG=new THREE.CylinderGeometry(1,1,1,10),sphereG=new THREE.SphereGeometry(1,9,7);
const box=(p,w,h,d,x,y,z,mat)=>{const m=new THREE.Mesh(boxG,mat);m.scale.set(w,h,d);m.position.set(x,y,z);p.add(m);return m};
const cyl=(p,rt,rb,h,x,y,z,mat,n=10)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,n),mat);m.position.set(x,y,z);p.add(m);return m};
const cone=(p,r,h,x,y,z,mat,n=12)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(r,h,n),mat);m.position.set(x,y,z);p.add(m);return m};
const random=(seed)=>{let n=seed;return ()=>{n=(n*1664525+1013904223)>>>0;return n/4294967296}};const rng=random(314159);
const rnd=(a,b)=>a+(b-a)*rng();
const waterGeometry=new THREE.PlaneGeometry(900,510,92,40);
const waterMaterial=new THREE.MeshStandardMaterial({color:0x4b94a4,metalness:.2,roughness:.42,side:THREE.DoubleSide,transparent:true,opacity:.96});
const river=new THREE.Mesh(waterGeometry,waterMaterial);river.rotation.x=-Math.PI/2;river.position.set(0,-.45,-198);scene.add(river);
const waterOriginal=Float32Array.from(waterGeometry.attributes.position.array);
box(scene,690,2.5,46,0,10.4,36,new THREE.MeshStandardMaterial({color:0xb1a08e,roughness:1}));
const ghatNames=zones.map(z=>z.name);
const getGround=z=>clamp(1+Math.floor((z+19.36)/2.75)*.92,1,11.12);
const groundAt=(x,z)=>(x<-294||x>294)?2.35:getGround(z);
zones.forEach((g,k)=>{
 const color=mats[(k+1)%mats.length];
 if(k===0){box(scene,43,2.3,65,g.x,1.15,20,new THREE.MeshStandardMaterial({color:0x82976e,roughness:1}));return;}
 if(k===zones.length-1){const green=new THREE.MeshStandardMaterial({color:0x82976e,roughness:1});box(scene,11,2.3,65,g.x-16,1.15,20,green);box(scene,11,2.3,65,g.x+16,1.15,20,green);return;}
 for(let s=0;s<12;s++){
  const z=-18+s*2.75,h=1+s*.92;
  box(scene,41.82,h,2.72,g.x,h/2,z,(s%4===0)?stone:color);
  box(scene,41.82,.08,.15,g.x,h+.015,z-1.28,gold);
  if(s%3===0){for(let j=0;j<6;j++)box(scene,.035,.045,2.64,g.x-19+j*7,h+.05,z,stone)}
 }
 box(scene,42,.28,17,g.x,11.7,21.8,color);
 box(scene,42,.35,.7,g.x,11.9,13.7,gold);
 if(k<zones.length-2){box(scene,.4,10,43,g.x+20.9,5,0,stone)}
});
const facades=[];
function building(x,z,w,d,h,idx,base=11.84){
 const gr=new THREE.Group();scene.add(gr);
 const mat=mats[idx%mats.length],trim=mats[(idx+3)%mats.length],startY=base+h/2;
 box(gr,w,h,d,x,startY,z,mat);
 const floors=compact?Math.max(2,Math.floor(h/7)):Math.max(2,Math.floor(h/5)),windows=compact?2:Math.max(2,Math.floor(w/3.9));
 const facade=z-d/2-.035;
 for(let row=0;row<floors;row++){
  const y=base+3+row*4.5;
  if(y>base+h-2)continue;
  box(gr,w+.6,.32,d+.6,x,y+1.8,z,trim);
  for(let col=0;col<windows;col++){
   const wx=x-w/2+(col+.5)*w/windows;
   box(gr,Math.min(1.75,w/windows-.55),2.15,.10,wx,y,facade,dark);
   box(gr,Math.min(1.6,w/windows-.6),.10,.18,wx,y+.95,facade-.07,gold);
   box(gr,.12,2.1,.2,wx,y,facade-.14,trim);
   if(row>0)box(gr,Math.min(2.25,w/windows-.4),.22,.73,wx,y-1.3,facade-.32,trim);
  }
 }
 box(gr,w+.8,.57,d+.8,x,base+h,z,trim);
 box(gr,w+.2,.46,d+.2,x,base+h+.64,z,mat);
 for(let q=-1;q<=1;q++)box(gr,.4,1.1,.45,x+q*w*.28,base+h+1.25,facade,trim);
 facades.push(gr);return gr;
}
zones.forEach((g,k)=>{
 if(k===0||k===zones.length-1)return;
 const widths=[12,13,10,12,11],center=g.x;
 const architecture=[
  {x:center-13,w:11,h:16+rnd(0,8),mat:k+1},
  {x:center-.5,w:15,h:19+rnd(0,7),mat:k+3},
  {x:center+14,w:11,h:14+rnd(0,9),mat:k+5}
 ];
 architecture.forEach(a=>building(a.x,30,a.w,11,a.h,a.mat));
 // Pavilion at the top of the stairway.
 const roofY=18.1;
 for(const dx of [-5.5,5.5])for(const dz of [-3.2,3.2])cyl(scene,.27,.34,5.4,center+dx,14.5,17.6+dz,gold);
 box(scene,15,.8,10,center,17.4,17.6,mats[(k+2)%mats.length]);
 box(scene,16,.4,11,center,18.1,17.6,gold);
 cone(scene,1.25,4.4,center,20.5,17.6,mats[(k+4)%mats.length]);
 // Lamps, banners and stair-side shrines.
 for(const dx of [-15,15]){
  const px=center+dx;
  cyl(scene,.09,.12,5.7,px,10.9,-4,dark);
  const glow=new THREE.Mesh(new THREE.SphereGeometry(.44,8,6),new THREE.MeshBasicMaterial({color:0xffd489}));glow.position.set(px,13.7,-4);scene.add(glow);
 }
 const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.85,1.1),new THREE.MeshBasicMaterial({color:k%2?0xffb843:0xe76d39,side:THREE.DoubleSide}));
 flag.position.set(center+7,24.3,17.7);flag.rotation.y=.4;scene.add(flag);
 cyl(scene,.06,.06,7,center+7,21.4,17.7,dark);
});
function temple(x,z,h,bodyColor,spireColor){
 const base=11.85,bodyMat=new THREE.MeshStandardMaterial({color:bodyColor,roughness:.92}),spireMat=new THREE.MeshStandardMaterial({color:spireColor,roughness:.83});
 box(scene,8,9,8,x,base+4.5,z,bodyMat);
 for(const dx of [-3.2,3.2])for(const dz of [-3.2,3.2])cyl(scene,.36,.45,8,x+dx,base+4,z+dz,gold);
 box(scene,9,1.2,9,x,base+9.5,z,spireMat);
 const sh=h-11;
 for(let j=0;j<6;j++){const progress=j/6; const radius=3.75*(1-progress*.77);cyl(scene,radius,radius+.35,sh/6,x,base+10.1+(j+.5)*sh/6,z,spireMat,12);box(scene,radius*1.9,.27,radius*1.9,x,base+10.1+j*sh/6,z,gold)}
 cone(scene,1.05,4,x,base+h+.1,z,spireMat);
 const top=new THREE.Mesh(sphereG,gold);top.position.set(x,base+h+2.25,z);top.scale.set(.45,.65,.45);scene.add(top);
 box(scene,2.2,5,.16,x,base+2.6,z-4.12,dark);
}
temple(-105,41,28,0xe7af8a,0xc9814f);
temple(21,44,37,0xd9a382,0xda8046);
temple(273,43,26,0xd2b29b,0xa26c53);
// Scindia's partly submerged riverside shrine, evocative rather than exact.
const leaning=new THREE.Group();leaning.position.set(147,.5,-19);leaning.rotation.z=-.18;scene.add(leaning);
box(leaning,6,5,6,0,2.4,0,mats[4]);cyl(leaning,3.3,3.6,1,0,5.6,0,gold);cone(leaning,3.1,7,0,9.4,0,mats[6]);
// Stepside arches and parasols.
const umbrellaMats=[0xeb9b58,0xf1d2a0,0xb94437,0xc6a7c0].map(c=>new THREE.MeshStandardMaterial({color:c,side:THREE.DoubleSide}));
for(let i=0;i<(compact?55:95);i++){
 const x=rnd(-277,278),z=rnd(-14,9),y=getGround(z);
 if(i%2===0){cyl(scene,.07,.07,3.4,x,y+1.7,z,dark);cone(scene,1.85,.9,x,y+3.5,z,umbrellaMats[i%4],9)}
 else {box(scene,1.2,.65,.6,x,y+.3,z,mats[i%7])}
}
const people=[];
const skin=[0xae7051,0x9b6143,0xd6a27c,0x85583c].map(c=>new THREE.MeshStandardMaterial({color:c}));
const cloth=[0xe6a54a,0xb94748,0x506a96,0xf0d19b,0xf2c1aa,0x6eaf91,0xdcd6cb].map(c=>new THREE.MeshStandardMaterial({color:c}));
for(let i=0;i<(compact?75:135);i++){
 const x=rnd(-275,275),z=rnd(-15,13),g=new THREE.Group(),y=getGround(z);
 g.position.set(x,y,z);
 cyl(g,.31,.39,1.32,0,.85,0,cloth[i%cloth.length],8);
 const head=new THREE.Mesh(sphereG,skin[i%skin.length]);head.position.y=1.68;head.scale.set(.29,.35,.29);g.add(head);
 for(const dx of [-.38,.38])cyl(g,.09,.11,.98,dx,.89,0,skin[i%skin.length],6);
 scene.add(g);people.push({g,startX:x,z,phase:rnd(0,6.28),speed:rnd(.12,.48),wander:rnd(.5,3.3)});
}
const boats=[];
function boat(x,z,scale=1){
 const gr=new THREE.Group();gr.position.set(x,.25,z);gr.scale.setScalar(scale);scene.add(gr);
 const wood=new THREE.MeshStandardMaterial({color:0x764335,roughness:.8}),edge=new THREE.MeshStandardMaterial({color:0xc99d65,roughness:.86});
 const hull=new THREE.Mesh(sphereG,wood);hull.scale.set(4.5,.75,1.38);hull.position.y=.27;gr.add(hull);
 for(const dx of [-3.1,-1.6,0,1.6,3.1])box(gr,.19,.08,2.7,dx,.92,0,edge);
 box(gr,7,.16,.17,0,1.05,-1.3,edge);box(gr,7,.16,.17,0,1.05,1.3,edge);
 cone(gr,.35,1.65,-4.6,.45,0,wood,6).rotation.z=-Math.PI/2;
 cone(gr,.35,1.65,4.6,.45,0,wood,6).rotation.z=Math.PI/2;
 boats.push({gr,x,z,phase:rnd(0,6.28),speed:rnd(.25,.6)});
}
for(let i=0;i<(compact?11:27);i++)boat(rnd(-335,330),rnd(-90,-27),rnd(.68,1.2));
for(let i=0;i<(compact?7:14);i++){
 const gr=new THREE.Group();gr.position.set(rnd(-125,125),rnd(19,31),rnd(-135,-25));
 const white=new THREE.MeshBasicMaterial({color:0xffffff});
 for(const dx of [-.65,.65]){const wing=new THREE.Mesh(new THREE.PlaneGeometry(1.3,.2),white);wing.rotation.z=dx>0?.25:-.25;wing.position.x=dx;gr.add(wing)}
 gr.userData.phase=rnd(0,6.28);scene.add(gr);facades.push(gr);
}

// Heritage features, sculpted landscape, and confluence added to the original 3D walk.
const clay=new THREE.MeshStandardMaterial({color:0xb87659,roughness:.93});
const rust=new THREE.MeshStandardMaterial({color:0xb94b3e,roughness:.93});
const cream=new THREE.MeshStandardMaterial({color:0xf1e7d1,roughness:.93});
const lawn=new THREE.MeshStandardMaterial({color:0x7a9067,roughness:1});
const leaves=[0x4d7848,0x719054,0x668348].map(color=>new THREE.MeshStandardMaterial({color,roughness:1}));
function treeAt(x,z,scale=1){
 const g=new THREE.Group();g.position.set(x,2.3,z);g.scale.setScalar(scale);scene.add(g);
 cyl(g,.16,.24,3.6,0,1.8,0,dark,6);
 for(let i=0;i<3;i++){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(1,0),leaves[i]);o.scale.set(1.8,1.6,1.5);o.position.set(Math.sin(i*2.3)*.7,3.7+i*.3,Math.cos(i*2.3)*.6);g.add(o)}
}
for(let j=0;j<(compact?40:80);j++)treeAt(j%2?-335+rnd(0,40):298+rnd(0,37),rnd(29,49),rnd(.6,1.35));
// Shooltankeshwar Mahadev: stylised village shrine, entrance, courtyard and trident.
{
 const x=-315,z=27;
 box(scene,26,1.2,27,x,3,z,stone);
 box(scene,7,7,8,x,7.1,z+6,clay);
 for(let i=0;i<6;i++){const r=3.3-i*.39;cyl(scene,r,r+.18,1.35,x,11.4+i*1.35,z+6,i%2?clay:gold)}
 cone(scene,.9,3,x,20.8,z+6,clay);
 for(const dx of [-11,11])box(scene,1.3,9,1.3,x+dx,7.6,z-11,clay);
 box(scene,23,1.6,1.7,x,12.4,z-11,clay);
 box(scene,24,.35,1.7,x,13.3,z-11,gold);
 cyl(scene,.12,.13,7.5,x+13,7.0,z+7,gold);
 for(const dx of [-1,0,1]){cyl(scene,.09,.1,1.5,x+13+dx,11.0,z+7,gold);cone(scene,.22,.8,x+13+dx,12,z+7,gold)}
 box(scene,2,.16,.2,x+13,10.6,z+7,gold);
}
// Additional sacred spires and richly varied ceremonial buildings.
for(let k of [1,2,3,6,7,9,10,12,13])temple(zones[k].x+9,47,19+(k%4)*3,0xd5ad91,0xb07751);
for(let j=-8;j<=8;j++)box(scene,1.1,10,.32,zones[5].x+j*2.3,16.8,30,j%2?rust:cream);
// Fortified Chet Singh courtyard and palace-like Darbhanga colonnade.
{
 const x=zones[3].x;box(scene,30,21,14,x,23,43,clay);
 for(const dx of [-13,13]){cyl(scene,3.3,4,21,x+dx,23,38,clay,9);cone(scene,4,3,x+dx,35,38,dark)}
 box(scene,5,8,.25,x,18,35.8,dark);
}
{
 const x=zones[6].x;box(scene,28,22,14,x,23,44,stone);
 for(let j=-4;j<=4;j++)cyl(scene,.33,.42,9.5,x+j*3.0,20,37,gold,8);
 box(scene,29,.8,3,x,25.4,37,gold);
}
// Ceremonial parasols and lamps at Dashashwamedh Ghat.
for(let i=-5;i<=5;i++){
 const x=zones[7].x+i*3.4;
 box(scene,2.5,.45,2.0,x,9.1,2.5,stone);
 cyl(scene,.07,.08,4.8,x,11.9,3,dark,8);
 cone(scene,1.65,1.1,x,14.65,3,i%2?rust:gold,9);
}
// The opposite-bank Ramnagar Fort is a simplified distant landmark.
{
 const x=zones[2].x+3,z=-340;
 box(scene,72,7,45,x,3,z,stone);
 box(scene,46,20,17,x,15,z+8,clay);
 for(const dx of [-24,24]){cyl(scene,4.5,5,23,x+dx,16,z-1,clay,10);cone(scene,5,4,x+dx,29.5,z-1,dark,10)}
}
// Stylised Malviya Bridge by Raj Ghat: river crossing with piers.
{
 const x=zones[13].x+16;
 for(let i=0;i<12;i++)box(scene,2.7,16,3.3,x,8,-288+i*27,stone);
 box(scene,9,2,322,x,17.7,-139,clay);
 for(let i=0;i<25;i++){const z=-295+i*13;box(scene,.3,3,.45,x-3.5,20,z,gold);box(scene,.3,3,.45,x+3.5,20,z,gold)}
}
// Varuna tributary joins the main Ganga near the northern pilgrimage endpoint.
{
 const branch=new THREE.Mesh(new THREE.PlaneGeometry(24,210,3,20),new THREE.MeshStandardMaterial({color:0x477f8e,roughness:.37,metalness:.25,side:THREE.DoubleSide}));
 branch.rotation.x=-Math.PI/2;branch.position.set(315,.28,75);scene.add(branch);
 for(let i=0;i<12;i++){const z=15+i*13;box(scene,2.5,1.7,12,301,1.2,z,stone);box(scene,2.5,1.7,12,329,1.2,z,stone)}
 temple(292,44,28,0xe9dfcb,0xc78b66);
}
const riverLamps=[];
for(let i=0;i<60;i++){
 const lamp=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,0),new THREE.MeshBasicMaterial({color:0xffcf77}));
 lamp.position.set(rnd(-275,280),.12,rnd(-75,-25));lamp.visible=false;scene.add(lamp);riverLamps.push(lamp);
}

const landmarks=zones.map((g,i)=>{
 const node=document.createElement('button');node.className='marker';node.textContent=g.name;node.setAttribute('aria-label','Visit '+g.name);node.addEventListener('click',()=>visit(i));
 $('#markers').appendChild(node);return {node,point:new THREE.Vector3(g.x,25,27)};
});
zones.forEach((g,i)=>{const b=document.createElement('button');b.textContent=g.name;b.addEventListener('click',()=>visit(i));$('#ghatbar').appendChild(b)});

// Commons photographs link to the original file and licence; the user's gallery image is local.
// Images are not applied as textures to the artistic 3D buildings.
const commonsPhoto=(file,photographer,license,caption)=>({
  image:'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(file.replaceAll(' ','_'))+'?width=850',
  source:'https://commons.wikimedia.org/wiki/File:'+encodeURIComponent(file.replaceAll(' ','_')),
  photographer,license,caption,kind:'commons'
});
const stopPhotographs={
 'Assi Ghat':commonsPhoto('Assi Ghat, Varanasi.jpg','Watashiwa.vikram','CC BY-SA 4.0','Evening riverfront view at Assi Ghat'),
 'Tulsi Ghat':commonsPhoto('Tulsi Ghat.jpg','Nandanupadhyay','CC BY-SA 3.0','Photograph of Tulsi Ghat'),
 'Chet Singh Ghat':commonsPhoto('Chet Singh Ghat in Varanasi.jpg','Patrick Barry','CC BY-SA 2.0','Fortified Chet Singh riverfront'),
 'Harishchandra Ghat':commonsPhoto('Harishchandra Ghat, Varanasi.JPG','Vrinda','CC BY-SA 3.0','Historical waterfront buildings at Harishchandra Ghat'),
 'Kedar Ghat':commonsPhoto('Kedar Ghat in Varanasi.jpg','Patrick Barry','CC BY-SA 2.0','Kedar Ghat at dawn'),
 'Darbhanga Ghat':commonsPhoto('Darbhanga ghat Varanasi.JPG','Ilya Mauter','CC BY 3.0','Darbhanga Ghat riverfront architecture'),
 'Dashashwamedh Ghat':commonsPhoto('Dashashwamedh Ghat Varanasi.jpg','Kasyap','CC BY-SA 4.0','Dashashwamedh Ghat on the Ganga'),
 'Man Mandir Ghat':commonsPhoto('ManMandir Ghat, Varanasi.jpg','Vrinda','CC BY-SA 3.0','Historic Man Mandir Ghat'),
 'Lalita Ghat':commonsPhoto('Lalita ghat Varanasi.JPG','Ilya Mauter','CC BY 3.0','Lalita Ghat on the Ganga'),
 'Manikarnika Ghat':{
   image:'../assets/images/photos/manikarnika-ghat.jpeg',source:'../gallery/',
   photographer:'Punya Yatra photo collection',license:'Site collection',caption:'Manikarnika Ghat from the Punya Yatra gallery',kind:'local'
 },
 'Scindia Ghat':commonsPhoto('Scindia Ghat, Varanasi, Uttar Pradesh, India (2011).jpg','Aleksandr Zykov','CC BY-SA 2.0','Scindia Ghat riverfront'),
 'Panchganga Ghat':commonsPhoto('Varanasi 145 Panchaganga ghat and Aurangzeb mosque (34524292510).jpg','juggadery','CC BY-SA 2.0','Panchganga Ghat and surrounding heritage'),
 'Raj Ghat':commonsPhoto('Rajghat Varanasi 4.jpg','Rangan Datta Wiki','CC BY-SA 4.0','Historic Rajghat area and Lal Khan Tomb')
};
const photoAlternativeSources={
 'Shooltankeshwar Mahadev':{text:'View photographs of the temple',url:'https://hindi.ianslive.in/sawan-vishesh-kashi-ka-shooltankeshwar-mahadev-mandir-jahan-ganga-ke-veg-ko-baba-vishwanath-ne-trishul-se-roka-tha--20250711122217'},
 'Adi Keshav Ghat':{text:'View a photograph of Adi Keshav Ghat',url:'https://www.tourmyindia.com/states/uttarpradesh/adi-keshava-ghat-varanasi.html'},
 'Ganga–Varuna Sangam':{text:'View visitor photographs of the confluence',url:'https://www.tripadvisor.in/Attraction_Review-g297685-d12853528-Reviews-Adi_Keshava_Ghat-Varanasi_Varanasi_District_Uttar_Pradesh.html'}
};
zones.forEach((z,i)=>{if(stopPhotographs[z.name])document.querySelectorAll('#markers .marker')[i]?.classList.add('has-photo');});
let photoToken=0,currentPhoto=null;
function renderStopPhoto(name){
  const photo=stopPhotographs[name],version=++photoToken;
  const figure=$('#landmarkFigure'),image=$('#landmarkPhoto'),place=$('#landmarkPhotoPlaceholder');
  currentPhoto=photo||null;
  figure.hidden=true;place.hidden=false;image.removeAttribute('src');
  image.onload=null;image.onerror=null;
  if(!photo){
    const alt=photoAlternativeSources[name];
    place.replaceChildren();
    const label=document.createElement('span');
    label.textContent=alt?'No licensed photograph is embedded for this stop. ':'A verified photograph has not been added for this stop.';
    place.append(label);
    if(alt){
      const a=document.createElement('a');a.href=alt.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=alt.text;
      a.style.color='#f5d19b';a.style.textDecoration='underline';place.append(a);
    }
    return;
  }
  place.textContent='Loading authentic landmark photograph…';
  image.alt=photo.caption;
  $('#landmarkPhotoCredit').textContent=photo.photographer+' · '+photo.license;
  $('#landmarkPhotoSource').href=photo.source;
  $('#landmarkPhotoSource').textContent=photo.kind==='local'?'Punya Yatra gallery':'Image, author & licence';
  image.onload=()=>{if(version!==photoToken)return;figure.hidden=false;place.hidden=true;};
  image.onerror=()=>{
    if(version!==photoToken)return;
    currentPhoto=null;figure.hidden=true;place.hidden=false;place.replaceChildren();
    const label=document.createElement('span');label.textContent='Photograph unavailable. ';
    const link=document.createElement('a');link.href=photo.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='View original photo';link.style.color='#f5d19b';
    place.append(label,link);
  };
  image.src=photo.image;
}
$('#enlargePhoto').addEventListener('click',()=>{
 if(!currentPhoto||$('#landmarkFigure').hidden)return;
 const dlg=$('#photoDialog');
 $('#expandedPhoto').src=$('#landmarkPhoto').currentSrc||currentPhoto.image;
 $('#expandedPhoto').alt=currentPhoto.caption;
 $('#expandedPhotoCaption').textContent=currentPhoto.caption+' — '+currentPhoto.photographer+' · '+currentPhoto.license;
 $('#expandedPhotoSource').href=currentPhoto.source;
 dlg.classList.add('open');dlg.setAttribute('aria-hidden','false');$('#closePhoto').focus();
});
function closePhoto(){
 const dlg=$('#photoDialog');dlg.classList.remove('open');dlg.setAttribute('aria-hidden','true');$('#expandedPhoto').removeAttribute('src');
}
$('#closePhoto').addEventListener('click',closePhoto);
$('#photoDialog').addEventListener('click',e=>{if(e.target.id==='photoDialog')closePhoto()});

function select(i){
 selected=i;$('#areaName').textContent=zones[i].name;$('#areaText').textContent=zones[i].about;
 renderStopPhoto(zones[i].name);
 [...$('#ghatbar').children].forEach((b,j)=>{b.classList.toggle('active',i===j);b.setAttribute('aria-current',i===j?'location':'false')});
 $('#ghatbar').children[i]?.scrollIntoView({block:'nearest',inline:'nearest',behavior:'smooth'});
}

const ghatDirectoryNames='Assi|Ganga Mahal (south)|Rewa|Tulsi|Bhadaini|Janaki|Mata Anandamayi|Vaccharaja|Jain|Nishad|Prabhu|Panchkota|Chet Singh|Niranjani|Mahanirvani|Shivala|Gularia|Dandi|Hanuman|Prachin Hanuman|Karnataka|Harishchandra|Lali|Vijayanagaram|Kedar|Chauki|Kshemeshwar|Mansarovar|Narad|Raja|Khori|Pandey|Sarveshwar|Digpatia|Chausatthi|Rana Mahal|Darbhanga|Munshi|Ahilyabai|Sheetla|Dashashwamedh|Prayag|Rajendra Prasad|Man Mandir|Tripura Bhairavi|Mir|Phuta|Nepali|Lalita|Bauli|Jalasen|Khirki|Manikarnika|Bajirao|Scindia|Sankatha|Ganga Mahal (north)|Bhonsale|Naya|Ganesh|Mehta|Ram|Jatara|Raja Gwalior|Mangala Gauri|Venimadhav|Panchganga|Durga|Brahma|Bundi Parakota|Adi Sheetla|Lala|Hanuman Garhi|Gai|Badri Narayan|Trilochan|Gola|Nandeshwar|Sakka|Telianala|Naya (north)|Prahlad|Raj Ghat|Adi Keshav'.split('|');
function renderGhatDirectory(){
 const host=$('#allGhats'),q=$('#ghatSearch').value.trim().toLowerCase();host.replaceChildren();
 ghatDirectoryNames.forEach((name,i)=>{
  if(q&&!name.toLowerCase().includes(q))return;
  const button=document.createElement('button');button.textContent=String(i+1).padStart(2,'0')+' · '+name+' Ghat';
  button.addEventListener('click',()=>{
   const x=-273+i*546/(ghatDirectoryNames.length-1);
   let near=1;
   zones.forEach((z,j)=>{if(Math.abs(z.x-x)<Math.abs(zones[near].x-x))near=j});
   visit(near);
   if(mode==='walk'){player.x=x;player.z=-10;player.y=groundAt(x,-10)+1.72;}
   if(mode==='boat')cruise=(x+335)/670;
   $('#areaType').textContent='TRADITIONAL GHAT '+(i+1)+' / 84';
    $('#areaName').textContent=name+' Ghat';
   renderStopPhoto(name+' Ghat');
   $('#areaText').textContent='Explore this riverfront section in a stylised 3D scene. Individual structures and distances are not to scale.';
   $('#routePanel').classList.remove('open');$('#routePanel').setAttribute('aria-hidden','true');$('#showAllGhats').setAttribute('aria-expanded','false');
  });
  host.appendChild(button);
 });
 if(!host.childElementCount){const p=document.createElement('p');p.textContent='No matching ghat. Try a different spelling.';host.appendChild(p);}
}
$('#showAllGhats').addEventListener('click',()=>{
 const open=!$('#routePanel').classList.contains('open');
 $('#routePanel').classList.toggle('open',open);$('#routePanel').setAttribute('aria-hidden',String(!open));$('#showAllGhats').setAttribute('aria-expanded',String(open));
 if(open){renderGhatDirectory();$('#ghatSearch').focus();}
});
$('#closeGhats').addEventListener('click',()=>{$('#routePanel').classList.remove('open');$('#routePanel').setAttribute('aria-hidden','true');$('#showAllGhats').setAttribute('aria-expanded','false')});
$('#ghatSearch').addEventListener('input',renderGhatDirectory);

const player={x:0,z:-9,y:0,yaw:Math.PI,pitch:-.08};
const key=new Set(),joy={x:0,y:0};let joyPointer=null;
function showIntro(visible){$('#banner').style.display=visible?'block':'none';document.body.classList.toggle('intro',visible)}
function setMode(next){
 mode=next;document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
 const walking=mode==='walk';$('#joystick').style.display=walking&&compact?'block':'none';
 $('#hint').textContent=walking?'W / A / S / D to move · Drag to look · On mobile use the joystick':mode==='boat'?'A moving Ganga-side view of the riverfront':'Select any ghat below, or enter the ghats to walk freely';
 if(walking) {player.x=zones[selected].x;player.z=selected===0||selected===zones.length-1?0:-10;player.yaw=Math.PI;player.pitch=-.10;player.y=groundAt(player.x,player.z)+1.7}
 else if(next==='boat')cruise=selected/(zones.length-1);
 showIntro(false);
}
function visit(i){select(i);if(mode==='overview')setMode('walk');else if(mode==='walk'){player.x=zones[i].x;player.z=i===0||i===zones.length-1?0:-10;player.y=groundAt(player.x,player.z)+1.7;player.yaw=Math.PI;player.pitch=-.1}else cruise=i/(zones.length-1)}
function reset(){select(0);mode='overview';document.querySelectorAll('[data-mode]').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));$('#joystick').style.display='none';cruise=0;showIntro(true)}
$('#start').addEventListener('click',()=>setMode('walk'));$('#reset').addEventListener('click',reset);document.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>setMode(b.dataset.mode)));
$('#time').addEventListener('click',()=>{dusk=!dusk;$('#time').textContent=dusk?'☾ Evening':'☀ Sunrise';$('#time').setAttribute('aria-pressed',String(dusk));scene.background.setHex(dusk?0x34405c:0x9fc4da);scene.fog.color.setHex(dusk?0x3e465f:0xacc9db);ambient.intensity=dusk?1.08:2.1;sun.intensity=dusk?1.1:2.55;sun.color.setHex(dusk?0xff916a:0xffdfaa);waterMaterial.color.setHex(dusk?0x325a7a:0x4b94a4);riverLamps.forEach(l=>l.visible=dusk)});
$('#helpBtn').addEventListener('click',()=>$('#help').classList.add('open'));$('#closeHelp').addEventListener('click',()=>$('#help').classList.remove('open'));$('#help').addEventListener('click',e=>{if(e.target.id==='help')$('#help').classList.remove('open')});
window.addEventListener('keydown',e=>{if(e.key==='Escape'){closePhoto();$('#help').classList.remove('open');$('#routePanel').classList.remove('open');$('#routePanel').setAttribute('aria-hidden','true');dragging=false}if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();key.add(e.key.toLowerCase())});
window.addEventListener('keyup',e=>key.delete(e.key.toLowerCase()));window.addEventListener('blur',()=>key.clear());
const canvas=renderer.domElement;
canvas.addEventListener('pointerdown',e=>{if(mode!=='walk')return;dragging=true;startingX=e.clientX;startingY=e.clientY;canvas.setPointerCapture(e.pointerId)});
canvas.addEventListener('pointermove',e=>{if(!dragging||mode!=='walk')return;const dx=e.clientX-startingX,dy=e.clientY-startingY;startingX=e.clientX;startingY=e.clientY;player.yaw-=dx*.004;player.pitch=clamp(player.pitch+dy*.0036,-.9,.65)});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
const stick=$('#stick'),pad=$('#joystick');
function moveJoy(e){const r=pad.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,len=Math.hypot(dx,dy)||1,max=33,scale=Math.min(len,max)/len;joy.x=dx*scale/max;joy.y=-dy*scale/max;stick.style.transform='translate('+(joy.x*max)+'px,'+(-joy.y*max)+'px)'}
pad.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;pad.setPointerCapture(e.pointerId);moveJoy(e);e.preventDefault()});pad.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)moveJoy(e)});function endJoy(e){if(e.pointerId!==joyPointer)return;joyPointer=null;joy.x=joy.y=0;stick.style.transform='translate(0,0)'}pad.addEventListener('pointerup',endJoy);pad.addEventListener('pointercancel',endJoy);
const tempLook=new THREE.Vector3(),v3=new THREE.Vector3();
const frameClock=new THREE.Clock();
function animate(){
 const dt=Math.min(frameClock.getDelta(),.045),t=clock+=dt;
 if(mode==='overview'){
  const center=zones[selected].x;camera.position.set(center+47+Math.sin(t*.15)*12,39+Math.sin(t*.1)*3,-100+Math.cos(t*.16)*7);tempLook.set(center,13,14);camera.lookAt(tempLook);
 }else if(mode==='boat'){
  cruise=(cruise+dt*.007)%1;
  const x=-335+670*cruise;camera.position.set(x,4.1+Math.sin(t*1.4)*.12,-48);camera.lookAt(x+5,14,17);
  const nearest=zones.reduce((acc,z,i)=>Math.abs(z.x-x)<Math.abs(zones[acc].x-x)?i:acc,0);if(nearest!==selected)select(nearest);
 }else{
  const ahead=(key.has('w')||key.has('arrowup')?1:0)-(key.has('s')||key.has('arrowdown')?1:0)+joy.y;
  const sideways=(key.has('d')?1:0)-(key.has('a')?1:0)+joy.x;
  if(key.has('arrowleft'))player.yaw+=dt*1.45;if(key.has('arrowright'))player.yaw-=dt*1.45;
  const len=Math.hypot(ahead,sideways),speed=(key.has('shift')?13.5:7.3)*dt/(len>1?len:1);
  const nx=clamp(player.x+(Math.sin(player.yaw)*ahead+Math.cos(player.yaw)*sideways)*speed,-335,335);
  const nz=clamp(player.z+(-Math.cos(player.yaw)*ahead+Math.sin(player.yaw)*sideways)*speed,(nx<-294||nx>294)?-9:-18,(nx<-294||nx>294)?50:13.3);
  player.x=nx;player.z=nz;player.y=THREE.MathUtils.damp(player.y,groundAt(nx,nz)+1.72,10,dt);
  camera.position.set(player.x,player.y,player.z);
  tempLook.set(Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));camera.lookAt(camera.position.clone().add(tempLook));
  const nearest=zones.reduce((acc,z,i)=>Math.abs(z.x-player.x)<Math.abs(zones[acc].x-player.x)?i:acc,0);if(nearest!==selected)select(nearest);
 }
 if(!reduced){
  for(let i=0;i<waterGeometry.attributes.position.count;i++){const x=waterOriginal[i*3],y=waterOriginal[i*3+1];waterGeometry.attributes.position.setZ(i,Math.sin(x*.105+t*1.1)*.15+Math.sin(y*.12+t*.85)*.12)}
  waterGeometry.attributes.position.needsUpdate=true;
  for(const b of boats){b.gr.position.x=b.x+Math.sin(t*b.speed+b.phase)*3;b.gr.position.y=.14+Math.sin(t*1.2+b.phase)*.13;b.gr.rotation.z=Math.sin(t+b.phase)*.025}
  people.forEach((p,i)=>{p.g.position.x=p.startX+Math.sin(t*p.speed+p.phase)*p.wander;p.g.rotation.y=Math.sin(t*p.speed+p.phase)>.0?Math.PI/2:-Math.PI/2;p.g.position.y=getGround(p.z)+Math.abs(Math.sin(t*p.speed*5+i))*.025});
 }
 landmarks.forEach(({node,point})=>{v3.copy(point).project(camera);const visible=v3.z<1&&v3.z>-1&&Math.abs(v3.x)<.97&&Math.abs(v3.y)<.90&&Math.abs(point.x-zones[selected].x)<108;node.style.display=(mode==='overview'&&visible)?'block':'none';if(visible){node.style.left=(v3.x*.5+.5)*innerWidth+'px';node.style.top=(-v3.y*.5+.5)*innerHeight+'px'}});
 renderer.render(scene,camera);
 if(!window.__ghatsReady){window.__ghatsReady=true;$('#loader').style.display='none';}
 requestAnimationFrame(animate);
}
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<780?1:1.65))});
select(0);animate();
