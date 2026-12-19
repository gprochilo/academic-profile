/* A single screen for Prochilo's Research Centre. All artwork is drawn at 192 × 128. */
"use strict";
window.ResearchCentre = (() => {
  const colours = {
    K:"#18192d", W:"#fff9e5", B:"#263fcb", L:"#78afff", R:"#ff532e",
    Y:"#ffcf55", S:"#ffba7f", P:"#ffde9d", G:"#a0db74", T:"#329659", D:"#105e4b",
    H:"#d7cab4", J:"#afa18d", M:"#56526c", C:"#c47d50", V:"#ab71e7", O:"#d66c2b",
    N:"#76452e", F:"#fa8f87"
  };
  const tree = [
    ".....DDDDDD.....",
    "...DDTTTTTTDD...",
    "..DTTGGGTTTTTD..",
    "..DTGGTTTTTTTD..",
    ".DTTGTTTTTTTTTD.",
    ".DTTTTTTTTTTTTD.",
    "DTTTTTTTTTTTTTTD",
    "DTTTTTTTTTTTTTTD",
    "DTTTTTTTTTTTTTTD",
    "DTTTTTTTTTTTTTTD",
    ".DTTTTTDTTTTTDD.",
    "..DDTTDDDTDTDD..",
    "....DDDDDDDD....",
    "......DSSD......",
    "......DSSD......",
    "......DDDD......"
  ];
  const guest = [
    "....KKKKK....",
    "..KKKKKKKKK..",
    ".KKKKKKKKKKK.",
    ".KKKSKKSSKKK.",
    ".KKSSSSSSSKK.",
    ".KSSKSSSKSSK.",
    ".KSSKSSSKSSK.",
    "..KSSSSSSSK..",
    "...KKKKKKK...",
    "..KRRRYRRRK..",
    ".KRRRRYRRRRK.",
    ".KSKRRRRRKSK.",
    "..KKKKKKKKK.."
  ];
  const back = [
    "....KKKKK....",
    "..KKKKKKKKK..",
    ".KKKKKKKKKKK.",
    ".KKKKKKKKKKK.",
    ".KKKKKKKKKKK.",
    ".KKKKKKKKKKK.",
    ".KSKKKKKKKSK.",
    "..KKKKKKKKK..",
    "...KYYYYYK...",
    "..KRRRRRRRK..",
    ".KRRRRRRRRRK.",
    ".KSKRRRRRKSK.",
    "..KKKKKKKKK.."
  ];
  const side = [
    "....KKKKK....",
    "..KKKKKKKKK..",
    ".KKKKKKKKKKK.",
    ".KKKKKKSKKK..",
    ".KKKKKSSSSK..",
    ".KKKSSSSKSK..",
    ".KKKSSSSKSK..",
    "..KKKSSSSK...",
    "...KYYYYK....",
    "...KRRRRK....",
    "...KRRKRRK...",
    "...KSSKRRK...",
    "...KKKKKKK..."
  ];
  const allocator = [
    ".....KKK.....",
    "....KWWWK....",
    "...KKWWWKK...",
    "..KWWWWWWWK..",
    ".KWWWWSWWWWK.",
    ".KWWSSSSSWWK.",
    ".KKKKKSKKKKK.",
    ".KWKWKKKWKWK.",
    ".KSKKSSSKKSK.",
    "..KSSSSSSSK..",
    "...KKKKKKK...",
    "..KBBWYWBBK..",
    ".KBBBWWBBBK..",
    ".KSKBBBBBKSK.",
    "..KKKKKKKKK..",
    "...KK...KK..."
  ];
  // Click, tap or use keys 1–4 to meet the visitors.
  const visitors=[
    {name:"Jo",x:49,y:56,line:"My first RCT! I’m so excited to be part of it!",sprite:[
      "..KKK.KKK....",
      ".KKKKKKKKKK..",
      "KKKKKKKKKKKK.",
      "KKKKCKKCCKKKK",
      ".KKCCCCCCCKK.",
      ".KCCKCCCKCCK.",
      ".KCCKCCCKCCK.",
      "..KCCWWWCCK..",
      "...KKKKKKK...",
      "..KYYYWYYYK..",
      ".KYYYYWYYYYK.",
      ".KCKYYYYYKCK.",
      "..KKBBBBBKK..",
      "...KKKKKKK...",
      "...KK...KK...",
      "..KKK...KKK.."
    ]},
    {name:"Sam",x:146,y:58,line:"Make sure you read the information sheet!",sprite:[
      "....KKKKK....",
      "...KVVVVVK...",
      "..KVVVVVVVK..",
      ".KKKKKKKKKKK.",
      ".KKSSSSSSSKK.",
      ".KSSKSSSKSSK.",
      ".KSSKSSSKSSK.",
      "..KSSSSSSSK..",
      "...KKKKKKK...",
      "..KVVVVKKKKK.",
      ".KVVVVVKWWWK.",
      ".KSKVVVKMMWK.",
      "..KMMMMKWSWK.",
      "...KKKKKKKKK.",
      "...KK...KK...",
      "..KKK...KKK.."
    ]},
    {name:"Rae",x:159,y:88,line:"I wonder which group I’ll be allocated to.",sprite:[
      ".....KKKK....",
      "..KKKOOOOOK..",
      ".KOOOOOOOOOK.",
      ".KOOOOSSOOOK.",
      ".KOOSSSSSOOK.",
      ".KOSKSSSKSOK.",
      ".KOSKSSSKSOK.",
      ".KOSSSSSSSOK.",
      ".KOKKKKKKKOK.",
      ".KKBBWWWBBKK.",
      ".KBBBBBBBBBK.",
      ".KSKWWWWWKSK.",
      "..KKBBBBBKK..",
      "...KKKKKKK...",
      "...KK...KK...",
      "..KKK...KKK.."
    ]},
    {name:"Pip",x:176,y:125,cat:true,sprite:[
      ".KK.......KK......",
      ".KCK.....KCK......",
      ".KFNKKKKKNFK......",
      "KNCCNCWNCCCNK.....",
      "KCCKCWWWCKCCK.....",
      "KCGKWWWWWKGCK.....",
      "KWWWWWFWWWWWK.....",
      ".KWWWWKWWWWK..KKK.",
      "..KKWWWWWKK..KNNCK",
      "...KCWWWCCNK.KCKKK",
      "...KWWWWWCNK.KNK..",
      "..KNWWKWWNCKKCWK..",
      "..KWWWKWWWKCCNK...",
      "..KKKKKKKKKKKK...."
    ]}
  ];
  const chatBubble=[
    ".KKKKKKKKKKK.",
    "KWWWWWWWWWWWK",
    "KWWWWWWWWWWWK",
    "KWWKWWKWWKWWK",
    "KWWWWWWWWWWWK",
    ".KKKKKWKKKKK.",
    ".....KK......"
  ];
  const prompt = [
    "..KKKKKKK..",
    ".KWWWWWWWK.",
    "KWWWWRWWWWK",
    "KWWWWRWWWWK",
    "KWWWWRWWWWK",
    "KWWWWWWWWWK",
    "KWWWWRWWWWK",
    ".KWWWWWWWK.",
    "..KKKWKKK..",
    ".....K....."
  ];
  const envelope = [
    "KKKKKKKKKKKKK",
    "KWWWWWWWWWWWK",
    "KKKWWWWWWWKKK",
    "KWWKKWWWKKWWK",
    "KWWWWRRRWWWWK",
    "KWWWWRRRWWWWK",
    "KWWWWWWWWWWWK",
    "KKKKKKKKKKKKK"
  ];

  // Use one sprite definition for the inline directions and the game.
  function stamp(ctx,rows,x,y,mirror=false){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++){
        const c=row[i];
        if(c===".")continue;
        ctx.fillStyle=colours[c];
        ctx.fillRect(x+(mirror?row.length-1-i:i),y+j,1,1);
      }
    });
  }

  function artist(ctx) {
    function box(c,x,y,w=1,h=1){
      ctx.fillStyle=colours[c];
      ctx.fillRect(x,y,w,h);
    }
    const pixels=(rows,x,y,mirror)=>stamp(ctx,rows,x,y,mirror);
    const alphabet={
      "!":["1","1","1","1","1","0","1"],
      D:["1110","1001","1001","1001","1001","1001","1110"],
      i:["1","0","1","1","1","1","1"],
      n:["0000","0000","1110","1001","1001","1001","1001"],
      g:["0000","0111","1001","1001","0111","0001","1110"]
    };
    function lettering(line,cx,y,colour){
      let x=cx-Math.floor(line.split("").reduce((n,c)=>n+alphabet[c][0].length+1,0)/2);
      for(const c of line){
        const glyph=alphabet[c];
        glyph.forEach((row,j)=>{
          for(let i=0;i<row.length;i++)if(row[i]==="1")box(colour,x+i,y+j);
        });
        x+=glyph[0].length+1;
      }
    }
    function tram(ring){
      // Trolley pole, cream window frames and bottle-green panels.
      box("K",0,63,81,1);
      box("K",79,62,2,42);
      for(let i=0;i<12;i++)box("K",18+i*2,63+i,3,1);
      box("K",17,62,6,2);
      box("K",35,73,10,3);
      for(const x of [11,20,58,67]){
        pixels([".KKKK.","KKKKKK","KKWWKK","KKKKKK",".KKKK."],x,101);
      }
      box("K",5,79,73,24);
      box("K",7,77,69,3);
      box("K",11,75,61,3);
      box("P",12,76,59,4);
      box("W",8,78,67,3);
      box("D",6,80,71,2);
      box("P",6,82,71,10);
      box("D",6,92,71,10);
      box("T",7,93,54,7);
      for(const x of [8,17,26,35,62,70]){
        box("K",x,83,x<60?7:6,8);
        box("L",x+1,84,x<60?5:4,5);
        box("W",x+1,84,1,2);
      }
      // Open door, footboard, headlight and route panel.
      box("K",44,82,16,20);
      box("M",45,83,14,18);
      box("P",43,102,18,1);
      box("K",43,103,18,1);
      box("K",61,82,1,20);
      box("Y",66,95,5,3);
      box("W",67,95,3,3);
      // Route 109.
      box("K",61,74,16,8);
      pixels([".W..WWW.WWW","WW..W.W.W.W",".W..W.W.WWW",".W..W.W...W","WWW.WWW.WWW"],63,75);
      if(ring){
        box("K",6,49,28,13);
        box("W",7,50,26,11);
        box("K",17,62,5,2);
        box("W",18,61,3,2);
        lettering("Ding!",20,52,"K");
      }
    }
    function campus(ring){
      box("G",0,0,192,128);
      box("P",85,43,22,85);
      for(const x of [22,154]){
        box("T",x-2,41,20,2);
        pixels(tree,x,26);
      }
      for(const [x,y] of [[9,10],[59,59],[114,76],[176,57],[177,12],[183,86]]){
        pixels(["T...T",".T.T."],x,y);
      }
      for(const [x,y] of [[44,24],[122,58],[73,52],[181,33]]){
        pixels([".W.","WYW",".W."],x,y);
      }
      box("S",0,99,192,1);
      box("P",0,100,192,28);
      box("H",0,101,192,10);
      for(let x=2;x<192;x+=8)box("J",x,102,3,8);
      for(const y of [104,109])box("K",0,y,192,1);
      tram(ring);
      // Retain the original little lab and allocator at the top of the path.
      box("T",60,42,72,3);
      box("K",61,22,70,21);
      box("W",63,24,66,17);
      box("K",89,28,14,15);
      box("B",91,30,10,13);
      box("P",88,43,16,2);
      for(const x of [66,116]){
        box("K",x,29,10,9);
        box("L",x+1,30,8,7);
        box("K",x+4,30,2,7);
      }
      for(let i=0;i<6;i++)box("K",68-2*i,12+2*i,56+4*i,4);
      box("K",57,24,78,3);
      for(let i=0;i<6;i++)box("B",70-2*i,14+2*i,52+4*i,2);
      box("B",59,24,74,1);
      pixels(["WWWW..WWWW.WWWWW","W...W.W......W..","WWWW..W......W..","W..W..W......W..","W...W.WWWW...W.."],88,17);
      box("K",95,3,2,9);
      box("R",97,3,9,5);
    }
    return (x,y,direction,step,phase,ring=false,still=false,pipDots=0) => {
      x=Math.round(x);y=Math.round(y);
      campus(ring);
      box("T",104,47,11,1);
      pixels(allocator,103,31);
      if(phase==="walk")pixels(prompt,104,19);
      for(const person of visitors){
        if(person.cat){
          // The photo takes Pip's place only during his own conversation.
          if(["greet","thinking","bite","purr"].includes(phase))continue;
          box("S",person.x-4,person.y,15,1);
          pixels(person.sprite,person.x-6,person.y-person.sprite.length);
          if(phase==="walk"&&Math.hypot(person.x-x,person.y-y)>19)pixels(chatBubble,person.x-6,person.y-30);
          continue;
        }
        box("T",person.x-5,person.y,11,1);
        pixels(person.sprite,person.x-6,person.y-16);
        if(phase==="walk"&&Math.hypot(person.x-x,person.y-y)>16){
          pixels(chatBubble,person.x-6,person.y-25);
        }
      }
      const stride=step===1?1:step===3?-1:0;
      const top=y-15-(stride&&!still?1:0);
      const pose=direction==="up"?back:direction==="down"?guest:side;
      const onPath=y>=100||(x>=85&&x<=107);
      if(y<99||y>112)box(onPath?"S":"T",x-6,y,13,1);
      box("K",x-4,y-3,3,3-(stride===1?2:0));
      box("K",x+2,y-3,3,3-(stride===-1?2:0));
      pixels(pose,x-6,top,direction==="left");
      if(phase==="thinking"){
        // Large four-dot speech bubble just to the left of Pip's photograph.
        box("K",60,49,36,20);
        box("K",58,51,40,16);
        box("K",82,69,10,2);
        box("K",86,71,6,2);
        box("W",60,51,36,16);
        box("W",84,67,6,2);
        box("W",88,69,2,2);
        for(let i=0;i<pipDots;i++)box("K",64+8*i,57,4,4);
      }
      if(phase==="receipt"){
        for(const dx of [-8,6]){
          box("K",x+dx,top+4,3,8);
          box("R",x+dx+1,top+7,1,4);
          box("S",x+dx+1,top+5,1,2);
        }
        pixels(envelope,x-6,top-10);
        for(const dx of [-11,9])pixels([".Y.","YYY",".Y."],x+dx,top-7);
      }
    };
  }

  // Walkable space is measured at the player’s feet.
  const stop={x:52,y:117}, start={x:96,y:91}, door={x:92,y:52};
  const clamp=(v,lo,hi)=>Math.min(hi,Math.max(lo,v));
  const tramBlocks=(x,y)=>x<88&&y>68&&y<112;
  const clearance=v=>v.cat?13:11;
  const clear=(x,y)=>!tramBlocks(x,y)&&visitors.every(v=>Math.abs(x-v.x)>=clearance(v)||Math.abs(y-v.y)>=8);
  const corners=[{x:88,y:68},{x:88,y:112}];
  for(const v of visitors){
    for(const x of [v.x-clearance(v),v.x+clearance(v)]){
      for(const y of [v.y-8,v.y+8]){
        if(y>=52&&clear(x,y))corners.push({x,y});
      }
    }
  }
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function passage(a,b){
    const steps=Math.ceil(distance(a,b)*2);
    for(let i=1;i<steps;i++){
      const t=i/steps;
      if(!clear(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t))return false;
    }
    return true;
  }
  // Find the shortest clear walk around people and the tram, without snapping to a grid.
  function pathTo(from,to){
    if(passage(from,to))return [to];
    const nodes=[from,...corners,to];
    const best=new Map([[from,0]]), via=new Map(), pending=new Set(nodes);
    const cost=node=>best.get(node)??Infinity;
    while(pending.size){
      const a=[...pending].sort((a,b)=>cost(a)-cost(b))[0];
      if(a===to)break;
      pending.delete(a);
      for(const b of pending){
        const next=cost(a)+distance(a,b);
        if(next<cost(b)&&passage(a,b)){best.set(b,next);via.set(b,a)}
      }
    }
    const waypoints=[];
    for(let node=to;node&&node!==from;node=via.get(node))waypoints.unshift(node);
    return waypoints;
  }

  function mount({draw,visit}){
    const id=name=>document.getElementById(name);
    const game=id("game"),scene=id("landscape"),pad=id("pad");
    const story=id("story"),accept=id("accept"),decline=id("decline");
    const ctx=scene.getContext?.("2d");
    if(!ctx)return null;
    const icon=id("allocator-icon").getContext?.("2d");
    if(icon)stamp(icon,allocator,0,0);
    const paint=artist(ctx);
    const sound=window.Arcade.sound(id("game-sound"),id("tram-audio"));
    const advance=id("advance");
    const pip=visitors.find(v=>v.cat);
    const reduce=matchMedia("(prefers-reduced-motion: reduce)");
    const keys=new Set();
    const directions={
      arrowup:"up",w:"up",arrowdown:"down",s:"down",
      arrowleft:"left",a:"left",arrowright:"right",d:"right"
    };
    let pos,facing,phase,destination,route,action,travelled,frame,last,delay;
    let bellTimer=0,ringing=false;
    const dotDelay=400;
    let pipTimer=0,pipDots=0;
    function neighbour(){
      return visitors.find(person=>distance(person,pos)<=19);
    }
    function render(moving=false){
      const step=moving?Math.floor(travelled/3.7)%4:0;
      paint(pos.x,pos.y,facing,step,phase,ringing,reduce.matches,pipDots);
    }
    function stopMoving(){
      keys.clear();
      route=[];
      cancelAnimationFrame(frame);
      frame=last=delay=0;
      action="";
    }
    function resumeWalking(){
      clearTimeout(pipTimer);
      pipTimer=pipDots=0;
      phase="walk";
      game.dataset.pip="map";
      game.classList.remove("talking");
      game.classList.remove("chat-high");
      game.classList.remove("assigned");
      story.hidden=true;
      pad.inert=false;
      scene.tabIndex=0;
      scene.removeAttribute("aria-hidden");
      id("game-note").textContent="";
    }
    function run(){
      if(!frame&&!document.hidden&&!id("protocol").open)frame=requestAnimationFrame(tick);
    }
    function reset(active){
      stopMoving();
      clearTimeout(bellTimer);
      ringing=false;
      sound.stop();
      resumeWalking();
      game.hidden=false;
      destination=null;
      travelled=0;
      if(!active){phase="off";game.dataset.pip="off";return}
      facing="down";
      if(reduce.matches){
        pos={...start};
      }else{
        pos={x:stop.x,y:102};
        route=[stop,{x:start.x,y:stop.y},start];
        action="arrive";
        delay=320;
        run();
      }
      render();
    }
    function message(next,title,body,yes,no,focusTarget=accept){
      stopMoving();
      phase=next;
      game.dataset.pip=["greet","thinking","bite","purr"].includes(next)?next:"off";
      render();
      pad.inert=true;
      game.classList.add("talking");
      if(next==="chat"&&pos.y>74)game.classList.add("chat-high");
      if(next==="receipt"||next==="declined")game.classList.add("assigned");
      id("voice").textContent=title;
      id("speech").textContent=body;
      accept.textContent=yes;
      decline.textContent=no||"";
      decline.hidden=!no;
      story.hidden=false;
      scene.tabIndex=-1;
      focusTarget?.focus({preventScroll:true});
      scene.setAttribute("aria-hidden","true");
    }
    function ask(){
      facing="right";
      message("consent","Independent allocator","Do you consent to the study conditions?","I agree","No thanks");
    }
    function chatWith(person){
      const side=person.cat||pos.x<=person.x?-1:1;
      walkTo({x:person.x+side*15,y:person.y+(person.cat?-2:2)},person);
    }
    function interact(){
      const person=neighbour();
      if(person)chatWith(person);
      else walkTo(door,"ask");
    }
    function backToMap(){
      resumeWalking();
      scene.focus({preventScroll:true});
      render();
    }
    // Show the neutral portrait between draws, even for two identical outcomes.
    function petPip(){
      pipDots=0;
      message("thinking","Pip is considering your request.","","","",story);
      showNextDot();
    }
    function showNextDot(){
      pipTimer=0;
      if(phase!=="thinking"||document.hidden||id("protocol").open)return;
      if(pipDots<4){
        pipDots++;
        render();
        pipTimer=setTimeout(showNextDot,dotDelay);
        return;
      }
      // One independent 50/50 reaction per completed pet. Never draw a study arm.
      pipDots=0;
      const bite=Math.random()<.5;
      const restoreFocus=document.activeElement===story?accept:null;
      message(bite?"bite":"purr",bite?"Argggh!":"Purrr – Pip approves.","","Keep walking","Pet again",restoreFocus);
    }
    function agree(){
      if(phase==="greet"){petPip();return}
      if(["chat","bite","purr"].includes(phase)){backToMap();return}
      if(destination){visit(destination);return}
      if(phase!=="consent")return;
      destination=draw();
      const name=destination==="intervention"?"Intervention (modern design)":"Control (plain design)";
      facing="down";
      message("receipt","You’ve been randomized to: "+name+".",
        "IT'S DANGEROUS TO GO ALONE! TAKE THIS.","Enter site");
      sound.play("award");
    }
    function finish(){
      const done=action;
      stopMoving();
      if(done==="ask"){ask();return}
      if(done&&typeof done==="object"){
        facing=pos.x<done.x?"right":"left";
        if(done.cat)message("greet","Meow!","It’s Dr Prochilo’s cat, Pip!","Pet Pip","Don’t pet Pip");
        else message("chat",done.name,done.line,"Keep walking");
        return;
      }
      if(done==="bell")facing="up";
      if(done==="arrive")facing="down";
      render();
    }

    function tick(now){
      frame=0;
      if(phase!=="walk")return;
      const dt=last?clamp(now-last,1,34):16;
      last=now;
      if(delay>0){delay-=dt;run();return}
      const speed=dt*(action==="arrive" ? .054 : .061);
      const held=dir=>[...keys].some(key=>directions[key]===dir);
      const goal=route[0];
      let dx=goal?goal.x-pos.x:held("right")-held("left");
      let dy=goal?goal.y-pos.y:held("down")-held("up");
      const len=Math.hypot(dx,dy);
      if(len>0){
        facing=Math.abs(dy)>=Math.abs(dx)?(dy>0?"down":"up"):(dx>0?"right":"left");
        const step=goal?Math.min(speed,len):speed;
        const x=clamp(pos.x+dx*step/len,8,184);
        const y=clamp(pos.y+dy*step/len,52,125);
        const before={...pos};
        if(goal){
          pos=len<=step?{...goal}:{x,y};
        }else{
          if(clear(x,pos.y))pos.x=x;
          if(clear(pos.x,y))pos.y=y;
        }
        travelled+=distance(pos,before);
      }
      if(goal&&len<=speed)route.shift();
      if(!goal&&pos.y<=53&&pos.x>=86&&pos.x<=113){
        // Even a sideways approach must finish on foot.
        walkTo(door,"ask");
        return;
      }
      if(!route.length&&!keys.size){finish();return}
      render(len>0);
      run();
    }
    function walkTo(target,after=""){
      if(phase!=="walk")return;
      stopMoving();
      action=after;
      scene.focus({preventScroll:true});
      // A click mid-exit must still take the visitor through the open door.
      const exiting=pos.x===stop.x&&pos.y>=102&&pos.y<112;
      route=exiting?[stop,...pathTo(stop,target)]:pathTo(pos,target);
      run();
    }
    function ringBell(){
      if(phase!=="walk")return;
      sound.play("bell");
      ringing=true;
      id("game-note").textContent="Ding ding!";
      walkTo(stop,"bell");
      render();
      clearTimeout(bellTimer);
      bellTimer=setTimeout(()=>{
        ringing=false;
        id("game-note").textContent="";
        if(phase==="walk")render();
      },2000);
    }
    scene.addEventListener("click",event=>{
      if(phase!=="walk")return;
      const rect=scene.getBoundingClientRect();
      const x=clamp((event.clientX-rect.left)*scene.width/rect.width,8,184);
      const y=clamp((event.clientY-rect.top)*scene.height/rect.height,0,125);
      if(x>=pip.x-9&&y>=pip.y-34){chatWith(pip);return}
      const person=visitors.find(v=>Math.abs(v.x-x)<=11&&y>=v.y-28&&y<=v.y+8);
      if(person){chatWith(person);return}
      if(x>=57&&x<=135&&y<=54){walkTo(door,"ask");return}
      if(x<=81&&y>=74&&y<=106){ringBell();return}
      if(tramBlocks(x,y)){walkTo({x,y:y<90?68:114});return}
      const targetY=Math.max(52,y);
      const occupied=visitors.find(v=>Math.abs(v.x-x)<clearance(v)&&Math.abs(v.y-targetY)<8);
      if(occupied)chatWith(occupied);
      else walkTo({x,y:targetY});
    });
    id("meet-pip").addEventListener("click",()=>chatWith(pip));
    advance.addEventListener("click",()=>walkTo(door,"ask"));
    accept.addEventListener("click",agree);
    decline.addEventListener("click",()=>{
      if(phase==="greet"){backToMap();return}
      if(phase==="bite"||phase==="purr"){petPip();return}
      if(phase!=="consent")return;
      destination="about";
      message("declined","Independent allocator",
        "I’ll give you the modern design (the intervention). You won’t be part of the study.","Enter site");
    });
    window.addEventListener("keydown",event=>{
      if(phase==="off"||event.altKey||event.metaKey||event.ctrlKey||id("protocol").open)return;
      if(event.repeat&&(event.key==="Enter"||event.key===" ")&&game.contains(event.target)){
        event.preventDefault();return;
      }
      if(["chat","greet","thinking","bite","purr"].includes(phase)&&event.key==="Escape"){event.preventDefault();backToMap();return}
      if(event.key.toLowerCase()==="m"&&game.contains(event.target)&&!event.repeat){
        event.preventDefault();id("game-sound").click();return;
      }
      if(phase!=="walk"||event.target.closest("input,textarea,select,.mast,a"))return;
      if((event.key==="Enter"||event.key===" ")&&event.target===scene){
        event.preventDefault();interact();return;
      }
      const key=event.key.toLowerCase();
      if(event.target===scene&&!event.repeat){
        if(key==="b"){event.preventDefault();ringBell();return}
        if(key==="p"){event.preventDefault();chatWith(pip);return}
        if(["1","2","3","4"].includes(key)){event.preventDefault();chatWith(visitors[Number(key)-1]);return}
      }
      if(!Object.hasOwn(directions,key))return;
      event.preventDefault();
      if(event.repeat)return;
      scene.focus({preventScroll:true});
      keys.add(key);
      delay=0;
      id("game-note").textContent="";
      action="";
      // Clear the tram before giving the player directional control.
      route=pos.x===stop.x&&pos.y>=102&&pos.y<112?[stop]:[];
      if(key==="w"||key==="arrowup"){
        if(pos.x<88&&pos.y>=100&&pos.x>=stop.x)route.push({x:start.x,y:stop.y});
      }
      run();
    });
    window.addEventListener("keyup",event=>keys.delete(event.key.toLowerCase()));
    // Preserve the pending walk if the visitor checks the protocol or changes tabs.
    function suspend(){
      if(phase==="thinking"){
        clearTimeout(pipTimer);
        pipTimer=0;
        return;
      }
      if(phase!=="walk")return;
      keys.clear();
      cancelAnimationFrame(frame);
      frame=last=0;
      render();
    }
    function resume(){
      if(phase==="thinking"&&!pipTimer&&!document.hidden&&!id("protocol").open){
        pipTimer=setTimeout(showNextDot,dotDelay);
      }
      if(phase==="walk"&&route.length)run();
    }
    window.addEventListener("blur",()=>keys.clear());
    document.addEventListener("visibilitychange",()=>document.hidden?suspend():resume());
    id("protocol-button").addEventListener("click",suspend);
    id("protocol").addEventListener("close",resume);
    return {reset};
  }
  return {mount};
})();
