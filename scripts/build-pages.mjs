import {renderVaranasi} from '../assets/js/varanasi-render.mjs';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFileSync(resolve(root,p),'utf8');
const write=(p,s)=>{const dest=resolve(root,p);mkdirSync(dirname(dest),{recursive:true});writeFileSync(dest,s,'utf8');};
function escapeHTML(s){return String(s??"").replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;")}
function waURL(cfg, title, path){const text=`Namaste Punya Yatra,\nI would like to enquire about ${title}.\nPage: ${cfg.siteUrl}${path}`;return `https://wa.me/${cfg.whatsapp.number}?text=${encodeURIComponent(text)}`}
function navLink(path,title,cls=""){return `<a${cls?` class="${cls}"`:""} href="${escapeHTML(path)}">${escapeHTML(title)}</a>`}
function chat(cfg,route,label="Enquire on WhatsApp",cls="btn wa-btn"){return `<a class="${cls}" target="_blank" rel="noopener noreferrer" href="${escapeHTML(waURL(cfg,route.title,route.path))}">${escapeHTML(label)}</a>`}
function detailsURL(r){let k={tour:"tour",ritual:"anusthan",event:"event",travel:"travel-service"}[r.kind];if(r.path.startsWith("/katha/"))k="katha";else if(r.path.startsWith("/sanskar/"))k="sanskar";else if(r.path.startsWith("/online-puja/"))k="online-puja";if(r.kind==="product")return `/shop/product/?topic=${encodeURIComponent(r.title)}`;return `/book/${k?k+"/":""}?topic=${encodeURIComponent(r.title)}`}
function fillTemplate(html,cfg,route){return html.replaceAll("{{WHATSAPP}}",escapeHTML(waURL(cfg,route.title,route.path))).replaceAll("{{PHONE}}",escapeHTML(cfg.whatsapp.display))}
function renderForm(r,cfg){
 const kind=r.kind, location=kind==="product"?"Delivery city / country":kind==="tour"||kind==="travel"?"Destination / pickup city":"Location / city", count=kind==="product"?"Items & quantities":kind==="tour"||kind==="travel"?"Travellers":kind==="event"?"Expected guests":"Participants (if applicable)";
 return `<section class="enquiry-card"><h2>Prepare your WhatsApp enquiry</h2><form class="enquiry-form" data-whatsapp-form hidden><label>Service or product<input name="topic" maxlength="180" required value="${escapeHTML(r.path==="/book/"||r.path==="/contact/"?"":r.title)}" placeholder="What would you like to arrange?"></label><div class="field-row"><label>Preferred date (optional)<input name="date" type="date"></label><label>${location} (optional)<input name="location" maxlength="100" placeholder="City or destination"></label></div><label>${count} (optional)<input name="count" maxlength="100" placeholder="e.g. 4 people or 2 items"></label><label>Additional requirements (optional)<textarea name="details" maxlength="800" placeholder="Tell us what you need. Please do not include sensitive information."></textarea></label><p>This opens a pre-filled WhatsApp message. Review it before sending. Nothing is submitted to this website.</p><button class="btn wa-btn" type="submit">Continue to WhatsApp</button><p role="status"></p></form><noscript><p>Use the WhatsApp link above to message the team directly.</p></noscript></section>`
}
function arrangementList(kind){
 return ({tour:["Preferred destination or itinerary","Travel dates and number of travellers","Accommodation, transport and sightseeing preferences"],ritual:["Name of the ceremony or Paath","Preferred date, city and participation mode","Priests, materials and other arrangements required"],event:["Event type, dates and city","Expected guests and venue preference","Decoration, catering, accommodation and other requirements"],travel:["Type of service and destination","Travel date, pickup point and travellers","Vehicle, stay, guide or experience preferences"],product:["Product name and quantity","Delivery city or country","Required specifications, availability and price"],account:["Type of enquiry or support required","Your existing booking or order reference, if available","Any changes or clarification you need"],booking:["Service or product you are interested in","Preferred date, location and requirements","Request an itemized quotation or availability"]})[kind]||["The service or information you need","Your preferred dates and location, if relevant","Any additional requirements"]
}
function breadcrumb(r,lookup){
 if(r.path==="/")return "";
 const chain=[];let p=r.parent;while(p){const item=lookup.get(p);if(!item)break;chain.unshift(item);p=item.parent;}
 return `<nav class="breadcrumbs wrap" aria-label="Breadcrumb"><ol>${chain.map(x=>`<li>${navLink(x.path,x.title)}</li>`).join("")}<li aria-current="page">${escapeHTML(r.title)}</li></ol></nav>`;
}
function card(r,cfg){
 return `<article class="directory-card"><h3>${navLink(r.path,r.title)}</h3><p>${escapeHTML(r.description)}</p><div class="card-actions">${navLink(r.path,"Explore →","explore")}${["tour","ritual","event","travel","product","booking","account"].includes(r.kind)?chat(cfg,r,"WhatsApp","enquire-link"):""}</div></article>`;
}
function directory(items,cfg,title="Explore options"){if(!items.length)return "";return `<section class="section wrap page-body"><h2>${escapeHTML(title)}</h2><div class="directory-grid">${items.map(r=>card(r,cfg)).join("")}</div></section>`;}
function homepage(routes,cfg,templates){
 const lookup=new Map(routes.map(r=>[r.path,r]));
 const services=["/tours/","/puja/","/katha/","/anusthan/","/events/","/shop/","/navratri/","/mela/","/gaya-shraddh/","/sanskar/mundan/","/sanskar/upanayan/","/sanskar/annaprashan/","/online-puja/","/shop/gemstones/","/travel-services/"].map(p=>lookup.get(p));
 const features=[["/varanasi-tour/","Varanasi Tours","Discover the ghats, temples and heritage of Varanasi.","/media/temple.jpeg"],["/travel-services/ganga-aarti/","Ganga Aarti & River Experiences","Discuss a boat ride, cruise and Ganga Aarti arrangements.","/media/river.jpeg"],["/stories/","Stories of Kashi","Explore the history and living traditions of the sacred city.","/media/heritage.jpeg"]];
 const cards=features.map(([p,t,d,img])=>`<article class="tile"><a href="${p}"><img src="${img}" alt="${escapeHTML(t)}" loading="lazy"></a><div class="in"><h3>${navLink(p,t)}</h3><p>${escapeHTML(d)}</p>${navLink(p,"Explore →","explore")}${chat(cfg,lookup.get(p),"Enquire on WhatsApp","enquire-link")}</div></article>`).join("");
 return fillTemplate(templates.hero,cfg,lookup.get("/"))+`<section class="section wrap" id="services"><div class="section-title"><h2>Our services</h2><p>Discover spiritual journeys, religious services, travel and celebrations. Discuss your arrangements directly with our team.</p></div><div class="directory-grid">${services.map(r=>card(r,cfg)).join("")}</div></section><section class="section wrap" id="experiences"><div class="section-title"><h2>Experience Kashi</h2></div><div class="feature-grid">${cards}</div></section><section class="section wrap"><div class="info-card"><h2>Plan your journey</h2><p>Share your dates, destination, group size and preferences. We will work with you on the details over WhatsApp.</p><div class="actions">${navLink("/book/","Prepare an enquiry","btn")}${chat(cfg,lookup.get("/book/"),"Chat with our team")}</div></div></section>`
}
function sitemap(routes,cfg){
 const pub=routes.filter(r=>r.kind!=="admin"&&r.path!=="/"&&r.path!=="/sitemap/");
 const roots=pub.filter(r=>r.parent==="/");
 return `<section class="section wrap page-body">${roots.map(root=>{const children=pub.filter(r=>r.path.startsWith(root.path)&&r.path!==root.path);return `<section class="sitemap-group"><h2>${navLink(root.path,root.title)}</h2>${children.length?`<ul class="sitemap-list">${children.map(x=>`<li>${navLink(x.path,x.title)}</li>`).join("")}</ul>`:""}</section>`}).join("")}</section>`
}
function faq(){
 return `<section class="section wrap page-body"><div class="faq-list">${[["How do I book a service?","Open the service page and choose WhatsApp. Our team will discuss the requirements, availability and quotation with you."],["Can I customize a tour?","Yes. Share your destinations, dates, number of travellers, hotel and transportation preferences using the tour enquiry form."],["How can I find the price of a ceremony or product?","Use the WhatsApp enquiry link for the relevant service or product. The team will confirm price and availability."],["Can I pay on the website?","No. The website does not currently process payments. Payment terms will be arranged with the team directly."],["Do I need to create an account?","No account is required for a WhatsApp enquiry."],["How can I track a booking or order?","Use the customer support or booking status enquiry page to contact the team."]].map(([q,a])=>`<details><summary>${escapeHTML(q)}</summary><p>${escapeHTML(a)}</p></details>`).join("")}</div></section>`
}
function routeMain(r,routes,cfg,templates){
 const lookup=new Map(routes.map(x=>[x.path,x])),children=routes.filter(x=>x.parent===r.path);
 if(r.path==="/")return homepage(routes,cfg,templates);
 if(r.varanasiView)return renderVaranasi(r,templates.varanasi);
 if(r.kind==="admin")return breadcrumb(r,lookup)+`<section class="page-hero"><div class="wrap"><h1>${escapeHTML(r.title)}</h1><p>${escapeHTML(r.description)}</p>${navLink("/","Return to website","btn")}</div></section>${r.path==="/admin/"?directory(children.filter(c=>c.kind==="admin"),cfg,"Administration modules"):""}`;
 const isDirect= !["story","gallery","search","sitemap","info"].includes(r.kind);
 let html=breadcrumb(r,lookup)+`<section class="page-hero"><div class="wrap"><div class="eyebrow">पुण्य यात्रा</div><h1>${escapeHTML(r.title)}</h1><p>${escapeHTML(r.description)}</p><div class="actions">${chat(cfg,r,r.kind==="product"?"Request price on WhatsApp":r.kind==="contact"?"Chat on WhatsApp":"Enquire on WhatsApp")}${isDirect&&!r.form?navLink(detailsURL(r),"Add enquiry details","btn out"):r.kind==="tour"&&r.form?"":""}</div>${r.carousel?`<div class="hero" style="padding:0;background:none">${templates.carousel}</div>`:""}</div></section>`;
 if(["/tours/","/tours/destinations/uttar-pradesh/kashi/","/tours/religious/kashi/","/tours/packages/","/tours/custom-tour/","/gallery/kashi/"].includes(r.path))html+=`<section class="section wrap page-body"><div class="info-card"><h2>Explore our Varanasi tour guide</h2><p>Suggested itineraries, destination directory, interactive map and a custom WhatsApp tour builder.</p>${navLink("/varanasi-tour/","Explore Varanasi tours","btn")}</div></section>`;
 if(r.kind==="search")return html+`<section class="section wrap page-body"><form class="search-form" data-site-search action="/search/" method="get"><input name="q" aria-label="Search Punya Yatra" placeholder="Search destinations, services or products"><button class="btn" type="submit">Search</button></form><p id="search-status" class="status-message" role="status">Loading directory…</p><div id="search-results" class="search-results"></div><noscript>${navLink("/sitemap/","Browse the website directory","explore")}</noscript></section>`;
 if(r.kind==="sitemap")return html+sitemap(routes,cfg);
 if(r.path==="/faq/")return html+faq();
 if(r.kind==="gallery"&&(r.path==="/gallery/"||r.path==="/gallery/kashi/")){
   html+=`<section class="section wrap page-body"><h2>Kashi in photographs</h2><div class="feature-grid">${[["temple.jpeg","Sacred Kashi"],["river.jpeg","By the sacred Ganga"],["heritage.jpeg","Timeless Varanasi"],["night.jpeg","Kashi after dusk"],["ganga.jpeg","The Ganga riverfront"]].map(([img,t])=>`<article class="tile"><img src="/media/${img}" alt="${escapeHTML(t)}" loading="lazy"><div class="in"><h3>${escapeHTML(t)}</h3></div></article>`).join("")}</div></section>`
 }
 if(children.length&&!r.form)html+=directory(children,cfg,r.kind==="account"?"Customer support topics":"Explore "+r.title);
 if(r.form||r.kind==="contact"||r.kind==="booking"&&!children.length){
   html+=`<section class="section wrap page-body"><div class="contact-panel"><div class="info-card"><h2>Connect with our team</h2><p>WhatsApp number</p><p class="phone-number">${escapeHTML(cfg.whatsapp.display)}</p><ul>${arrangementList(r.kind).map(x=>`<li>${escapeHTML(x)}</li>`).join("")}</ul>${chat(cfg,r,"Open WhatsApp")}</div>${renderForm(r,cfg)}</div></section>`
 }else if(!children.length&&!["info","story","gallery"].includes(r.kind)){
   html+=`<section class="section wrap page-body"><div class="info-card"><h2>How can we help?</h2><p>Share your requirements with us on WhatsApp for availability, arrangements and an individual quotation.</p><ul>${arrangementList(r.kind).map(x=>`<li>${escapeHTML(x)}</li>`).join("")}</ul><div class="actions">${chat(cfg,r)}${navLink(detailsURL(r),"Prepare an enquiry","btn out")}</div></div></section>`
 }else if((r.kind==="story"||r.kind==="gallery")&&!children.length&&r.path!=="/gallery/kashi/"){
   html+=`<section class="section wrap page-body"><div class="info-card"><h2>${r.kind==="gallery"?"View service photographs":"Discover Kashi"}</h2><p>${r.kind==="gallery"?"Ask our team for photographs and videos relevant to the service you are considering.":"Explore the sacred city's destinations and discuss a customized visit."}</p><div class="actions">${navLink("/gallery/kashi/","Kashi photo gallery","btn out")}${chat(cfg,r)}</div></div></section>`
 }
 if(children.length&&r.form)html+=directory(children,cfg,r.kind==="account"?"Customer support topics":"Explore "+r.title);
 return html;
}
function renderPage(r,routes,cfg,templates){
 const pageTitle=r.path==="/"?"Punya Yatra | Sacred journeys and spiritual traditions":`${r.title} | Punya Yatra`;
 return `<!doctype html>
<html lang="en" data-theme="saffron" data-mode="light"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><meta name="theme-color" content="#fff8e8"><meta name="whatsapp-number" content="${escapeHTML(cfg.whatsapp.number)}"><title>${escapeHTML(pageTitle)}</title><meta name="description" content="${escapeHTML(r.description)}"><link rel="canonical" href="${escapeHTML(cfg.siteUrl+r.path)}"><link rel="icon" href="/media/favicon.png"><link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/themes.css"><link rel="stylesheet" href="/assets/css/phase-one.css?v=${escapeHTML(cfg.version)}"><script src="/themes.js"></script>${r.varanasiView?'<link rel="stylesheet" href="/assets/css/varanasi-tour.css?v=20261229">':""}</head><body class="tradition theme-home phase-one" data-page="${escapeHTML(r.path)}">${fillTemplate(templates.header,cfg,r)}<main id="main">${routeMain(r,routes,cfg,templates)}</main>${fillTemplate(templates.footer,cfg,r)}${r.kind==="admin"?"":chat(cfg,r,"WhatsApp","btn wa-btn whatsapp-float")}<script src="/preview.js" defer></script><script src="/assets/js/data.js?v=${r.varanasiView?"varanasi-20261229":escapeHTML(cfg.version)}" defer></script><script src="/assets/js/site.js?v=${escapeHTML(cfg.version)}" defer></script>${r.varanasiView?'<script type="module" src="/assets/js/varanasi-tour.mjs?v=20261229"></script>':""}</body></html>\n`;
}
const routes=JSON.parse(read('data/routes.json')),cfg=JSON.parse(read('config/app.json'));
const templates=Object.fromEntries(['header','footer','hero','carousel'].map(k=>[k,read('components/'+k+'.html')]));
templates.varanasi=JSON.parse(read('data/varanasi.json'));
for(const r of routes)write(r.path==='/'?'index.html':r.path.slice(1)+'index.html',renderPage(r,routes,cfg,templates));
write('design-2/index.html',renderPage(routes.find(r=>r.path==='/'),routes,cfg,templates));
const notFound={path:'/404/',title:'Page not found',description:'Find the service you need or return to the homepage.',kind:'info',parent:'/'};
write('404.html',renderPage(notFound,routes,cfg,templates));
console.log('Generated '+routes.length+' folder pages plus the Design 2 alias and 404.');
