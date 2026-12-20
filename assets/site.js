"use strict";

// Hypothetical standardised mean difference and normal-approximation intervals.
// Each slider increment decreases the standard error by 0.01.
function infer(ci90, ci95) {
  const equivalent = ci90.low > -0.5 && ci90.high < 0.5;
  const significant = ci95.low > 0 || ci95.high < 0;
  return { equivalent, significant };
}

function intervalsAt(step) {
  const d = 0.20;
  const se = (35 - Math.max(0, Math.min(30, Number(step)))) / 100;
  const ci = z => ({ low: d - z * se, high: d + z * se });
  const ci90 = ci(1.6448536269514722);
  const ci95 = ci(1.959963984540054);
  return { d, se, ci90, ci95, ...infer(ci90, ci95) };
}

function setUpExample() {
  const get = id => document.getElementById(id);
  const slider = get("precision");
  const buttons = document.querySelectorAll("[data-precision]");
  const number = v => (v < 0 ? "−" : "+") + Math.abs(v).toFixed(3);

  function display(level, ci) {
    // The axis spans two d units from -1 to +1.
    const line = get("bar" + level);
    line.style.left = ((ci.low + 1) * 50) + "%";
    line.style.width = ((ci.high - ci.low) * 50) + "%";
    const limits = "[" + number(ci.low) + ", " + number(ci.high) + "]";
    get("limits" + level).textContent = limits;
    return limits;
  }

  function update() {
    const { se, ci90, ci95, equivalent, significant } = intervalsAt(slider.value);
    const percent = Number(slider.value) / Number(slider.max) * 100;
    slider.style.setProperty("--progress", percent + "%");
    const ninety = display(90, ci90);
    const ninetyFive = display(95, ci95);
    get("standard-error").textContent = "SE = " + se.toFixed(2);
    slider.setAttribute("aria-valuetext", "Standard error " + se.toFixed(2) +
      ". 90% interval " + ninety + ". 95% interval " + ninetyFive);
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.precision === slider.value));
    }

    let conclusion, reason;
    if (!equivalent) {
      conclusion = "Not statistically significant. Equivalence not established.";
      reason = "The 95% CI includes zero. The 90% CI reaches beyond +0.50, so we can’t rule out a difference large enough to matter.";
    } else if (!significant) {
      conclusion = "Not statistically significant. Equivalent within the chosen bounds.";
      reason = "The 95% CI includes zero. The 90% CI lies inside both bounds, so we can rule out differences of half a standard deviation or more in either direction.";
    } else {
      conclusion = "Statistically significant and equivalent within the chosen bounds.";
      reason = "The 95% CI excludes zero, so we can detect a difference. The 90% CI lies inside both bounds, so the difference is smaller than we agreed would matter.";
    }
    if (get("conclusion").textContent !== conclusion) {
      get("conclusion").textContent = conclusion;
      get("reason").textContent = reason;
    }
  }

  slider.addEventListener("input", update);
  for (const button of buttons) {
    button.addEventListener("click", () => {
      slider.value = button.dataset.precision;
      update();
    });
  }
  update();
  get("controls").hidden = false;
}

function setUpProfile() {
  const listen = document.getElementById("pronounce");
  const audio = document.getElementById("recording");
  const playback = () => {
    listen.classList.toggle("playing", !audio.paused);
    listen.title = audio.paused ? "Hear my name" : "Stop playback";
    listen.setAttribute("aria-label", listen.title);
  };
  // With scripts off the link still opens the recording directly.
  listen.setAttribute("role", "button");
  listen.addEventListener("keydown", e => {
    if (e.key === " ") {
      e.preventDefault();
      if (!e.repeat) listen.click();
    }
  });
  listen.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!audio.paused) {
      audio.pause();
      return;
    }
    audio.currentTime = 0;
    audio.play().catch(error => {
      if (error.name !== "AbortError") location.href = listen.href;
    });
  });
  for (const event of ["play", "pause", "ended"]) audio.addEventListener(event, playback);

  const button = document.getElementById("copy");
  const address = document.querySelector('#contact [data-field="email"]');
  const feedback = document.getElementById("feedback");
  let timer;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(address.textContent.trim());
      button.classList.add("copied");
      feedback.textContent = "Copied";
    } catch {
      button.classList.remove("copied");
      const range = document.createRange();
      range.selectNodeContents(address);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      feedback.textContent = "Address selected. Use Copy to save it.";
    }
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove("copied");
      feedback.textContent = "";
    }, 3000);
  });
  button.hidden = false;
}
if (typeof document !== "undefined") {
  if (document.getElementById("precision")) setUpExample();
  if (document.getElementById("pronounce")) setUpProfile();
}

