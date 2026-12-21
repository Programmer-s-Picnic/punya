(()=>{
  const tour=document.getElementById("tour");
  if(tour){const requested=new URLSearchParams(location.search).get("tour");if(requested&&[...tour.options].some(option=>option.value===requested))tour.value=requested}
  const form=document.getElementById("bookingForm");
  if(form){
    let pending=null;
    const status=document.getElementById("bookingStatus"), follow=document.getElementById("bookingWhatsApp"),button=form.querySelector('button[type="submit"]');
    form.addEventListener("input",()=>{pending=null;follow.hidden=true;});
    form.addEventListener("submit",async event=>{
      event.preventDefault();if(!form.reportValidity())return;
      const val=id=>document.getElementById(id).value.trim();
      const payload={tour:val("tour"),name:val("name"),phone:val("phone"),date:val("date"),travellers:Number(val("travellers")),hotel:val("hotel"),pickup:val("pickup")};
      pending=pending||crypto.randomUUID();payload.request_id=pending;
      button.disabled=true;follow.hidden=true;status.textContent="Submitting enquiry…";
      try{
        const r=await fetch(Punya.base+"api/enquiries.php",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload),credentials:"omit"});
        const data=await r.json();if(!r.ok||!data.reference)throw Error(data.error||"Unable to submit");
        status.textContent="Enquiry received. Reference: "+data.reference+". Your booking is not yet confirmed.";
        const message="Namaste. My Punya Yatra enquiry reference is "+data.reference+". Please confirm availability and quotation.";
        follow.href="https://wa.me/"+Punya.settings.whatsapp+"?text="+encodeURIComponent(message);follow.hidden=false;
      }catch(err){status.textContent="Enquiry could not be confirmed. Please retry; the original request ID will be reused.";}
      finally{button.disabled=false;}
    });
  }
  const slider=document.querySelector("[data-slider]");
  if(slider){const slides=[...slider.querySelectorAll(".story-slide")],dots=slider.querySelector(".slide-dots"),pause=slider.querySelector(".slide-pause");let current=0,paused=false,timer,startX=0;slides.forEach((_,index)=>{const dot=document.createElement("button");dot.type="button";dot.setAttribute("aria-label",`Show story ${index+1}`);dot.addEventListener("click",()=>show(index,true));dots.append(dot)});const dotButtons=[...dots.children];function show(index,restart=false){current=(index+slides.length)%slides.length;slides.forEach((slide,i)=>slide.classList.toggle("active",i===current));dotButtons.forEach((dot,i)=>{dot.classList.toggle("active",i===current);dot.setAttribute("aria-current",i===current?"true":"false")});if(restart)schedule()}function schedule(){clearInterval(timer);if(!paused&&!matchMedia("(prefers-reduced-motion: reduce)").matches)timer=setInterval(()=>show(current+1),6500)}slider.querySelector(".next").addEventListener("click",()=>show(current+1,true));slider.querySelector(".prev").addEventListener("click",()=>show(current-1,true));pause.addEventListener("click",()=>{paused=!paused;pause.textContent=paused?"Play":"Pause";pause.setAttribute("aria-pressed",String(paused));schedule()});slider.addEventListener("mouseenter",()=>clearInterval(timer));slider.addEventListener("mouseleave",schedule);slider.addEventListener("touchstart",event=>startX=event.changedTouches[0].clientX,{passive:true});slider.addEventListener("touchend",event=>{const delta=event.changedTouches[0].clientX-startX;if(Math.abs(delta)>45)show(current+(delta<0?1:-1),true)},{passive:true});document.addEventListener("visibilitychange",()=>document.hidden?clearInterval(timer):schedule());show(0);schedule()}
  const audio=document.getElementById("journeyMusic"),musicButton=document.querySelector(".music-toggle");if(audio&&musicButton){audio.volume=.42;const label=musicButton.querySelector(".music-label"),setState=playing=>{musicButton.setAttribute("aria-pressed",String(playing));label.textContent=playing?"Pause Bhairavi":"Play Bhairavi"};musicButton.addEventListener("click",async()=>{if(audio.paused){try{await audio.play();setState(true)}catch(error){setState(false)}}else{audio.pause();setState(false)}});audio.addEventListener("pause",()=>setState(false));audio.addEventListener("play",()=>setState(true))}
})();
