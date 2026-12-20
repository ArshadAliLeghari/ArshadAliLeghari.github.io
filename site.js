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

  const imageUrl = (name, width) => '/assets/' + name + (width ? '-' + width : '') + '.webp';
  const imageSet = name => [480,768,1120,1536].map(w=>imageUrl(name,w===1536 ? 0 : w)+' '+w+'w').join(', ');
  // A printed project stays in front until a visitor turns the stack.
  const spotlight = one('.showcase');
  const front = one('.print');
  const proofs = one('.proofs');
  const controls = one('.print-controls');
  const announcement = one('.announcer');
  const prints = [
    ['hautefire','sneaker','iOS app'],
    ['kiteworks','enterprise','Enterprise web'],
    ['healthclinicmd','patient','CRM & web'],
    ['preime',null,'Shopify'],
    ['zmobility','zmobility-banner','SaaS dashboards','Illustration of a wheelchair beside layered inventory and analytics charts'],
    ['ntsuites','ntsuites-banner','API integration','Illustration of a miniature floor plan with green and amber office suites']
  ].map(([id,image,label,alt])=>({project:projects.find(p=>p.id===id),image,label,alt}));
  const backs = ['left','right'].map(side=>{
    const img = new Image(480,320);
    img.className='back-print '+side;
    img.alt='';
    img.draggable=false;
    img.fetchPriority='low';
    img.setAttribute('aria-hidden','true');
    one('.prints').insertBefore(img,front);
    return img;
  });
  const deck = one('.prints',proofs);
  front.draggable=false;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let selected=0, ghost=null, start=null, dragging=false, swiped=false;
  const at = step => prints[(selected+step+prints.length)%prints.length];
  const count = n => String(n).padStart(2,'0');
  const limited = (n,max) => Math.min(max,Math.max(-max,n));
  const pose = (x,y,roll,tilt,scale=1) =>
    `perspective(850px) translate3d(${x}px,${y}px,0) rotateZ(${roll}deg) rotateY(${tilt}deg) scale(${scale})`;
  const deckWidth = () => front.offsetWidth;
  const animOptions = {duration:610,easing:'linear'};
  const transitions = new Set();
  function animateCard(node,frames,options=animOptions) {
    const animation=node.animate(frames,options);
    transitions.add(animation);
    const discard=()=>transitions.delete(animation);
    animation.addEventListener('finish',discard,{once:true});
    animation.addEventListener('cancel',discard,{once:true});
    return animation;
  }
  function wipeMotion() {
    transitions.forEach(animation=>animation.cancel());
    transitions.clear();
    ghost?.remove();
    ghost=null;
  }
  motion.addEventListener('change',wipeMotion);
  function fan() {
    backs.forEach((img,i)=>{
      const next=at(i===0?1:-1);
      img.src=next.image ? imageUrl(next.image,480) : next.project.screen;
    });
    one('.print-count span').textContent=count(selected+1);
    controls.style.setProperty('--position', selected);
  }
  function pickup() {
    const outgoing=document.createElement('div');
    outgoing.className=front.className+' print-ghost';
    outgoing.setAttribute('aria-hidden','true');
    const oldImage=one('img',front);
    const copy=oldImage.cloneNode(false);
    copy.removeAttribute('srcset');
    copy.removeAttribute('fetchpriority');
    copy.src=oldImage.currentSrc||oldImage.src;
    copy.alt='';
    outgoing.append(copy,one('.print-title',front).cloneNode(true));
    deck.append(outgoing);
    return outgoing;
  }
  function turn(step,drag=0,restAtRelease=null) {
    wipeMotion();
    const animated=!motion.matches&&typeof front.animate==='function';
    if(animated)ghost=pickup();
    selected=(selected+step+prints.length)%prints.length;
    const {project:p,image,label,alt}=at(0);
    const picture=one('img',front);
    if (image) picture.srcset=imageSet(image);
    else picture.removeAttribute('srcset');
    picture.src=image ? imageUrl(image,768) : p.screen;
    picture.alt=alt??(p.title+(image?' project illustration':' product preview'));
    front.classList.toggle('screen-print',!image);
    front.href=p.url;
    front.setAttribute('aria-label','View '+p.title+' case study');
    one('b',front).textContent=p.title;
    one('.print-title span',front).textContent=label;
    announcement.textContent=p.title+', '+label+', '+(selected+1)+' of '+prints.length;
    fan();
    if(!animated)return;
    const side=-step, width=deckWidth(), reach=Math.min(width*.21,104);
    const outgoing=ghost;
    const resting=restAtRelease||getComputedStyle(front).transform;
    const settle='cubic-bezier(.2,.8,.24,1)';
    outgoing.style.transform=resting;
    animateCard(outgoing,[
      {transform:pose(drag,0,limited(drag*.11,11)+2,limited(-drag*.18,13)),opacity:1,offset:0,easing:settle},
      {transform:pose(side*reach,-23,side*17,-side*22,1.025),opacity:1,offset:.44,easing:'ease-in-out'},
      {transform:pose(side*reach*1.16,12,side*25,-side*40,.91),opacity:0,offset:.84},
      {transform:pose(side*reach*1.16,12,side*25,-side*40,.91),opacity:0,offset:1}
    ],{...animOptions,fill:'forwards'}).addEventListener('finish',()=>{
      outgoing.remove();
      if(ghost===outgoing)ghost=null;
    },{once:true});
    // The next print rises from the side where it was visible in the fan.
    animateCard(front,[
      {transform:pose(side*reach*.40,11,side*10,-side*10,.945),offset:0,easing:settle},
      {transform:pose(-side*6,-7,-side*1.7,side*3,1.008),offset:.74,easing:'ease-out'},
      {transform:resting,offset:1}
    ]);
    backs.forEach((card,i)=>{
      const direction=i===0?-1:1;
      const base=getComputedStyle(card).transform;
      animateCard(card,[
        {transform:base,offset:0,easing:settle},
        {transform:pose(direction*(width*.085+12),6,direction*16,0,.99),offset:.35,easing:settle},
        {transform:base,offset:1}
      ],{...animOptions,duration:680,delay:i===0?18:48});
    });
  }
  fan();
  controls.hidden=false;
  all('button',controls).forEach((button,i)=>button.addEventListener('click',()=>turn(i?1:-1)));
  spotlight.addEventListener('keydown',e=>{
    if(e.metaKey || e.ctrlKey || e.altKey || !['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    turn(e.key==='ArrowRight'?1:-1);
  });
  // Wait for clear horizontal intent before taking over the pointer.
  front.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
    start={id:e.pointerId,x:e.clientX,y:e.clientY,drag:0};
    swiped=false;
  });
  addEventListener('pointermove',e=>{
    if(!start||e.pointerId!==start.id)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    if(!dragging){
      if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){start=null;return}
      if(Math.abs(dx)<10||Math.abs(dx)<Math.abs(dy)*1.4)return;
      dragging=true;
      wipeMotion();
      if(!motion.matches)front.classList.add('print-dragging');
      front.setPointerCapture?.(e.pointerId);
    }
    start.drag=limited(dx*.56,Math.min(deckWidth()*.21,104));
    if(!motion.matches)front.style.transform=pose(start.drag,0,limited(start.drag*.11,11)+2,limited(-start.drag*.18,13));
  },{passive:true});
  function release(e,cancelled=false) {
    if(!start||e.pointerId!==start.id)return;
    const {x,drag}=start;
    const wasDragging=dragging;
    const restingFrom=front.style.transform;
    start=null;
    dragging=false;
    front.style.removeProperty('transform');
    const resting=restingFrom?getComputedStyle(front).transform:null;
    front.classList.remove('print-dragging');
    if(!wasDragging)return;
    const dx=e.clientX-x;
    const released=!cancelled&&Math.abs(dx)>Math.min(76,Math.max(40,deckWidth()*.12));
    swiped=!cancelled;
    if(released)turn(dx<0?1:-1,drag,resting);
    else if(restingFrom&&!motion.matches&&front.animate)animateCard(front,
      [{transform:restingFrom},{transform:resting}],
      {duration:330,easing:'cubic-bezier(.2,.8,.24,1)'});
  }
  addEventListener('pointerup',e=>release(e));
  addEventListener('pointercancel',e=>release(e,true));
  front.addEventListener('lostpointercapture',e=>{if(e.target===front)release(e,true)});
  front.addEventListener('click',e=>{
    if(swiped&&e.detail){e.preventDefault();swiped=false}
  });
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
    if (brief) {
      history.replaceState(history.state, '', location.pathname + location.search + '#contact');
      one('#contact').scrollIntoView({behavior:'instant'});
      openBrief(brief.focus);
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
  const nav = all('.desktop-nav a');
  const strip = one('.strip');
  strip.after(strip.cloneNode(true));
  const pick = all('.view-pick button');
  pick.forEach((b,i)=>b.addEventListener('click',()=>{
    one('.work-grid').classList.toggle('rows',i===1);
    pick.forEach(control=>control.setAttribute('aria-pressed',String(control===b)));
    updatePage();
  }));
  const shots = all('.picture');
  let scrollFrame;
  function updatePage(){
    bar.classList.toggle('pinned',scrollY>12);
    let current='';
    for(const section of sections) if(section.getBoundingClientRect().top<innerHeight*.38)current='#'+section.id;
    nav.forEach(link=>{
      if(link.hash===current)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
    for(const photo of shots){
      const b=photo.parentElement.getBoundingClientRect();
      if(b.top>innerHeight||b.bottom<0)continue;
      const p=(innerHeight-b.top)/(innerHeight+b.height)-.5;
      photo.style.setProperty('--offset',(p*10).toFixed(2)+'%');
    }
    scrollFrame=null;
  }
  function queue(){if(!scrollFrame)scrollFrame=requestAnimationFrame(updatePage)}
  window.addEventListener('scroll',queue,{passive:true});
  window.addEventListener('resize',queue);
  if('IntersectionObserver' in window){
    const appear=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.add('shown');appear.unobserve(e.target)}
    }),{rootMargin:'0px 0px 34px'});
    all('.reveal').forEach(node=>appear.observe(node));
    document.documentElement.classList.add('js');
  }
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