// Keep bookmarks from the earlier, single-page portfolio usable.
function legacyDestination(search,hash) {
  const id=hash.slice(1);
  const archivePage=new URLSearchParams(search).get("view")==="supervision";
  if (id==="archive" || id==="filters" || /^project-[a-zA-Z0-9]+$/.test(id)) return "supervision.html"+hash;
  if (["units","approach","isn403","evaluations","program","assessment","accreditation","software","training","evidence","mentoring"].includes(id)) return "teaching.html"+hash;
  if (["equivalence","power","intervals","effects","randomisation","synthesis","missing","jamovi"].includes(id)) return "resources.html"+hash;
  if (["mindfulness","apps","presentations"].includes(id)) return "research.html"+hash;
  if (archivePage && ["how","doctoral","enquiries"].includes(id)) return "supervision.html"+hash;
  return archivePage && ["","archive","supervision","top","about"].includes(id) ? "supervision.html" : "";
}
function setUpPortfolio() {
  const home=document.body.dataset.page==="index";
  const reveal=hash=>{
    if (home) {
      const target=legacyDestination(location.search,hash);
      if (target) { location.replace(target);return; }
    }
    const element=document.getElementById(hash.slice(1));
    if(element && element.tagName==="DETAILS") element.open=true;
  };
  reveal(location.hash);
  window.addEventListener("hashchange",()=>reveal(location.hash));
  for (const a of document.querySelectorAll("#chapters a")) {
    a.addEventListener("click",e=>{
      if (!e.ctrlKey&&!e.shiftKey&&!e.metaKey&&!e.altKey) reveal(a.hash);
    });
  }
}

function setUpArchive() {
  const get=id=>document.getElementById(id);
  const year=get("year-filter"), degree=get("degree-filter"), search=get("topic-filter");
  const projects=Array.from(document.querySelectorAll(".project"));
  const clear=get("archive-reset"), status=get("archive-status");
  const normal=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’"().-]/g,"").trim();
  const counted=n=>n+" "+(n===1?"thesis":"theses");
  function update(){
    const needle=normal(search.value);
    const active=Boolean(year.value||degree.value||needle);
    let records=0,shown=0;
    for (const project of projects) {
      let total=0;
      const labels=normal(project.querySelector(".project-name").textContent+" "+project.querySelector(".project-design").textContent);
      for (const part of project.querySelectorAll(".cohort")) {
        const match=(!year.value||part.dataset.year===year.value)&&(!degree.value||part.dataset.degree===degree.value);
        let n=0;
        for(const item of part.querySelectorAll("li")){
          item.hidden=!match||!(labels.includes(needle)||normal(item.textContent).includes(needle));
          if(!item.hidden) n+=Number(item.dataset.n);
        }
        total+=n;
        part.hidden=n===0;
      }
      project.hidden=total===0;
      project.open=active&&total>0;
      project.querySelector(".quantity").textContent=counted(total);
      if(total){ shown++; records+=total; }
    }
    clear.hidden=!active;
    status.textContent=records?counted(records)+" across "+shown+(shown===1?" project":" projects"):"No matching theses. Try another year, degree or search term.";
  }
  year.addEventListener("change",update);
  degree.addEventListener("change",update);
  search.addEventListener("input",update);
  clear.addEventListener("click",()=>{
    year.value=degree.value=search.value="";
    update();
    search.focus({preventScroll:true});
  });
  get("filters").hidden=false;
  get("search-entry").hidden=false;
  if(year.value||degree.value||search.value)update();
}

