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

// Old internal links still refer to the summaries on the earlier homepage.
const earlierSections = new Map(Object.entries({
  "units-taught":"units", "teaching-links":"isn403", "approach":"isn403",
  "thesis-archive":"archive", "archive-title":"archive", "service-title":"service",
  "curriculum-summary":"leadership", "equivalence-example":"equivalence",
  "exercise-links":"resources", "completed-trials":"guide", "research-projects":"guide"
}));

function setUpPortfolio() {
  const bar = document.getElementById("bookbar");
  const panels = Array.from(document.querySelectorAll("[data-panel]"));
  const projects = Array.from(document.querySelectorAll(".project"));
  const sectionFor = hash => document.getElementById(earlierSections.get(hash.slice(1)) || hash.slice(1));

  // Grouped native details handle disclosure even without scripts. Use the
  // same boundaries on browsers that do not support the name attribute yet.
  function openPanel(panel) {
    const group = panel.getAttribute("name");
    if (group) {
      for (const other of panels) {
        if (other !== panel && other.open && other.getAttribute("name") === group) other.open = false;
      }
    }
    // A search may deliberately show matches from several projects at once.
    if (panel.classList.contains("project") && document.getElementById("archive-reset").hidden) {
      for (const other of projects) if (other !== panel && other.open) other.open = false;
    }
    panel.open = true;
  }
  function showTarget(target) {
    if (!target) return;
    const project = target.closest(".project");
    if (project && project.hidden) {
      document.getElementById("archive-reset").click();
      address("#"+project.id);
    }
    const parents = [];
    for (let panel=target.closest("details"); panel; panel=panel.parentElement?.closest("details")) {
      parents.unshift(panel);
    }
    for (const panel of parents) openPanel(panel);
  }
  function address(hash) {
    if (hash === location.hash) return;
    // Change the copyable link without forcing a jump when reading in place.
    try { window.history.replaceState(window.history.state, "", hash); }
    catch { /* Some local file viewers disable history changes. */ }
  }

  for (const panel of [...panels, ...projects]) {
    const summary=panel.querySelector("summary");
    summary.addEventListener("click", event => {
      if (event.defaultPrevented || event.target.closest("a")) return;
      event.preventDefault();
      const wasOpen=panel.open;
      const oldTop=summary.getBoundingClientRect().top;
      if (wasOpen) {
        panel.open=false;
        const from=sectionFor(location.hash);
        if (from && panel.contains(from)) {
          address(panel.classList.contains("project") ? "#archive" : "#"+panel.closest("section").id);
        }
      } else {
        openPanel(panel);
        address("#"+panel.id);
      }
      // Closing a long exercise above this one can move the selected row by
      // a screen or more. Keep that row under the pointer where possible.
      const after=summary.getBoundingClientRect().top;
      const minY=bar.getBoundingClientRect().bottom+10;
      const maxY=wasOpen ? window.innerHeight-40 : window.innerHeight-Math.min(200,window.innerHeight*.34);
      const desired=Math.max(minY,Math.min(oldTop,maxY));
      if (Math.abs(after-desired)>1) window.scrollBy(0,after-desired);
    });
  }

  // A filter can replace or close the bookmarked project. Link back to the
  // archive instead of leaving an unrelated project in the address bar.
  function searchChanged() {
    if (location.hash.startsWith("#project-")) address("#archive");
  }
  for (const control of ["topic-filter","year-filter","degree-filter","archive-reset"]) {
    const input = document.getElementById(control);
    if (input) input.addEventListener(control==="archive-reset"?"click":control==="topic-filter"?"input":"change",searchChanged);
  }

  // Open the destination before the browser follows the anchor. Repeated
  // clicks on the same link work even when no hashchange event fires.
  for (const a of document.querySelectorAll("#chapters a")) {
    a.addEventListener("click",event=>{
      if (event.ctrlKey || event.shiftKey || event.metaKey || event.altKey) return;
      const target=sectionFor(a.hash);
      showTarget(target);
      if (target && event.detail===0) {
        const focus=target.tagName==="DETAILS" ? target.querySelector("summary") : target;
        if (focus===target) focus.setAttribute("tabindex","-1");
        window.requestAnimationFrame(()=>focus.focus({preventScroll:true}));
      }
    });
  }
  function readAddress(initial=false) {
    const archiveLink=initial && new URLSearchParams(location.search).get("view")==="supervision";
    const hash=archiveLink && ["","#top","#about","#supervision"].includes(location.hash)
      ? "#archive" : location.hash;
    if (!hash) return;
    const target=sectionFor(hash);
    if (!target) return;
    const adjusted=hash!==location.hash || earlierSections.has(hash.slice(1));
    const closed=target.closest("details") && !target.closest("details").open;
    if (adjusted) address("#"+target.id);
    showTarget(target);
    if (adjusted || closed) {
      window.requestAnimationFrame(()=>{
        if (sectionFor(location.hash)===target) target.scrollIntoView({block:"start"});
      });
    }
  }
  readAddress(true);
  window.addEventListener("hashchange",()=>readAddress());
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
  if (document.getElementById("topic-filter")) setUpArchive();
  if (document.getElementById("power-input")) setUpLessons();
  setUpPortfolio();
}

