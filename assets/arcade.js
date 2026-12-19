/* Allocation tune and local tram recording. */
"use strict";
window.Arcade = (() => {
  const sampleRate=24000;
  const tau=Math.PI*2;
  const sine=(f,t)=>Math.sin(tau*f*t);

  // The same five-note tune plays for both groups. A pulse lead over a triangle bass.
  const melody=[
    [0,392,.093],[.102,587.33,.093],[.204,740,.16],[.4,659.26,.088],[.504,880,.34]
  ];
  function jingle(t){
    let value=0;
    for(const [at,f,duration] of melody){
      const u=t-at;
      if(u<0||u>duration)continue;
      const env=Math.min(1,u/.004,(duration-u)/.033)*Math.exp(-2.9*u);
      const lead=sine(f,u)+.33*sine(3*f,u)+.18*sine(5*f,u)+.12*sine(7*f,u);
      value+=env*.152*lead;
    }
    const low=t<.2?196:t<.4?246.94:t<.504?220:293.66;
    const u=t-(t<.2?0:t<.4?.2:t<.504?.4:.504);
    const end=t<.2 ? .2 : t<.4 ? .4 : t<.504 ? .504 : .87;
    const envelope=Math.max(0,Math.min(1,u/.005,(end-t)/.037));
    return value+.092*envelope*(sine(low,u)-sine(3*low,u)/9);
  }
  function samples(){
    const pcm=new Float32Array(Math.floor(sampleRate*.88));
    for(let i=0;i<pcm.length;i++){
      const fade=Math.min(1,(pcm.length-i)/480);
      const v=jingle(i/sampleRate);
      pcm[i]=Math.round(v*255)/255*fade;
    }
    return pcm;
  }
  function sound(button,tram){
    const Context=window.AudioContext||window.webkitAudioContext;
    const preference="gp-game-muted";
    let context,playing,muted=false;
    let jingleBuffer;
    try{muted=localStorage.getItem(preference)==="yes"}catch{}
    function update(){
      button.title=muted?"Unmute sound effects":"Mute sound effects";
      button.setAttribute("aria-label",button.title);
      button.setAttribute("aria-pressed",String(muted));
      button.querySelector("span").textContent=muted?"Unmute":"Mute";
    }
    function stop(){
      if(!tram.paused)tram.pause();
      if(!playing)return;
      try{playing.stop()}catch{}
      playing=null;
    }
    // Unlock only during a deliberate user action.
    function ready(){
      if(!Context||muted)return false;
      try{
        if(!context||context.state==="closed")context=new Context();
        if(context.state!=="running")context.resume().catch(()=>{});
        return true;
      }catch{return false}
    }
    function play(effect){
      if(muted)return;
      stop();
      if(effect==="bell"){
        // The local WAV contains exactly the opening two seconds of the recording.
        try{
          tram.currentTime=0;
          tram.volume=.72;
          tram.play().catch(()=>{});
        }catch{}
        return;
      }
      if(!ready())return;
      try{
        if(!jingleBuffer){
          const pcm=samples();
          jingleBuffer=context.createBuffer(1,pcm.length,sampleRate);
          jingleBuffer.getChannelData(0).set(pcm);
        }
        const source=context.createBufferSource();
        source.buffer=jingleBuffer;
        source.connect(context.destination);
        source.onended=()=>{source.disconnect();if(source===playing)playing=null};
        playing=source;
        source.start();
      }catch{ /* Allocation still works without an audio output. */ }
    }
    button.addEventListener("click",()=>{
      muted=!muted;
      if(muted)stop();else ready();
      update();
      try{localStorage.setItem(preference,muted?"yes":"no")}catch{}
    });
    button.hidden=!Context&&!tram.play;
    update();
    return {play,stop};
  }

  return {sound};
})();
