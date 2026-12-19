"use strict";
// Independent draws. The website does not save allocations or send events.
function drawCoin(random = Math.random) {
  return random() < .5 ? "heads" : "tails";
}

// Integer tenths keep a confidence limit exactly on a bound out of the open interval.
function intervalAt(precision) {
  const half = 22 - Math.min(17, Math.max(0, +precision));
  const lo = 2 - half, hi = 2 + half;
  return {low:lo/10, high:hi/10, inside:lo > -10 && hi < 10};
}

// Each topic has compatible interventions, comparison conditions, outcomes and populations.
const topics = [
  {
    intervention:["worked examples", "spaced retrieval practice", "guided data visualisation", "peer instruction", "simulation-based teaching"],
    comparison:["independent practice", "standard lectures", "textbook exercises", "self-paced video tutorials"],
    outcome:["statistical reasoning", "statistics anxiety", "accuracy in interpreting confidence intervals", "retention of statistical concepts"],
    population:["psychology undergraduates", "first-year university students", "students taking introductory statistics", "Honours students"]
  },
  {
    intervention:["an online mindfulness course", "a guided journalling app", "a self-guided stress management course", "audio-guided relaxation"],
    comparison:["a waitlist control", "a note-taking app", "an online study skills course", "a digital wellbeing newsletter"],
    outcome:["perceived stress", "wellbeing", "self-reported sleep quality", "repetitive negative thinking"],
    population:["Australian tertiary students", "postgraduate students", "university staff", "students on clinical placement"]
  },
  {
    intervention:["a conversational AI study coach", "weekly peer check-ins", "automated progress feedback", "student-led study groups"],
    comparison:["a paper study planner", "usual academic support", "a digital calendar", "weekly email reminders"],
    outcome:["academic self-efficacy", "study engagement", "academic procrastination", "assignment completion"],
    population:["first-year undergraduates", "part-time university students", "distance education students", "students returning to study"]
  },
  {
    intervention:["structured peer review", "feedback on draft analyses", "a reproducibility checklist", "supervised replication exercises"],
    comparison:["written instructions alone", "a methods handbook", "a recorded seminar", "standard project supervision"],
    outcome:["accuracy in reporting effect sizes", "completeness of analysis documentation", "accuracy in identifying statistical errors", "confidence in evaluating research claims"],
    population:["postgraduate researchers", "psychology thesis students", "doctoral candidates", "final-year research students"]
  },
  {
    intervention:["walking meetings", "scheduled screen breaks", "a protected lunch break", "meeting-free mornings"],
    comparison:["usual work routines", "a time management workshop", "weekly wellbeing emails", "an ergonomics newsletter"],
    outcome:["work-related fatigue", "perceived stress at work", "job satisfaction", "self-reported concentration"],
    population:["hybrid workers", "early-career academics", "university administrators", "office workers"]
  }
];
const designs=["pragmatic","explanatory"];
const terms=["4-week","6-week","12-week","3-month","6-month","12-month"];
const dimensions = Object.keys(topics[0]);
function pickOther(set,old,random){
  const choices=set.filter(v=>v!==old);
  return choices[Math.floor(random()*choices.length)] ?? old;
}
function nextStudy(previous,locked,random=Math.random) {
  const matched=topics.filter(t=>dimensions.every(k=>!locked.has(k)||t[k].includes(previous[k])));
  const pool=matched[Math.floor(random()*matched.length)];
  const study={...previous};
  for(const [key,options] of Object.entries({...pool,design:designs,followup:terms})){
    if(locked.has(key))continue;
    // Sample the design independently. If it is the sole unlocked field, switch it.
    study[key]=(key==="design" && locked.size<5)
      ? designs[Math.floor(random()*designs.length)]
      : pickOther(options,previous[key],random);
  }
  return study;
}
function titleOf(study){
  const {intervention,comparison,outcome,population,design,followup}=study;
  return "The effect of "+intervention+" versus "+comparison+" on "+outcome+" in "+population+
    " — "+(design==="explanatory"?"an ":"a ")+design+" randomised controlled trial with a "+followup+" follow-up";
}

