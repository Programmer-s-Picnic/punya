/* GoDaddy is the authoritative master-data and transaction host. */
(()=>{
  'use strict';
  const base='https://cserver.learnwithchampak.live/punya/';
  const scripts=(document.currentScript.dataset.scripts||'').split(',').filter(Boolean);
  const root=document.body.dataset.root||'./', page=document.body.dataset.page;
  const request=async name=>{
    const r=await fetch(base+'master/'+name+'.json',{cache:'no-store',credentials:'omit'});
    if(!r.ok) throw Error('Master data unavailable');
    return r.json();
  };
  window.Punya={base,request};
  const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
  const safeUrl=(value,kind)=>{
    const u=new URL(value,location.href);
    if(u.protocol!=='https:' && !(location.protocol==='http:'&&u.origin===location.origin))throw Error('Invalid URL');
    if(kind==='image'&&u.origin!==location.origin)throw Error('Invalid image origin');
    return u.href;
  };
  // Rich itinerary markup is limited to a small allowlist. No executable HTML or event handlers.
  const fragment=markup=>{
    const t=document.createElement('template');t.innerHTML=String(markup);
    const allowed=new Set(['ARTICLE','DIV','IMG','SPAN','H3','H4','H5','P','DETAILS','SUMMARY','UL','LI','B','STRONG','A']);
    for(const e of [...t.content.querySelectorAll('*')]){
      if(!allowed.has(e.tagName)){e.remove();continue;}
      for(const a of [...e.attributes]){
        if(!['class','alt','src','href','open','target','rel'].includes(a.name))e.removeAttribute(a.name);
        else if(a.name==='href'||a.name==='src'){try{e.setAttribute(a.name,safeUrl(a.value,a.name==='src'?'image':'link'))}catch{e.removeAttribute(a.name)}}
      }
      if(e.tagName==='A'&&e.target==='_blank')e.rel='noopener noreferrer';
    }
    return t.content;
  };
  const loadScript=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.body.append(s)});
  const status=message=>{const e=el('p',message);e.setAttribute('role','alert');document.querySelector('main')?.prepend(e)};
  async function boot(){
    if(page==='book'){
      const [choices,settings]=await Promise.all([request('booking-options'),request('site')]);
      window.Punya.settings=settings;
      const tour=document.querySelector('#tour'),hotel=document.querySelector('#hotel');
      tour.replaceChildren();
      for(const group of choices.groups){const g=el('optgroup');g.label=group.label;for(const name of group.options){const o=el('option',name);o.value=name;g.append(o)}tour.append(g)}
      for(const name of choices.hotels){const o=el('option',name);o.value=name;hotel.append(o)}
      const wanted=new URLSearchParams(location.search).get('tour');if(wanted&&[...tour.options].some(o=>o.value===wanted))tour.value=wanted;
      document.querySelector('#bookingForm button[type=submit]').disabled=false;
    }else if(page==='tours'){
      const d=await request('tours'),host=document.querySelector('[data-master=tours]');host.replaceChildren(...d.items.map(x=>fragment(x.html)));
    }else if(page==='stories'){
      const d=await request('stories'),host=document.querySelector('[data-master=stories]');host.replaceChildren(...d.items.map(x=>fragment(x.html)));document.querySelector('.story-links').replaceChildren(...d.links.map(x=>fragment(x.html)));
    }else if(page==='gallery'){
      const d=await request('gallery'),host=document.querySelector('[data-master=gallery]'),tiles=document.querySelector('[data-gallery-tiles]');
      if(!d.items.length)throw Error('Gallery empty');
      d.items.forEach((x,i)=>{
        const article=el('article',undefined,'gallery-frame'+(i===0?' active':''));
        const img=el('img');img.src=safeUrl(x.image,'image');img.alt=x.alt;
        const cap=el('div',undefined,'gallery-caption');cap.append(el('span',x.category),el('h2',x.title),el('p',x.description));
        article.append(img,cap);host.insertBefore(article,host.querySelector('.gallery-control'));
        const tile=el('button',undefined,'gallery-tile');tile.type='button';tile.append(img.cloneNode(),el('span',x.title));tiles.append(tile);
      });
    }else if(page==='home'){
      const d=await request('services'),host=document.querySelector('[data-master=services]');host.replaceChildren();
      for(const x of d.items){const card=el('article',undefined,'booking-tour');const copy=el('div',undefined,'tour-copy');copy.append(el('h3',x.title));const a=el('a','Request details →','tour-book-link');a.href=root+'book/?tour='+encodeURIComponent(x.booking_option);card.append(copy,a);host.append(card)}
    }
    for(const s of scripts)await loadScript(s);
  }
  boot().catch(()=>{status('This section is temporarily unavailable. Please try again later. No booking has been submitted.');});
})();
