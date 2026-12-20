'use strict';
const music49=(()=>{
 const key='torrente-cap1-music', song=new Audio();
 song.loop=true; song.preload='none';
 let enabled=true,level=20,unlocked=false,offPage=false,ctx,gain,timer;

 try{
  const prefs=JSON.parse(localStorage.getItem(key));
  if(typeof prefs?.enabled==='boolean')enabled=prefs.enabled;
  if(Number.isFinite(prefs?.level))level=Math.max(0,Math.min(100,prefs.level));
 }catch{}
 function volume(fade=false){
  if(!gain){song.volume=level/100;return}
  const now=ctx.currentTime;
  gain.gain.cancelScheduledValues(now);
  gain.gain.setValueAtTime(fade?0:gain.gain.value,now);
  gain.gain.linearRampToValueAtTime(level/100,now+(fade ? .35 : .05));
 }
 function prepare(){
  if(!song.src){
   if(!window.paquito49)return;
   // A local blob keeps the gain control available when opening index.html offline.
   const raw=atob(window.paquito49),bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   song.src=URL.createObjectURL(new Blob([bytes],{type:'audio/mpeg'}));
   delete window.paquito49;
   try{
    ctx=new (window.AudioContext||window.webkitAudioContext)();
    const node=ctx.createGain();node.connect(ctx.destination);
    ctx.createMediaElementSource(song).connect(node);gain=node;
   }catch{}
   volume();
  }
  if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
 }
 function allowed(){
  return unlocked&&enabled&&level>0&&!document.hidden&&!offPage&&
   !Array.from(document.querySelectorAll('video,audio')).some(media=>!media.paused&&!media.ended&&!media.error);
 }
 function resume(){
  if(!allowed()||!song.paused)return;
  prepare();volume(true);
  song.play().catch(()=>{}); // retry on the next gesture if autoplay was blocked
 }
 function update(){
  clearTimeout(timer);
  if(!allowed()){song.pause();return}
  timer=setTimeout(resume,180);
 }
 function gesture(e){
  if(!e.isTrusted)return;
  unlocked=true;
  if(enabled&&level){prepare();resume()}
 }
 for(const event of ['click','keydown','touchend'])document.addEventListener(event,gesture,false);
 // The music element lives outside the DOM. Only foreground media trigger these handlers.
 for(const type of ['play','playing','pause','ended','error','emptied','abort']){
  document.addEventListener(type,event=>{
   if(event.target instanceof HTMLMediaElement)update();
  },true);
 }
 document.addEventListener('visibilitychange',update);
 window.addEventListener('pagehide',()=>{offPage=true;update()});
 window.addEventListener('pageshow',()=>{offPage=false;update()});
 function controls(host){
  const box=document.createElement('div');box.id='musicOptions';
  box.innerHTML='<label><input type="checkbox"> Música</label><input type="range" min="0" max="100" step="1" aria-label="Volumen de la música"><output></output>';
  const [toggle,slider]=box.querySelectorAll('input'),out=box.querySelector('output');
  toggle.checked=enabled;slider.value=level;out.textContent=level+' %';
  function change(){
   enabled=toggle.checked;level=Number(slider.value);out.textContent=level+' %';
   try{localStorage.setItem(key,JSON.stringify({enabled,level}))}catch{}
   if(enabled&&level&&unlocked)prepare();
   volume();update();resume();
  }
  toggle.onchange=slider.oninput=change;host.append(box);
 }
 return {controls,update};
})();
