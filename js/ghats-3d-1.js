
/* Error bridge is intentionally plain JavaScript so it works even if the 3D module fails to import. */
(function(){
  const showError=function(message,detail){
    if(window.__ghatsReady)return;
    const loader=document.getElementById('loader');
    if(!loader)return;
    loader.style.display='grid';
    loader.querySelector('h2').textContent='3D scene could not start';
    loader.querySelector('.spinner').style.display='none';
    loader.querySelector('p').textContent=message;
    document.getElementById('retry').style.display='inline-flex';
    document.getElementById('photoFallback').style.display='inline-flex';
    if(detail){loader.setAttribute('data-error-details',String(detail).slice(0,240));console.warn('Ghats startup problem:',detail);}
  };
  window.showGhatError=showError;
  window.addEventListener('error',function(e){
    if(window.__ghatsReady)return;
    const detail=e.error?.message||e.message||'JavaScript startup error';
    showError('The 3D scene encountered a startup problem. Try again, or open the photographic Kashi gallery.',detail);
  });
  window.addEventListener('unhandledrejection',function(e){
    if(window.__ghatsReady)return;
    const detail=e.reason?.message||String(e.reason||'Asset loading error');
    showError('The 3D library could not be loaded, or an asset failed. Try again, or view the photo gallery.',detail);
  });
  setTimeout(function(){
    if(!window.__ghatsReady){
      showError('The detailed 3D view is taking too long to load. You can retry or continue with the photo gallery.','3D startup exceeded 30 seconds');
    }
  },30000);
})();
