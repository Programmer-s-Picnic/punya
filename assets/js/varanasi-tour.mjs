import {renderVaranasi} from './varanasi-render.mjs';
const initial=document.querySelector('[data-vt-root]');
if(initial){
 const K='punya-varanasi-trip-v1';
 const params=new URLSearchParams(location.search);
 const view=initial.dataset.view, key=initial.dataset.key;
 const route={varanasiView:view,path:initial.dataset.path,title:initial.dataset.title,description:initial.dataset.description,[view+'Id']:key};
 let selection=[];try{const x=JSON.parse(localStorage.getItem(K)||'[]');if(Array.isArray(x))selection=x.filter(v=>typeof v==='string')}catch{}
 const esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 function setup(root,data){
  const q=s=>root.querySelector(s), qa=s=>[...root.querySelectorAll(s)];
  const places=new Map(data.places.map(p=>[p.id,p]));selection=[...new Set(selection)].filter(x=>places.has(x));
  const pack=data.packages.find(p=>p.id===params.get('package'));
  if(view==='customize'&&pack){selection=[...new Set(pack.itinerary.flatMap(x=>x.stops))];q('[name=duration]').value=pack.days;history.replaceState(null,'',location.pathname);}
  let toastTimer;function toast(msg){const el=q('[data-vt-toast]');el.textContent=msg;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',3000);}
  function sync(){
   try{localStorage.setItem(K,JSON.stringify(selection))}catch{}
   qa('[data-trip-count]').forEach(x=>x.textContent=selection.length);
   qa('[data-add]').forEach(b=>{const has=selection.includes(b.dataset.add);b.textContent=has?'✓ Added':'+ Add to tour';b.setAttribute('aria-pressed',String(has));});
   const list=q('[data-selected-list]');
   if(list){list.innerHTML=selection.length?selection.map((id,i)=>`<div class="vt-selected"><span>${i+1}. ${esc(places.get(id).title)}</span><button type="button" data-move="${i}" data-dir="-1" aria-label="Move stop up" ${i===0?'disabled':''}>↑</button><button type="button" data-move="${i}" data-dir="1" aria-label="Move stop down" ${i===selection.length-1?'disabled':''}>↓</button><button type="button" data-remove="${esc(id)}" aria-label="Remove ${esc(places.get(id).title)}">×</button></div>`).join(''):'<p>No destinations selected yet. Choose a package or add individual places.</p>';
    const mapped=selection.map(id=>places.get(id).mapQuery).filter(Boolean), a=q('[data-directions]');
    a.hidden=mapped.length<2||mapped.length>10;
    if(!a.hidden){const p=new URLSearchParams({api:'1',origin:mapped[0],destination:mapped.at(-1),waypoints:mapped.slice(1,-1).join('|')});a.href='https://www.google.com/maps/dir/?'+p;}
   }
  }
  function toggle(id,onlyAdd=false){if(!places.has(id))return;if(selection.includes(id)){if(!onlyAdd){selection=selection.filter(x=>x!==id);toast('Removed from your tour.')}else toast('Already in your tour.')}else{selection.push(id);toast('Added to your tour.')}sync();}
  root.addEventListener('click',ev=>{
   const b=ev.target.closest('button');if(!b)return;
   if(b.dataset.add)toggle(b.dataset.add);
   if(b.dataset.remove){selection=selection.filter(x=>x!==b.dataset.remove);sync();}
   if(b.hasAttribute('data-move')){const i=Number(b.dataset.move),j=i+Number(b.dataset.dir);if(j>=0&&j<selection.length){[selection[i],selection[j]]=[selection[j],selection[i]];sync();}}
   if(b.hasAttribute('data-clear-tour')){selection=[];sync();}
   if(b.hasAttribute('data-add-selected')){const s=q('[data-add-select]');if(s.value){toggle(s.value,true);s.value='';}}
   if(b.dataset.mapId){const p=places.get(b.dataset.mapId);qa('[data-map-id]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));q('[data-map-title]').textContent=p.title;q('[data-vt-map]').src='https://maps.google.com/maps?q='+encodeURIComponent(p.mapQuery)+'&output=embed';q('[data-map-link]').href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.mapQuery);}
  });
  q('#vt-map-search')?.addEventListener('input',e=>{const term=e.target.value.trim().toLowerCase();qa('[data-map-item]').forEach(x=>{x.hidden=!x.dataset.title.includes(term)});});
  const form=q('[data-tour-form]');
  if(form){
   const now=new Date(),localDate=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);form.elements.date.min=localDate;
   form.addEventListener('submit',ev=>{ev.preventDefault();if(!form.reportValidity())return;
    const num=document.querySelector('meta[name=whatsapp-number]')?.content;if(!/^91\d{10}$/.test(num||'')){q('[data-form-status]').textContent='Please use the WhatsApp contact link.';return;}
    const f=new FormData(form), fields=['Namaste Punya Yatra,','I would like to plan a Varanasi tour.',pack?'Suggested package: '+pack.title:'','Duration: '+f.get('duration')+(f.get('duration')==='Flexible'?'':' days'),'Arrival: '+(f.get('date')||'To be decided'),'Travellers: '+f.get('travellers'),'Accommodation: '+f.get('hotel'),'Transport: '+f.get('transport'),'Guide: '+f.get('guide'),'Experiences: '+(f.getAll('interests').join(', ')||'To be discussed'),'Selected places: '+(selection.map((id,i)=>(i+1)+'. '+places.get(id).title).join('; ')||'To be discussed'),f.get('details')?'Requirements: '+f.get('details'):'','Please confirm itinerary, availability and quotation.'].filter(Boolean);
    location.assign('https://wa.me/'+num+'?text='+encodeURIComponent(fields.join('\n')));
   });
  }
  qa('.vt-nav a').forEach(a=>{if(a.getAttribute('href')===route.path)a.setAttribute('aria-current','page')});
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let slide=0, motion=!reduced, timer;
  const slides=qa('.vt-hero-image'), motionBtn=q('[data-motion]');
  function setSlide(n){slide=(n+slides.length)%slides.length;slides.forEach((x,i)=>{x.classList.toggle('active',i===slide);x.setAttribute('aria-hidden',String(i!==slide));});q('[data-vt-caption]').textContent=data.gallery[slide].title;}
  function updateMotion(){clearInterval(timer);if(motion&&slides.length>1)timer=setInterval(()=>setSlide(slide+1),6500);if(motionBtn){motionBtn.textContent=motion?'Ⅱ':'▶';motionBtn.setAttribute('aria-label',motion?'Pause slideshow':'Play slideshow');}}
  if(slides.length){qa('[data-slide]').forEach(b=>b.addEventListener('click',()=>{setSlide(slide+Number(b.dataset.slide));updateMotion()}));motionBtn.addEventListener('click',()=>{motion=!motion;updateMotion()});updateMotion();}
  const dlg=q('[data-lightbox]');let galleryIndex=0,gTimer;
  function showPhoto(i){galleryIndex=(i+data.gallery.length)%data.gallery.length;const g=data.gallery[galleryIndex];q('[data-lightbox-image]').src=g.image;q('[data-lightbox-image]').alt=g.title;q('[data-lightbox-caption]').textContent=g.title;}
  function stopGallery(){clearInterval(gTimer);gTimer=null;q('[data-lightbox-play]').textContent='Play';}
  function playGallery(){stopGallery();gTimer=setInterval(()=>showPhoto(galleryIndex+1),4500);q('[data-lightbox-play]').textContent='Pause';}
  qa('[data-gallery-open]').forEach(b=>b.addEventListener('click',()=>{showPhoto(Number(b.dataset.galleryOpen));dlg.showModal();if(b.textContent.trim()==='Play slideshow'&&!reduced)playGallery();}));
  qa('[data-gallery-filter]').forEach(b=>b.addEventListener('click',()=>{qa('[data-gallery-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));qa('[data-gallery-category]').forEach(x=>x.hidden=b.dataset.galleryFilter!=='all'&&x.dataset.galleryCategory!==b.dataset.galleryFilter);}));
  q('[data-lightbox-prev]').addEventListener('click',()=>showPhoto(galleryIndex-1));q('[data-lightbox-next]').addEventListener('click',()=>showPhoto(galleryIndex+1));q('[data-lightbox-play]').addEventListener('click',()=>gTimer?stopGallery():playGallery());q('[data-lightbox-close]').addEventListener('click',()=>dlg.close());dlg.addEventListener('close',stopGallery);dlg.addEventListener('keydown',ev=>{if(ev.key==='ArrowRight')showPhoto(galleryIndex+1);if(ev.key==='ArrowLeft')showPhoto(galleryIndex-1);});
  sync();
 }
 // Build-time HTML is a readable fallback. All interactive catalogue data comes through the same fetch facade.
 try{
  if(!window.PunyaData && document.readyState==='loading')await new Promise(resolve=>document.addEventListener('DOMContentLoaded',resolve,{once:true}));
  const data=await window.PunyaData.getVaranasi();
  const temp=document.createElement('template');temp.innerHTML=renderVaranasi(route,data);const root=temp.content.firstElementChild;initial.replaceWith(root);setup(root,data);
 }catch(err){console.error('Varanasi catalogue:',err);initial.insertAdjacentHTML('afterbegin','<p role="status">Interactive catalogue is temporarily unavailable. You can still browse the page and contact Punya Yatra using the WhatsApp link.</p>');}
}
