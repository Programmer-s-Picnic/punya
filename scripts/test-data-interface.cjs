const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const requests=[];
const context={window:{},URL,document:{currentScript:{src:'https://punyayatra.in/js/data-source.js'}},fetch:async(url,opts)=>{
  const u=new URL(url),p=u.pathname;requests.push({url:u.href,opts});
  if(p.endsWith('enquiries.php'))return {ok:true,status:201,json:async()=>({reference:'PY-TEST',status:'received'})};
  if(p.endsWith('health.php'))return {ok:true,status:200,json:async()=>({database:'connected'})};
  if(p.includes('/includes/'))return {ok:true,status:200,text:async()=>fs.readFileSync(path.join(root,'includes',p.split('/').pop()),'utf8')};
  return {ok:true,status:200,json:async()=>JSON.parse(fs.readFileSync(path.join(root,'godaddy/master',p.split('/').pop()),'utf8'))};
}};
vm.createContext(context);
for(const name of ['data-config.js','data-source.js'])vm.runInContext(fs.readFileSync(path.join(root,'js',name),'utf8'),context);
(async()=>{
  const api=context.window.PunyaData;
  for(const key of Object.keys(context.window.PUNYA_DATA_CONFIG.masterFiles))assert.ok(await api.master(key));
  assert.match(await api.include('header'),/<header/);
  assert.match(await api.include('footer'),/<footer/);
  assert.equal((await api.transactions.health()).database,'connected');
  const data={request_id:'test',name:'Synthetic'};
  assert.equal((await api.transactions.createEnquiry(data)).reference,'PY-TEST');
  assert.equal(requests.at(-1).opts.method,'POST');
  assert.equal(requests.at(-1).opts.body,JSON.stringify(data));
  assert.ok(requests.every(r=>r.opts.cache==='no-store'));
  assert.throws(()=>api.master('unregistered'),/Unknown resource/);
  // Verify changing only the config redirects the same interface.
  const config=context.window.PUNYA_DATA_CONFIG;
  context.window.PUNYA_DATA_CONFIG={...config,masterBase:'https://example.test/new-data/',transactionBase:'https://example.test/transactions/'};
  vm.runInContext(fs.readFileSync(path.join(root,'js/data-source.js'),'utf8'),context);
  await context.window.PunyaData.master('site');
  assert.equal(requests.at(-1).url,'https://example.test/new-data/site.json');
  await context.window.PunyaData.transactions.createEnquiry(data);
  assert.equal(requests.at(-1).url,'https://example.test/transactions/enquiries.php');
  console.log('PASS: 9 master data resources, shared includes, GET health, POST enquiry, source switching and unknown-resource rejection.');
})().catch(e=>{console.error(e);process.exit(1)});
