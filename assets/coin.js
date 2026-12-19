/* 128 × 112 pixel artwork. All coordinates are in the sprite grid. */
"use strict";
window.Coin = (() => {
  const ink="#191932";
  // Two engravings. Dots leave the gold field visible.
  const head=[
    "..kk.............kk..",
    ".kyyk...........kyyk.",
    ".kyyykkkkkkkkkkkyyyk.",
    ".kyoyyyoyyoyyoyyyoyk.",
    ".kyoyyyoyyoyyoyyyoyk.",
    ".kyyyyyyyyoyyyyyyyyk.",
    ".kyyyyyyyyyyyyyyyyyk.",
    "kyyyykkkywwwykkkyyyyk",
    "kyyyykkkwwwwwkkkyyyyk",
    "kooywwkkwwwwwkkwwyook",
    "kyyywwwwwkkkwwwwwyyyk",
    "kooowwwwwwkwwwwwwoook",
    ".kyywwwkkkwkkkwwwyyk.",
    "..kkwwwwwwwwwwwwwkk..",
    "....kkwwwwwwwwwkk....",
    "......kkkkkkkkk......"
  ];
  const tail=[
    "....kk.....kk........",
    "...kyykkkkkyyk.......",
    "...kyyyoyoyyyk.......",
    "...koyyoyoyyok.......",
    "...kyyyyyyyyyk.......",
    "...kooyyyyyook...kk..",
    "....koyyyyyok...kwwk.",
    ".....kkkykkk...kwwwk.",
    ".....kyyyyyk...koook.",
    "....koyyyyyok..kyyyk.",
    "....kooyyyook..kook..",
    "....kyyyyyyyk..kyyk..",
    "...kyyyyyyyyykkook...",
    "...kooyyyyyookyyyk...",
    "...kyyyyyyyyykook....",
    "...kyyyyyyyyykkk.....",
    "....kkkkkkkkk........"
  ];
  const die={k:"#692c1d",y:"#ffce38",o:"#e37d18",w:"#fff4b5"};
  // An upright gold coin rotates about its vertical diameter. The silhouette
  // is symmetric about the same axis for every angle, including edge-on.
  function drawCoin(ctx,theta){
    const cos=Math.cos(theta),sin=Math.sin(theta);
    const face=cos>=0?head:tail;
    const width=Math.abs(cos),turn=cos>=0?sin:-sin;
    const depth=Math.round(5*turn);
    const radius=37;
    // The visible face sits half a rim thickness in front of the axis.
    const centre=64+depth;
    const gold="#ffca23",cream="#fff5ac",amber="#ec8911",brown="#ae4a13";
    const metal=["#993810","#ea8313","#ffd051","#f59b15"];
    for(let y=-radius;y<=radius;y++){
      const v=y/2;
      const half=Math.round(width*Math.sqrt((radius+.35)**2-y*y));
      const extent=half+Math.abs(depth);
      const row=54+y;
      ctx.fillStyle=ink;
      ctx.fillRect(64-extent,row,extent*2+1,1);
      if(Math.abs(y)>radius-3)continue;

      // The reeded edge switches sides when the back of the coin turns forward.
      if(depth){
        const left=depth>0?64-extent+2:centre+half+1;
        const span=2*Math.abs(depth)-2;
        ctx.fillStyle=metal[(y+radius)%4];
        if(span>0)ctx.fillRect(left,row,span,1);
      }
      if(width<.065)continue;
      const pixels=face[Math.floor(v+(face.length+1)/2)];
      for(let x=-half;x<=half;x++){
        const u=x/(width*2),r2=u*u+v*v;
        if(r2>17.35**2)continue;
        const light=u+v+turn*6;
        let c=light<-10?cream:light>10?amber:gold;
        if(r2<15.1**2)c=light<0?brown:cream;
        if(r2<13.7**2){
          c=light<-10?"#ffdf59":gold;
          const engraving=die[pixels?.[Math.floor(u+10.5)]];
          if(engraving)c=engraving;
        }else if(r2>=15.1**2 && light<0 && Math.abs(u-v+5+turn*10)<2){
          c="#fffef0";
        }
        ctx.fillStyle=c;
        ctx.fillRect(centre+x,row,1,1);
      }
    }
  }

  function scene(canvas){
    const ctx=canvas.getContext?.("2d");
    if(!ctx)return null;
    const letters={
      H:["10001","10001","10001","11111","10001","10001","10001"],
      E:["11111","10000","10000","11110","10000","10000","11111"],
      A:["01110","10001","10001","11111","10001","10001","10001"],
      D:["11110","10001","10001","10001","10001","10001","11110"],
      S:["01111","10000","10000","01110","00001","00001","11110"],
      T:["11111","00100","00100","00100","00100","00100","00100"],
      I:["111","010","010","010","010","010","111"],
      L:["10000","10000","10000","10000","10000","10000","11111"]
    };
    function label(title){
      ctx.fillStyle=ink;
      let x=64-title.split("").reduce((length,c)=>length+letters[c][0].length+1,-1);
      for(const c of title){
        letters[c].forEach((row,j)=>{
          for(let i=0;i<row.length;i++)if(row[i]==="1")ctx.fillRect(x+2*i,96+2*j,2,2);
        });
        x+=2*letters[c][0].length+2;
      }
    }
    // The two outcomes differ by half a turn. Slow down over the final third.
    const finish=1480;
    function frame(time,side){
      const progress=side?Math.min(1,Math.max(0,time/finish)):0;
      const brake=Math.max(0,3*progress-2);
      const rotation=(6*progress-brake*brake)/5;
      const heads=side==="intervention";
      ctx.clearRect(0,0,128,112);
      drawCoin(ctx,(heads?6:7)*Math.PI*rotation);
      if(progress===1)label(heads?"HEADS":"TAILS");
    }
    return {frame,finish};
  }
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
  function sound(button){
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
    function play(){
      if(muted)return;
      stop();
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
    button.hidden=!Context;
    update();
    return {play,stop,ready};
  }

  function mount({draw,visit}){
    const id=name=>document.getElementById(name);
    const cover=id("start"),button=id("toss"),art=id("coin"),result=id("coin-result");
    const dialog=id("protocol");
    const film=scene(id("coin-art"));
    if(!film)art.hidden=true;
    const audio=sound(id("sound"));
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)");
    let side=null,last=0,elapsed=0,frameId=0,landed=false;
    const paused=()=>document.hidden||dialog.open;
    function busy(value){
      for(const node of [art,button]){
        if(value)node.setAttribute("aria-disabled","true");
        else node.removeAttribute("aria-disabled");
      }
    }
    function stop(){
      cancelAnimationFrame(frameId);
      frameId=last=0;
    }
    function reset(show){
      stop();audio.stop();
      elapsed=0;side=null;landed=false;
      busy(false);
      button.textContent="Flip the coin";
      result.textContent="";
      button.classList.remove("tails");
      if(show)film?.frame(0);
    }
    function tick(now){
      frameId=0;
      if(!side||cover.hidden||paused())return;
      if(last)elapsed+=Math.min(now-last,80);
      last=now;
      if(!landed){
        if(!film||reduce.matches)elapsed=film?.finish||0;
        film?.frame(elapsed,side);
        if(!film||elapsed>=film.finish){
          landed=true;
          const plain=side==="control";
          button.textContent=plain?"Tails":"Heads";
          button.classList.toggle("tails",plain);
          result.textContent=plain?"Tails. Opening the plain control webpage.":"Heads. Opening the modern intervention webpage.";
          audio.play();
        }
      }
      // Leave the result visible long enough to read, even in reduced motion.
      if(landed&&elapsed>=(film?.finish||0)+1550){
        visit(side);
        return;
      }
      frameId=requestAnimationFrame(tick);
    }
    function resume(){
      if(side&&!paused()&&!frameId)frameId=requestAnimationFrame(tick);
    }
    function toss(){
      if(side||cover.hidden||paused())return;
      // Read once. The same value chooses the face, announcement and webpage.
      side=draw();
      busy(true);
      button.textContent="Spinning…";
      result.textContent="Spinning the coin.";
      audio.ready();
      if(film){
        const bounds=art.getBoundingClientRect();
        if(bounds.top<0||bounds.bottom>window.innerHeight)art.scrollIntoView({block:"center"});
      }
      resume();
    }
    art.addEventListener("click",toss);
    button.addEventListener("click",toss);
    id("protocol-button").addEventListener("click",stop);
    dialog.addEventListener("close",resume);
    document.addEventListener("visibilitychange",()=>document.hidden?stop():resume());
    return {reset};
  }
  return {mount,scene};
})();
