(function(){
 'use strict';
 document.documentElement.classList.add('site-ready');
 const nav=document.querySelector('#site-nav');
 const toggle=document.querySelector('.menu-toggle');
 if(toggle&&nav){toggle.hidden=false;toggle.addEventListener('click',()=>{const open=nav.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));});}
 const menus=[...document.querySelectorAll('.nav-group')];
 menus.forEach(menu=>menu.addEventListener('toggle',()=>{if(menu.open)menus.forEach(other=>{if(other!==menu)other.open=false;});}));
 document.addEventListener('click',e=>{if(!e.target.closest('.nav-group'))menus.forEach(m=>m.open=false);});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){menus.filter(m=>m.open).forEach(m=>{m.open=false;m.querySelector('summary')?.focus();});if(nav?.classList.contains('is-open')){nav.classList.remove('is-open');toggle?.setAttribute('aria-expanded','false');toggle?.focus();}}});
 const current=document.body.dataset.page;
 document.querySelectorAll('.primary-nav a').forEach(a=>{if(a.getAttribute('href')===current)a.setAttribute('aria-current','page');});
 const params=new URLSearchParams(location.search);
 const topic=params.get('topic');
 document.querySelectorAll('[data-whatsapp-form]').forEach(form=>{
  if(topic&&topic.length<=180)form.elements.topic.value=topic;
  form.hidden=false;
  form.addEventListener('submit',event=>{
   event.preventDefault();
   const fd=new FormData(form), fields=[['Enquiry',fd.get('topic')],['Preferred date',fd.get('date')],['Location / delivery city',fd.get('location')],['Travellers / guests / quantity',fd.get('count')],['Additional requirements',fd.get('details')]];
   const lines=['Namaste Punya Yatra,',...fields.filter(([,v])=>String(v||'').trim()).map(([label,v])=>label+': '+String(v).trim()),'Page: '+location.origin+current];
   const number=document.querySelector('meta[name="whatsapp-number"]')?.content;
   if(!/^91\d{10}$/.test(number||'')){form.querySelector('[role="status"]').textContent='Please use the WhatsApp contact link above.';return;}
   const href='https://wa.me/'+number+'?text='+encodeURIComponent(lines.join('\n'));
   location.assign(href);
  });
 });
 const search=document.querySelector('[data-site-search]');
 if(search){
  const input=search.querySelector('input'),list=document.querySelector('#search-results'),status=document.querySelector('#search-status');
  let entries=[];
  function draw(){
   const q=input.value.trim().toLocaleLowerCase();list.replaceChildren();
   if(!q){status.textContent='Enter a destination, service or product name.';return;}
   const words=q.split(/\s+/).filter(Boolean);
   const results=entries.filter(r=>r.kind!=='admin'&&r.kind!=='search'&&r.kind!=='sitemap'&&words.every(w=>(r.title+' '+r.description+' '+r.path).toLocaleLowerCase().includes(w))).slice(0,60);
   status.textContent=results.length?results.length+' matching pages':'No matching pages. Try another term or contact us on WhatsApp.';
   for(const r of results){
    if(typeof r.path!=='string'||!/^\/[a-z0-9\/-]*$/.test(r.path))continue;
    const a=document.createElement('a');a.href=r.path;a.className='search-result';
    const h=document.createElement('h3');h.textContent=r.title;
    const p=document.createElement('p');p.textContent=r.description;a.append(h,p);list.append(a);
   }
  }
  search.addEventListener('submit',e=>{e.preventDefault();draw();});input.addEventListener('input',draw);
  input.value=params.get('q')||'';
  PunyaData.getRoutes().then(data=>{entries=data;draw();}).catch(()=>{status.textContent='Search is currently unavailable. Use the website directory or WhatsApp.';});
 }
})();