function launch() {
  const id = name=>document.getElementById(name);
  const one = selector=>document.querySelector(selector);
  const all = selector=>Array.from(document.querySelectorAll(selector));
  const body=document.body;
  const cover=id("flip"),edition=id("edition"),nav=id("navigation"),menu=one(".menu");
  const dialog=id("protocol"), trigger=id("toss"), status=one(".status");
  const audio=id("recording"),listen=id("pronounce");
  let editionName="designed",tossSerial=0;
  function showMenu(open) {
    nav.classList.toggle("open",open);
    menu.setAttribute("aria-expanded",String(open));
    menu.textContent=open?"Close":"Menu";
  }
  menu.addEventListener("click",()=>{
    const next=!nav.classList.contains("open");
    showMenu(next);
    if(next) nav.querySelector("a").focus();
  });
  document.addEventListener("keydown",e=>{
    if(e.key==="Escape" && nav.classList.contains("open")) { showMenu(false);menu.focus(); }
  });
  document.addEventListener("focusin",e=>{if(!e.target.closest(".mast"))showMenu(false)});
  document.addEventListener("click",e=>{
    if(!menu.contains(e.target))showMenu(false);
    const link=e.target.closest("a");
    if(link && link.hash && link.origin===location.origin && link.pathname===location.pathname){
      if(dialog.open)dialog.close();
      if(link.hash === location.hash){e.preventDefault();route(true)}
    }
  });
  id("protocol-button").addEventListener("click",()=>dialog.showModal());
  dialog.addEventListener("click",e=>{
    if(e.target===dialog){
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
    }
  });

  function setEdition(mode) {
    editionName=mode;
    const wait=mode==="tails"||mode==="wait"||mode==="waitlist";
    body.classList.toggle("wait",wait);
    one(".group .swatch").className="swatch "+(wait?"red":"blue");
    id("assignment").textContent=({heads:"Heads / Intervention",tails:"Tails / Waitlist control",intervention:"Intervention",waitlist:"Waitlist control",wait:"Waitlist control",designed:"Designed edition",received:"Intervention received"})[mode];
    all(".style-switch").forEach(b=>b.textContent=wait?"Receive intervention":"View waitlist");
    one(".replay").textContent=mode==="designed"?"Try the coin":"Flip again";
    one('meta[name="theme-color"]').content=wait?"#ffffff":"#f7f4eb";
  }
  const game=window.ResearchCentre?.mount({
    draw:drawCoin,
    onReceipt:enrolled=>{trigger.querySelector("span").textContent=enrolled?"Open my edition":"Enter site"},
    visit:dest=>{location.hash=dest}
  });
  function stopToss() {
    tossSerial++;
    trigger.disabled=false;
    trigger.querySelector("span").textContent="Flip the coin";
  }
  function route(navigate) {
    let dest=location.hash.slice(1);
    const mode=["heads","tails","intervention","waitlist"].includes(dest);
    if(!mode && !id(dest))dest="flip";
    // Keep fragment links to game controls from hiding their parent screen.
    if(!mode && cover.contains?.(id(dest)) && dest!=="game")dest="flip";
    const entrance=dest==="flip"||dest==="game";
    const first=edition.hidden||entrance;
    stopToss();
    showMenu(false);
    if(dialog.open)dialog.close();
    if(!audio.paused)audio.pause();
    cover.hidden=!entrance;
    edition.hidden=entrance;
    game?.reset(entrance);
    setEdition(mode?dest:first?"designed":editionName);
    const section=mode?status:id(dest);
    if(section.tagName==="DETAILS")section.open=true;
    for(const a of nav.querySelectorAll("a")){
      if(a.hash && a.hash===location.hash) a.setAttribute("aria-current","location");
      else a.removeAttribute("aria-current");
    }
    const top=mode||entrance||dest==="about";
    if(dest==="game") id("landscape").focus({preventScroll:true});
    if(top) window.scrollTo(0,0);
    else section.scrollIntoView({block:"start"});
    if(navigate&&dest!=="game")(entrance?id("title"):section).focus({preventScroll:true});
  }
  window.addEventListener("hashchange",()=>route(true));
  all(".style-switch").forEach(button=>button.addEventListener("click",()=>{
    const footer=!!button.closest("footer");
    setEdition(body.classList.contains("wait")?"received":"wait");
    const target=footer?id("contact"):status;
    target.scrollIntoView({block:footer?"end":"start"});
    button.focus({preventScroll:true});
  }));

  function flip(){
    if(trigger.disabled||cover.hidden)return;
    if(game?.destination){location.hash=game.destination;return}
    const serial=++tossSerial;
    const outcome=drawCoin();
    trigger.disabled=true;
    trigger.querySelector("span").textContent="Flipping…";
    function landed(){
      if(serial!==tossSerial)return;
      trigger.querySelector("span").textContent=outcome==="heads"?"Heads":"Tails";
      setTimeout(()=>{if(serial===tossSerial)location.hash=outcome},1150);
    }
    if(game)game.toss(outcome,landed);
    else landed();
  }
  trigger.addEventListener("click",flip);

  const range=id("precision");
  function updateInterval() {
    const {low,high,inside}=intervalAt(range.value);
    const num=n=>(n<0?"−":"+")+Math.abs(n).toFixed(1);
    const ci=one(".ci");
    ci.style.left=(low+3)/6*100+"%";
    ci.style.width=(high-low)/6*100+"%";
    ci.querySelector("span").style.left=(.2-low)/(high-low)*100+"%";
    ci.style.color=inside?"var(--blue)":"var(--ink)";
    ci.style.backgroundColor="currentColor";
    id("endpoints").textContent="["+num(low)+", "+num(high)+"]";
    range.setAttribute("aria-valuetext","90% confidence interval from "+low.toFixed(1)+" to "+high.toFixed(1)+" points");
    id("conclusion").textContent=inside?"Equivalent within one point. The entire interval is between −1 and +1, and it still includes zero.":"Inconclusive. The interval includes zero, but also allows a difference of at least one point.";
  }
  range.addEventListener("input",updateInterval);
  all("[data-width]").forEach(b=>b.addEventListener("click",()=>{range.value=b.dataset.width;updateInterval()}));
  updateInterval();

  async function copyText(text,element) {
    try{await navigator.clipboard.writeText(text);return true}
    catch(e){
      const r=document.createRange(),s=window.getSelection();
      r.selectNodeContents(element);s.removeAllRanges();s.addRange(r);
      try{if(document.execCommand("copy")) {s.removeAllRanges();return true}}catch(e){}
      return false;
    }
  }
  const termsUI=all("[data-term]"), locked=new Set();
  const msg=id("idea-status");
  let current=Object.fromEntries(termsUI.map(b=>[b.dataset.term,b.textContent]));
  function studyUI() {
    for(const element of termsUI){
      const term=element.dataset.term, selected=locked.has(term);
      element.textContent=current[term];
      element.setAttribute("aria-pressed",String(selected));
      element.title=selected?"Unlock "+term:"Lock "+term;
    }
    id("article-n").textContent=current.design==="explanatory"?"n":"";
    id("unlock").hidden=locked.size===0;
    id("draw").disabled=locked.size===termsUI.length;
    msg.textContent=locked.size===termsUI.length?"All phrases locked. Release one to draw again.":locked.size?locked.size+" of "+termsUI.length+" phrases locked.":"These are hypothetical studies.";
  }
  termsUI.forEach(b=>b.addEventListener("click",()=>{
    const k=b.dataset.term;
    if(locked.has(k))locked.delete(k);else locked.add(k);
    studyUI();
  }));
  id("unlock").addEventListener("click",()=>{locked.clear();studyUI();id("draw").focus()});
  id("draw").addEventListener("click",()=>{
    current=nextStudy(current,locked);studyUI();
  });
  id("copy-title").addEventListener("click",async()=>{
    msg.textContent=await copyText(titleOf(current),id("idea-title"))?"Title copied.":"Title selected. Use your device’s copy command.";
  });
  studyUI();
  listen.addEventListener("click",e=>{
    e.preventDefault();
    if(!audio.paused){audio.pause();return;}
    audio.currentTime=0;
    audio.play().catch(err=>{if(err.name!=="AbortError")location.href=listen.href});
  });
  function audioState(){
    listen.classList.toggle("playing",!audio.paused);
    listen.title=audio.paused?"Hear my name":"Stop playback";
    listen.setAttribute("aria-label",listen.title);
  }
  audio.addEventListener("play",audioState);
  audio.addEventListener("pause",audioState);
  const copy=one(".copy"),email=one('[data-field="email"]'),feedback=one(".feedback");
  copy.hidden=false;
  let clearFeedback;
  copy.addEventListener("click",async()=>{
    feedback.textContent=await copyText(email.textContent,email)?"Copied":"Email selected for copying";
    clearTimeout(clearFeedback);
    clearFeedback=setTimeout(()=>{feedback.textContent=""},3000);
  });
  body.classList.add("ready");
  route(false);
}
if(typeof document!=="undefined")launch();
