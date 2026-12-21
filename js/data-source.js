/* Public fetch contract. Pages consume logical operation names, never storage URLs. */
(()=>{
  'use strict';
  const config=window.PUNYA_DATA_CONFIG;
  if(!config)throw Error('Punya data configuration must load first');
  const repositoryRoot=new URL('../',document.currentScript.src);
  const resolveBase=value=>new URL(String(value).replace(/\/?$/,'/'),repositoryRoot);
  const masterBase=resolveBase(config.masterBase);
  const transactionBase=resolveBase(config.transactionBase);
  const includesBase=resolveBase(config.includesBase);
  const registered=(mapping,key)=>{
    if(!Object.prototype.hasOwnProperty.call(mapping,key))throw Error('Unknown resource: '+key);
    return mapping[key];
  };
  class PunyaDataError extends Error{
    constructor(message,status=0){super(message);this.name='PunyaDataError';this.status=status;}
  }
  async function request(url,{method='GET',body,format='json',signal}={}){
    const options={method,credentials:'omit',cache:'no-store',headers:{Accept:format==='json'?'application/json':'text/html'},signal};
    if(body!==undefined){options.headers['Content-Type']='application/json';options.body=JSON.stringify(body);}
    let response;
    try{response=await fetch(url,options);}catch(error){throw new PunyaDataError('Unable to reach data source');}
    if(!response.ok)throw new PunyaDataError('Data request failed',response.status);
    try{return format==='json'?await response.json():await response.text();}
    catch(error){throw new PunyaDataError('Invalid source response',response.status);}
  }
  const master=(key,options={})=>request(new URL(registered(config.masterFiles,key),masterBase),{signal:options.signal});
  const include=(name,options={})=>{
    const path=registered({header:'header.html',footer:'footer.html'},name);
    return request(new URL(path,includesBase),{format:'text',signal:options.signal});
  };
  const transaction=(operation,{method='GET',body,signal}={})=>request(new URL(registered(config.transactionEndpoints,operation),transactionBase),{method,body,signal});
  const transactions=Object.freeze({
    health:options=>transaction('health',{signal:options?.signal}),
    createEnquiry:(payload,options)=>transaction('createEnquiry',{method:'POST',body:payload,signal:options?.signal})
  });
  window.PunyaData=Object.freeze({master,include,transactions,PunyaDataError});
})();
