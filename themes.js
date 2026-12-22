/* Apply saved colours before rendering and keep both homepage URLs in sync. */
(function(){
  'use strict';
  const palettes = ["saffron","maroon","ganga","tulsi","lotus"];
  const modes = ['light','dark'];
  const root = document.documentElement;
  const KEY = 'punya-yatra-appearance-v1';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (_) {}
  const params = new URLSearchParams(location.search);
  const valid = (options, value) => options.includes(value) ? value : null;
  const state = {
    theme: valid(palettes, params.get('theme')) || valid(palettes, saved.theme) || 'saffron',
    mode: valid(modes, params.get('mode')) || valid(modes, saved.mode) || 'light'
  };
  function apply(){
    root.dataset.theme = state.theme;
    root.dataset.mode = state.mode;
    document.querySelectorAll('[data-palette]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.palette===state.theme)));
    document.querySelectorAll('[data-appearance]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.appearance===state.mode)));
    const meta = document.querySelector('meta[name="theme-color"]');
    if(meta){const bg=getComputedStyle(root).getPropertyValue('--bg').trim(); if(bg)meta.content=bg;}
  }
  function save(){
    try { localStorage.setItem(KEY,JSON.stringify(state)); } catch (_) {}
  }
  function share(){
    try{
      const url=new URL(location.href);
      url.searchParams.set('theme',state.theme);
      url.searchParams.set('mode',state.mode);
      history.replaceState(null,'',url);
    }catch(_){}
  }
  root.dataset.theme=state.theme;
  root.dataset.mode=state.mode;
  document.addEventListener('DOMContentLoaded',()=>{
    apply(); save();
    const controls=document.querySelector('.theme-controls');
    if(controls)controls.hidden=false;
    document.querySelectorAll('[data-palette]').forEach(b=>b.addEventListener('click',()=>{
      if(!valid(palettes,b.dataset.palette))return;
      state.theme=b.dataset.palette;apply();save();share();
    }));
    document.querySelectorAll('[data-appearance]').forEach(b=>b.addEventListener('click',()=>{
      if(!valid(modes,b.dataset.appearance))return;
      state.mode=b.dataset.appearance;apply();save();share();
    }));
  });
})();
