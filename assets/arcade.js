/* Pixel token, allocation tune and local tram recording. */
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
    // Unlock only during a deliberate user action, including the start of a toss.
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
    return {play,stop,ready};
  }

  // Token faces are 35 pixels wide. The cylinder edge stays visible during rotation.
  const palette={
    k:"#171832",d:"#ac491e",o:"#ea8125",y:"#ffcb39",l:"#fff185",w:"#fffde5",
    b:"#253fc8",a:"#74baff",r:"#ff5031",n:"#713622"
  };
  const lab=[
    ".........kk........",
    ".........krrrr.....",
    ".........krrrr.....",
    ".........k.........",
    "....kkkkkkkkkkk....",
    "...kbbbbbbbbbbbk...",
    "..kbbbbbbbbbbbbbk..",
    ".kbbbbbbbbbbbbbbbk.",
    "kkkkkkkkkkkkkkkkkkk",
    "..kwwwwwwwwwwwwwk..",
    "..kwkkkwkkkwkkkwk..",
    "..kwkakwkbkwkakwk..",
    "..kwkakwkbkwkakwk..",
    "..kwkkkwkbkwkkkwk..",
    "..kwwwwwkbkwwwwwk..",
    ".kkkkkkkkkkkkkkkkk."
  ];
  const hourglass=[
    "kkkkkkkkkkkkkkk",
    "kbbbbbbbbbbbbbk",
    "kkkkkkkkkkkkkkk",
    ".kawwwwwwwwwak.",
    ".kawwwwwwwwwak.",
    ".karyyyyyyyrak.",
    "..karyyyyyrak..",
    "...karyyyrak...",
    "....karyrak....",
    ".....kkrkk.....",
    "....kawowak....",
    "...kawwowaak...",
    "..kawwwowwwak..",
    ".kawwworowwwak.",
    ".kawwoyyyowwak.",
    ".kaooyyyyyooak.",
    "kkkkkkkkkkkkkkk",
    "kbbbbbbbbbbbbbk",
    "kkkkkkkkkkkkkkk"
  ];
  function mint(symbol){
    const face=[];
    for(let y=-17;y<=17;y++){
      const row=[];
      for(let x=-17;x<=17;x++){
        const r=Math.hypot(x,y),light=x+y<0;
        let c=null;
        if(r<17.45)c="k";
        if(r<16.05)c=light?"l":"d";
        if(r<14.5)c="y";
        if(r<13.6)c=light?"o":"l";
        if(r<12.5)c=light?"d":"o";
        if(r<11.7)c="y";
        if(r>13.7&&r<16.1&&x+y<-19)c="w";
        const sy=y+Math.floor(symbol.length/2),sx=x+Math.floor(symbol[0].length/2);
        const mark=symbol[sy]?.[sx];
        if(mark&&mark!==".")c=mark;
        row.push(c);
      }
      face.push(row);
    }
    return face;
  }
  const faces=[mint(lab),mint(hourglass)];
  function token(ctx,outcome,t){
    const box=(c,x,y,w,h)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
    const p=Math.min(1,t/.84),flip=(outcome==="heads"?6:7)*Math.PI*p;
    const cos=Math.cos(flip),sin=Math.sin(flip);
    const bounce=t>.84?Math.sin((t-.84)/.16*Math.PI)*5:0;
    const cy=Math.round(75-14*p-4*p*(1-p)*29-bounce);
    const face=faces[cos<0?1:0],height=Math.round(35*Math.abs(cos));
    const depth=Math.round(6*Math.abs(sin));
    const top=cy-height;
    box("#232651",0,0,192,128);
    const shadow=20+Math.round(cy/5);
    box("#171832",96-shadow,104,shadow*2,3);
    box("#171832",102-shadow,102,shadow*2-12,7);
    // Draw the gilded rim behind the face, then the foreshortened rows.
    if(depth){
      const offset=cos*sin>0?-1:1;
      for(let x=0;x<35;x++){
        const edge=Math.round(Math.sqrt(Math.max(0,306-(x-17)**2))*Math.abs(cos))*2;
        const y=cy+(offset<0?-edge-depth*2:edge-depth);
        const colour=x<2||x>32?"d":x%3===0?"o":x<17?"l":"y";
        box(palette.k,61+2*x,y-1,2,depth*3+2);
        box(palette[colour],61+2*x,y+1,2,depth*3-2);
      }
    }
    for(let j=0;j<height;j++){
      const row=face[Math.floor(35*(j+.5)/height)];
      for(let x=0;x<35;x++){
        if(row[x])box(palette[row[x]],61+2*x,top+j*2,2,2);
      }
    }
    for(const [x,y,seed] of [[42,37,0],[151,73,1],[132,22,2],[51,90,3]]){
      const size=t===1?4-seed%3:1+Math.floor(4*Math.abs(Math.cos(seed+t*8)));
      box(palette.l,x-size,y,2*size+1,1);
      box(palette.l,x,y-size,1,2*size+1);
      if(size>2)box(palette.w,x-1,y-1,3,3);
    }
  }
  return {token,sound};
})();
