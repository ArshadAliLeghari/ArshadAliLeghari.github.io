'use strict';
(() => {
  const one = (s, scope = document) => scope.querySelector(s);
  const all = (s, scope = document) => Array.from(scope.querySelectorAll(s));
  const record = (kind, key, related) =>
    document.dispatchEvent(new CustomEvent('portfolio-action',{detail:{kind,key,related}}));
  // The static cards also supply the labels for the film and the print stack.
  const projects = all('#project-list [data-work]').map(el=>({
    id:el.dataset.work, focus:el.dataset.service, area:el.dataset.area,
    title:one('h3',el).textContent, caption:one('p',el).textContent,
    url:el.getAttribute('href'), screen:one('img',el).getAttribute('src')
  }));

  // Short and long dry bristles trace separate paths under the italic type.
  const brush=one('#underline').getContext('2d');
  if(brush) {
    let seed=1374;
    const random=()=>((seed=seed*16807%2147483647)/2147483647);
    brush.strokeStyle='#f3501b';
    for(let i=0;i<155;i++){
      const v=random()-.5;
      const x=10+random()*64+Math.abs(v)*12, end=906-random()**3*230;
      const d=random()*12;
      brush.globalAlpha=.24+random()*.56;
      brush.lineWidth=.8+random()*2.6;
      brush.beginPath();
      brush.moveTo(x,67+v*37+d);
      brush.bezierCurveTo(145+random()*48,28+v*43,556+random()*63,-9+v*32+d,end,32+v*6+d);
      brush.stroke();
    }
  }

  const draft = one('#draft'), reel = one('#reel');
  const artState = () => {
    const blocked = !!one('dialog[open]');
    document.body.classList.toggle('lock',blocked);
    document.dispatchEvent(new CustomEvent('art-state',{detail:{blocked}}));
  };
  const modal = dialog => {
    if (!dialog.open) dialog.showModal();
    artState();
    dialog.scrollTop = 0;
    one('.close', dialog).focus({preventScroll: true});
  };
  function route() {
    if (document.getElementById(location.hash.slice(1))?.matches('.service-list details')) showService();
    const legacy = projects.find(p => location.hash === '#project/' + p.id);
    if (legacy) { location.replace(legacy.url); return; }
    const brief = projects.find(p => location.hash === '#brief/' + p.id);
    const request = all('input[name=service]',form).find(option=>location.hash==='#brief/'+option.dataset.service);
    if (brief || request) {
      history.replaceState(history.state, '', location.pathname + location.search + '#contact');
      one('#contact').scrollIntoView({behavior:'instant'});
      openBrief(brief?.focus || request.dataset.service);
    }
  }
  window.addEventListener('hashchange', route);
  for (const dialog of [draft, reel]) {
    one('.close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', artState);
  }
  // Section navigation, image parallax and scroll entrances.
  const bar = one('.masthead'), sections = all('main > section[id]');
  const nav = all('.desktop-nav a[href^="#"], .desktop-nav a[href^="/#"]');
  const strip = one('.strip');
  strip.after(strip.cloneNode(true));
  let scrollFrame;
  function updatePage(){
    bar.classList.toggle('pinned',scrollY>12);
    let current='';
    for(const section of sections) if(section.getBoundingClientRect().top<innerHeight*.38)current='#'+section.id;
    nav.forEach(link=>{
      if(current && link.hash===current)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    scrollFrame=null;
  }
  function queue(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updatePage)}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  artState();
  updatePage();
  window.addEventListener('pageshow',queue);
  const accordions=all('.service-list details');
  const icons=all('.chip-icon');
  const setIcon=()=>icons.forEach((icon,i)=>{
    const active=accordions.findIndex(el=>el.open);
    icon.style.display= i===(active===-1?accordions.length:active)?'':'none';
  });
  setIcon();
  if ('IntersectionObserver' in window) {
    const art= new IntersectionObserver(entries=>entries.forEach(e=>e.target.classList.toggle('in-view',e.isIntersecting)));
    for(const key of ['.services-grid','#contact'])art.observe(one(key));
  }
  accordions.forEach(detail=>detail.addEventListener('toggle',()=>{
    if(detail.open)accordions.forEach(other=>{if(other!==detail)other.open=false});
    setIcon();queue();
  }));

  function showService(){
    const item=accordions.find(d=>'#'+d.id===location.hash);
    if(!item)return;
    for(const row of accordions) row.open=(row===item);
    setIcon();
    requestAnimationFrame(()=>item.scrollIntoView({block:'start',behavior:'instant'}));
  }
  accordions.forEach(item=>one('summary',item).addEventListener('click',()=>{
    if(!item.open) record('service',item.dataset.service);
  }));
  window.addEventListener('hashchange',()=>{
    const target=accordions.find(d=>'#'+d.id===location.hash);
    if(target)record('service',target.dataset.service);
  });

  // A silent, seekable 24-second sequence of public product screenshots.
  // Use the same local assets as the case studies. Only prepare the film on request.
  const film=one('#frames'), filmTitle=one('#film-project'), play=one('#reel-play'),
    timeline=one('.reel-controls input'), timecode=one('.timecode');
  const sequence = projects.map(p=>p.screen);
  let time=0, playing=false, reelFrame, startAt=0, index=-1;
  const duration=Number(timeline.max), interval=duration/sequence.length;
  const tc=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
  function drawFilm(){
    const i=Math.min(Math.floor(time/interval),sequence.length-1);
    const t=Math.min(1,(time-i*interval)/interval);
    if(i!==index){
      for(const n of new Set([Math.max(0,i-1),i,i+1])) {
        const image=film.children[n];
        if(image && !image.hasAttribute('src')){
          image.src=sequence[n];
        }
      }
      const p=projects[i];
      filmTitle.href=p.url;
      one('.film-label',filmTitle).textContent=p.area;
        one('strong',filmTitle).textContent=p.title;
      one('.film-description',filmTitle).textContent=p.caption;
      filmTitle.animate?.([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:560,easing:'cubic-bezier(.2,.8,.2,1)'});
      Array.from(film.children).forEach((image,n)=>{
        image.hidden=n!==i&&n!==i-1;
        image.style.clipPath='none';
      });
      index=i;
    }
    const current=film.children[i];
    const progress=1-(1-Math.min(1,t*5.8))**3;
    current.style.clipPath=playing&&i&&progress<1?'inset(0 '+(100-progress*100)+'% 0 0)':'none';
    current.style.transform='scale('+(i%2?1.02+.12*t:1.15-.14*t)+')';
    timeline.value=time;
    const display=tc(time)+' / '+tc(duration);
    if(timecode.textContent!==display)timecode.textContent=display;
  }
  function filmTick(now){
    time=Math.max(0,Math.min(duration,(now-startAt)/1000));
    drawFilm();
    if(time>=duration){playFilm(false);return}
    reelFrame=requestAnimationFrame(filmTick);
  }
  function playFilm(value){
    cancelAnimationFrame(reelFrame);
    playing=value;
    if(playing){
      if(time>=duration)time=0;
      startAt=performance.now()-time*1000;
      reelFrame=requestAnimationFrame(filmTick);
    }
    const label=playing?'Pause showreel':time>=duration?'Replay showreel':'Play showreel';
    play.title=label;play.setAttribute('aria-label',label);
    one('use',play).setAttribute('href',playing?'#pause':'#play');
  }
  one('#open-reel').addEventListener('click',()=>{
    if(!film.childElementCount)for(const src of sequence){
      const img=new Image(1536,1024);img.alt='';img.decoding='async';img.hidden=true;film.append(img);
    }
    modal(reel);
    index=-1;time=0;drawFilm();playFilm(true);
  });
  play.addEventListener('click',()=>playFilm(!playing));
  timeline.addEventListener('input',()=>{
    time=Number(timeline.value);
    startAt=performance.now()-time*1000;
    if(!playing)playFilm(false);
    drawFilm();
  });
  reel.addEventListener('keydown',e=>{
    if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();playFilm(!playing)}
  });
  reel.addEventListener('close',()=>playFilm(false));
  filmTitle.addEventListener('click',e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey)reel.close()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&reel.open)playFilm(false)});

  const exactTime = new Intl.DateTimeFormat('en-US', {timeZone:'Asia/Karachi', hour:'numeric',minute:'2-digit'});
  const clock = one('#clock');
  function updateTime() {
    const now = new Date();
    clock.textContent = exactTime.format(now);
    clock.dateTime = now.toISOString();
  }
  updateTime();
  setInterval(updateTime, 20000);

  const form = one('#brief-form'), ready = one('#ready'), project = one('#project');
  const message = one('#intro-text'), feedback = one('#feedback');
  const projectError=one('#project-error'), timelineField=one('#timeline');
  const selectedService = () => one('input[name="service"]:checked',form)?.dataset.service || 'web';
  function openBrief(focus) {
    if(focus){
      const option=all('input[name="service"]',form).find(r=>r.dataset.service===focus);
      if(option && selectedService()!==focus) {
        option.checked=true;
        // Keep any existing description and date for the visitor to review.
        ready.hidden=true;
        form.hidden=false;
      }
    }
    modal(draft);
    record('open',focus);
  }
  all('[data-brief]').forEach(btn=>btn.addEventListener('click',()=>{
    record('service',btn.dataset.brief);
    openBrief(btn.dataset.brief);
  }));
  one('#draft-open').addEventListener('click', () => openBrief());
  route();
  const projectIssue=()=>{
    const length=project.value.trim().length;
    return length<10 ? 'Describe your project in at least 10 characters.'
      : length>1200 ? 'Shorten your description to 1,200 characters or less.' : '';
  };
  function showProjectError(issue) {
    projectError.textContent=issue;
    projectError.hidden=!issue;
    if(issue) project.setAttribute('aria-invalid','true');
    else project.removeAttribute('aria-invalid');
  }
  project.addEventListener('input',()=>{
    project.setCustomValidity('');
    if(project.hasAttribute('aria-invalid')) showProjectError(projectIssue());
  });
  project.addEventListener('invalid',()=>showProjectError(projectIssue()));
  form.addEventListener('submit', event => {
    // A draft is assembled in memory, not submitted. There is no inbox or
    // public submission endpoint for bots to fill; LinkedIn handles sending.
    event.preventDefault();
    const data = new FormData(form), content = project.value.trim(), date = timelineField.value.trim();
    const issue=projectIssue();
    if(issue) {
      project.setCustomValidity(issue);
      showProjectError(issue);
      project.focus();
      return;
    }
    showProjectError('');
    if (date.length>100 || !one('input[name="service"]:checked',form)) return;
    message.value = 'Hi Arshad, I’m looking for help with ' + data.get('service') + '.\n\n' + content +
      (date ? '\n\nOur target date is ' + date.replace(/[.]$/, '') + '.' : '') +
      '\n\nWould you be open to a quick conversation about scope and availability?';
    feedback.textContent = '';
    form.hidden = true;
    ready.hidden = false;
    draft.scrollTop = 0;
    message.focus({preventScroll:true});
    record('create',selectedService());
  });
  message.addEventListener('input', () => { feedback.textContent = ''; });
  one('#copy-brief').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.value);
      record('copy',selectedService());
      feedback.textContent = 'Copied. Open LinkedIn and paste your message.';
    } catch {
      message.focus();
      message.select();
      feedback.textContent = 'Your text is selected. Use Copy on your device, then paste it into LinkedIn.';
    }
  });
  one('#edit-draft').addEventListener('click', () => {
    ready.hidden = true;
    form.hidden = false;
    draft.scrollTop = 0;
    project.focus({preventScroll:true});
  });
})();
