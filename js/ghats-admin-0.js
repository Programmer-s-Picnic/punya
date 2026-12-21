
(function(){
const $=x=>document.getElementById(x);let data=null,active=0;
const safeUrl=x=>{try{const u=new URL(x,location.href);return ['https:','http:'].includes(u.protocol)||u.pathname.includes('/assets/images/')?u.href:''}catch{return ''}};
async function load(){
 const res=await fetch('https://cserver.learnwithchampak.live/punya/master/places.json',{cache:'no-store'});if(!res.ok)throw Error('Unable to read published data');
 data=await res.json();active=0;draw();
}
function draw(){
 $('records').replaceChildren();
 data.places.forEach((p,i)=>{if(!$('filter').value||p.name.toLowerCase().includes($('filter').value.toLowerCase())){const b=document.createElement('button');b.textContent=(i+1)+'. '+p.name;b.classList.toggle('active',i===active);b.onclick=()=>{apply();active=i;draw()};$('records').append(b)}});
 const p=data.places[active];$('editing').textContent='Edit '+p.name;
 for(const id of ['name','hi','source'])$(id).value=p[id]||'';
 $('lat').value=p.lat??'';$('lng').value=p.lng??'';$('summaryText').value=p.summary||'';$('features').value=p.whatToSee||'';
 $('photos').replaceChildren();
 p.photos.forEach(x=>addRow(x));
 stats();$('result').textContent='';
}
function addRow(p={}){
 const row=document.createElement('div');row.style.cssText='border:1px solid #ffffff22;border-radius:9px;padding:8px;margin:9px 0';
 for(const field of ['url','caption','credit','source','license']){
  const label=document.createElement('label');label.textContent=field;
  const input=document.createElement('input');input.dataset.field=field;input.value=p[field]||'';label.append(input);row.append(label);
 }
 const approved=document.createElement('label');approved.textContent='Image subject verified';
 const cb=document.createElement('input');cb.type='checkbox';cb.dataset.field='verifiedSubject';cb.checked=p.verifiedSubject===true;cb.style.width='auto';approved.append(cb);row.append(approved);
 const del=document.createElement('button');del.textContent='Delete photograph';del.className='button';del.onclick=()=>row.remove();row.append(del);$('photos').append(row);
}
function apply(){
 const p=data.places[active];
 p.name=$('name').value.trim();p.hi=$('hi').value.trim();p.source=$('source').value.trim();
 p.summary=$('summaryText').value.trim();p.whatToSee=$('features').value.trim();
 const lat=$('lat').value,lng=$('lng').value;p.lat=lat===''?null:Number(lat);p.lng=lng===''?null:Number(lng);
 p.positionQuality=p.lat!==null&&p.lng!==null?'mapped-reference':'awaiting-confirmation';
 p.photos=[...$('photos').children].map(el=>{
  const o={};el.querySelectorAll('input').forEach(inp=>{o[inp.dataset.field]=inp.type==='checkbox'?inp.checked:inp.value.trim()});return o;
 }).filter(p=>p.url);
 $('result').textContent='Draft updated locally';stats();
}
function stats(){
 const geoc=data.places.filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lng)).length,photos=data.places.reduce((n,p)=>n+p.photos.length,0);
 $('summary').textContent=data.places.length+' major stops; '+geoc+' positioned; '+photos+' curated image records; '+data.traditionalGhats.length+' traditional ghat names.';
}
function validate(){
 if(!data||!data.places.length)throw Error('Empty data.');
 const ids=new Set();
 for(const p of data.places){
  if(!p.name||!p.id||ids.has(p.id))throw Error('Every place must have a unique ID and a name.');
  ids.add(p.id);
  if((p.lat===null)!==(p.lng===null))throw Error('Latitude and longitude must both be set or both blank for '+p.name);
  if(p.lat!==null&&!(p.lat>=24.8&&p.lat<=25.8&&p.lng>=82.5&&p.lng<=83.5))throw Error('Coordinates outside the Varanasi region for '+p.name);
  if(!safeUrl(p.source))throw Error('Missing valid source link for '+p.name);
  for(const im of p.photos){
   if(!im.url||!im.caption||!im.credit||!im.source||!im.license)throw Error('Photo metadata incomplete for '+p.name);
   if(!safeUrl(im.url)||!safeUrl(im.source))throw Error('Unsafe or invalid image URL for '+p.name);
  }
 }
 if(data.traditionalGhats.length!==84)throw Error('Expected traditional 84-ghat directory.');
 return true;
}
$('save').onclick=()=>{apply();draw()};
$('addPhoto').onclick=()=>addRow({});
$('filter').oninput=()=>{$('records').replaceChildren();data.places.forEach((p,i)=>{if(p.name.toLowerCase().includes($('filter').value.toLowerCase())){const b=document.createElement('button');b.textContent=(i+1)+'. '+p.name;b.onclick=()=>{apply();active=i;draw()};$('records').append(b)}})};
$('export').onclick=()=>{try{apply();validate();const out=JSON.stringify(data,null,2)+'\n';const blob=new Blob([out],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='punya-ghats-v2-reviewed-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);$('result').textContent='Draft JSON exported. Review and commit before publication.'}catch(err){$('result').textContent='Validation error: '+err.message;$('result').className='danger'}};
$('import').onchange=async e=>{try{const txt=await e.target.files[0].text();const obj=JSON.parse(txt);if(!Array.isArray(obj.places)||!Array.isArray(obj.traditionalGhats))throw Error('Incorrect JSON structure');data=obj;active=0;validate();draw()}catch(err){$('summary').textContent='Import failed: '+err.message}};
$('reset').onclick=()=>load().catch(e=>$('summary').textContent=e.message);
load().catch(e=>$('summary').textContent=e.message);
})();