function setUpContents() {
  const sidebar = document.getElementById("sidebar");
  if (!sidebar || typeof window === "undefined" || !window.matchMedia) return;
  const menu = document.getElementById("menu");
  const bar = document.getElementById("bookbar");
  const small = window.matchMedia("(max-width: 55rem)");
  const chapters = Array.from(sidebar.querySelectorAll("[data-chapter]"), item => ({
    item, title: item.querySelector(".chapter-link"), button: item.querySelector(".branch"),
    links: item.querySelectorAll("a"), list: item.querySelector(".subsections")
  }));
  const here = [];
  let current;
  function disclose(chapter, open) {
    chapter.list.hidden = !open;
    chapter.button.setAttribute("aria-expanded", String(open));
  }
  function follow(link) {
    if (sidebar.hidden || sidebar.scrollHeight <= sidebar.clientHeight) return;
    const pane = sidebar.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    if (link.classList.contains("chapter-link")) {
      const list = link.closest("[data-chapter]").querySelector(".subsections");
      if (!list.hidden) {
        const lower = Math.min(list.getBoundingClientRect().bottom, box.top + sidebar.clientHeight - 16);
        if (lower > pane.bottom) {
          sidebar.scrollTop += lower - pane.bottom + 8;
          return;
        }
      }
    }
    if (box.top < pane.top) sidebar.scrollTop -= pane.top - box.top + 8;
    else if (box.bottom > pane.bottom) sidebar.scrollTop += box.bottom - pane.bottom + 8;
  }
  function select(entry, explicit = false) {
    if (!entry || (entry === current && !explicit)) return;
    const chapter = entry.chapter;
    if (explicit || !current || current.chapter !== chapter) {
      for (const candidate of chapters) {
        disclose(candidate, candidate === chapter);
        candidate.item.classList.toggle("active", candidate === chapter);
      }
    }
    if (current) current.link.removeAttribute("aria-current");
    entry.link.setAttribute("aria-current", "location");
    current = entry;
    follow(chapter.list.hidden ? chapter.title : entry.link);
  }
  function showMenu(show) {
    sidebar.hidden = !show;
    menu.setAttribute("aria-expanded", String(show));
    if (show && current) follow(current.chapter.list.hidden ? current.chapter.title : current.link);
  }
  for (const chapter of chapters) {
    chapter.button.hidden = false;
    chapter.button.addEventListener("click", () => {
      const opening = chapter.list.hidden;
      for (const other of chapters) disclose(other, opening && other === chapter);
      follow(opening ? chapter.title : chapter.button);
    });
    for (const link of chapter.links) {
      link.removeAttribute("aria-current");
      const url = link.getAttribute("href");
      const section = url.startsWith("#") && document.getElementById(url.slice(1));
      const entry = section && {chapter, link, section, hash: url};
      if (entry) here.push(entry);
      link.addEventListener("click", event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        if (entry) select(entry, true);
        if (small.matches) showMenu(false);
      });
    }
  }

  // Only the links on this page participate in scroll tracking. Keep the
  // requested heading selected when several targets share the last screen.
  const byHash = () => here.find(entry => entry.hash === location.hash);
  function markSection() {
    const barBottom = bar.getBoundingClientRect().bottom;
    const edge = barBottom + 35;
    let first, last, latest;
    let firstY = Infinity, lastY = -Infinity, latestY = -Infinity;
    for (const entry of here) {
      const y = entry.section.getBoundingClientRect().top;
      if (y < firstY) { first = entry; firstY = y; }
      if (y > lastY) { last = entry; lastY = y; }
      if (y <= edge && y >= latestY) { latest = entry; latestY = y; }
    }
    let next = latest || first;
    const target = byHash();
    if (target && target.section.open) {
      const y = target.section.getBoundingClientRect().top;
      if (y >= barBottom - 2 && y <= window.innerHeight - 75 && next.chapter === target.chapter) next = target;
    }
    const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
    if (bottom) {
      if (target && target.section.getBoundingClientRect().top >= barBottom - 2) next = target;
      else if (window.scrollY > 1) next = last;
    }
    select(next);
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
  function layout() {
    showMenu(!small.matches);
    track();
  }
  menu.addEventListener("click", () => {
    if (sidebar.hidden && current) select(current, true);
    showMenu(sidebar.hidden);
    if (small.matches && !sidebar.hidden && current) {
      const target = current.chapter.list.hidden ? current.chapter.title : current.link;
      target.focus({preventScroll:true});
    }
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !sidebar.hidden && (small.matches || sidebar.contains(event.target))) {
      showMenu(false);
      menu.focus({preventScroll:true});
    }
  });
  function dismiss(event) {
    if (small.matches && !sidebar.hidden && !sidebar.contains(event.target) && !menu.contains(event.target)) {
      showMenu(false);
    }
  }
  document.addEventListener("pointerdown", dismiss);
  document.addEventListener("focusin", dismiss);
  window.addEventListener("hashchange", () => {
    select(byHash(), true);
    track();
  });
  window.addEventListener("scroll", track, {passive:true});
  window.addEventListener("resize", track);
  window.addEventListener("pageshow", track);
  document.addEventListener("toggle", track, true);
  if (small.addEventListener) small.addEventListener("change", layout);
  else small.addListener(layout);
  sidebar.classList.add("enhanced");
  menu.hidden = false;
  showMenu(!small.matches);
  select(byHash() || here[0], true);
  track();
}

if (typeof document !== "undefined") setUpContents();
