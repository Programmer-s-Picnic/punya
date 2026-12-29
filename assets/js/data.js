/* All application catalogue reads use this interface. Phase 1 is read-only. */
(function(){
 'use strict';
 let configPromise, cache=new Map();
 async function json(url){const response=await fetch(url,{headers:{Accept:'application/json'}});if(!response.ok)throw new Error('Unable to load '+url+' ('+response.status+')');return response.json();}
 function getConfiguration(){return configPromise||(configPromise=json('/config/app.json').catch(e=>{configPromise=null;throw e;}));}
 async function read(key){
  const cfg=await getConfiguration(),endpoint=cfg.data.endpoints[key];
  if(!endpoint)throw new Error('Unknown data source: '+key);
  const base=cfg.data.source==='api'?cfg.data.apiBase:cfg.data.jsonBase;
  const url=new URL(endpoint,new URL(base,location.origin)).href;
  if(!cache.has(url))cache.set(url,json(url).catch(e=>{cache.delete(url);throw e;}));
  return cache.get(url);
 }
 const api={getConfiguration,getRoutes:()=>read('routes'),getCategories:()=>read('categories'),getDestinations:()=>read('destinations'),getTours:()=>read('tours'),getServices:()=>read('services'),getProducts:()=>read('products'),getPackages:()=>read('packages'),getVaranasi:()=>read('varanasi')};
 window.PunyaData=Object.freeze(api);
})();