// Independent, normally distributed outcomes with a known common SD.
// Evaluate the standard normal CDF using the error function approximation.
function normalCDF(x){
  const z=Math.abs(x)/Math.SQRT2;
  const t=1/(1+.3275911*z);
  const tail=.5*(((((1.061405429*t-1.453152027)*t+1.421413741)*t-.284496736)*t+.254829592)*t)*Math.exp(-z*z);
  return x<0?tail:1-tail;
}
function teachingValues(key,x){
  if(key==="power"||key==="intervals"){
    const se=10*Math.sqrt(2/x), z=1.959963984540054;
    return {low:4-z*se,high:4+z*se,power:normalCDF(4/se-z)+normalCDF(-4/se-z)};
  }
  if(key==="effects")return {d:4/x};
  if(key==="synthesis"){
    const b=1/(x*x);
    return {share:b/(1+b),effect:(2+6*b)/(1+b)};
  }
  if(key==="missing")return {mean:(64+2*x)/10,difference:(64+2*x)/10-4};
}
function setUpLessons() {
  const get=id=>document.getElementById(id);
  const nice=value=>value.toFixed(2).replace("-","−");
  for(const key of ["power","intervals","effects","synthesis","missing"]){
    const slider=get(key+"-input");
    function show() {
      const x=Number(slider.value), v=teachingValues(key,x);
      get(key+"-value").textContent=String(x).replace("-","−");
      let answer;
      if(key==="power"){
        const percent=(100*v.power).toFixed(1)+"%";
        get("power-bar").style.width=percent;
        answer="At "+x+" per group, power is "+percent+".";
      } else if(key==="intervals"){
        get("ci-line").style.width=((v.high-v.low)/20*100)+"%";
        answer="At "+x+" per group, the 95% CI runs from "+nice(v.low)+" to "+nice(v.high)+" points.";
      } else if(key==="effects"){
        answer="The mean difference is "+nice(v.d)+(v.d===1?" standard deviation.":" standard deviations.");
      } else if(key==="synthesis"){
        answer="Study B has "+(100*v.share).toFixed(1)+"% of the weight. The pooled difference is "+nice(v.effect)+" points.";
      } else{
        answer="The course average is "+nice(v.mean)+". The difference from the waitlist is "+nice(v.difference)+" points.";
      }
      get(key+"-result").textContent=answer;
      slider.setAttribute("aria-valuetext",x+". "+answer);
    }
    slider.addEventListener("input",show);
    slider.closest(".interactive").hidden=false;
    show();
  }
  const allocate=get("reassign");
  allocate.hidden=false;
  let draw=1;
  allocate.addEventListener("click",()=>{
    const data=[4,7,9,10,11,13,5,7,10,13,15,16];
    for(let i=data.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [data[i],data[j]]=[data[j],data[i]];
    }
    const groups=[data.slice(0,6),data.slice(6)];
    const [a,b]=groups.map((scores,i)=>{
      get(i?"scores-b":"scores-a").textContent=scores.join(", ");
      return scores.reduce((m,n)=>m+n,0)/scores.length;
    });
    get("scores-result").textContent="Allocation "+(++draw)+". The means are "+nice(a)+" and "+nice(b)+". A minus B is "+nice(a-b)+".";
  });
  const order=get("order");
  order.closest(".interactive").hidden=false;
  function compare(){
    const difference=4*Number(order.value);
    const margin=2.10092204024096*8*Math.sqrt(2/10);
    get("order-result").textContent="Mean difference "+nice(difference)+" points, 95% CI ["+nice(difference-margin)+", "+nice(difference+margin)+"].";
  }
  order.addEventListener("change",compare);
  compare();
}
if (typeof window!=="undefined" && typeof document!=="undefined") {
  setUpPortfolio();
  if (document.getElementById("topic-filter")) setUpArchive();
  if (document.getElementById("power-input")) setUpLessons();
}

function setUpContents() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar || typeof window === "undefined" || !window.matchMedia) return;
  const menu = document.getElementById("menu");
  const here = document.getElementById("here");
  const small = window.matchMedia("(max-width: 55rem)");
  const chapters = Array.from(document.querySelectorAll("#chapters a"), link => ({
    link,
    section: document.getElementById(link.hash.slice(1))
  })).filter(entry => entry.section && !entry.link.closest("[hidden]"));
  if (!chapters.length) return;

  function expand(value) {
    sidebar.classList.toggle("open", value);
    menu.setAttribute("aria-expanded", String(value));
  }
  function layout() {
    expand(false);
    menu.hidden = !small.matches;
    markSection();
  }

  // Read the document position without scrolling it or changing the URL.
  let current;
  function markSection() {
    const edge = (small.matches ? menu.getBoundingClientRect().bottom : 0) + 36;
    let next = chapters[0];
    for (const chapter of chapters) {
      if (chapter.section.getBoundingClientRect().top > edge) break;
      next = chapter;
    }
    // Several of the final headings can share the same scroll position.
    if ((window.scrollY > 0 || location.hash) && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
      next = chapters.find(chapter => chapter.link.hash === location.hash &&
        chapter.section.getBoundingClientRect().top >= -2) || chapters[chapters.length - 1];
    }
    if (next === current) return;
    for (const {link} of chapters) link.removeAttribute("aria-current");
    next.link.setAttribute("aria-current", "location");
    here.textContent = next.link.textContent.trim();
    current = next;
  }
  let queued = false;
  function track() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(() => {
      queued = false;
      markSection();
    });
  }
  menu.addEventListener("click", () => expand(!sidebar.classList.contains("open")));
  sidebar.addEventListener("click", event => {
    if (event.target.closest("a")) expand(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && sidebar.classList.contains("open")) {
      expand(false);
      menu.focus({preventScroll:true});
    }
  });
  function dismiss(event) {
    if (sidebar.classList.contains("open") && !sidebar.contains(event.target)) expand(false);
  }
  document.addEventListener("pointerdown", dismiss);
  document.addEventListener("focusin", dismiss);
  window.addEventListener("scroll", track, {passive:true});
  window.addEventListener("resize", track);
  document.addEventListener("toggle", track, true);
  window.addEventListener("hashchange", track);
  window.addEventListener("pageshow", track);
  if (small.addEventListener) small.addEventListener("change", layout);
  else small.addListener(layout);
  sidebar.classList.add("enhanced");
  layout();
}

if (typeof document !== "undefined") setUpContents();
