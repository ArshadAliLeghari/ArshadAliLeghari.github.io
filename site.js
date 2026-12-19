'use strict';
(() => {
  const one = (s, scope = document) => scope.querySelector(s);
  const all = (s, scope = document) => Array.from(scope.querySelectorAll(s));
  const record = (kind, key, related) =>
    document.dispatchEvent(new CustomEvent('portfolio-action',{detail:{kind,key,related}}));
  const projects = [
    {
      id: 'kiteworks', focus: 'web', title: 'Kiteworks', area: 'Enterprise cybersecurity',
      caption: 'A WordPress site in six languages', image: 'enterprise',
      alt: 'A concept for the Kiteworks website on a laptop', cover: 'glass', coverAlt: 'Illustration of stacked blue glass plates for the Kiteworks case study',
      role: 'Technical project manager',
      heading: 'Keeping six versions of a site in sync',
      first: 'A change to a Contact Sales form can look right in English and still break in another language. For more than three years, I’ve been the point of contact between Kiteworks and the developer. I turn requests into technical tasks and coordinate testing and release.',
      second: 'I worked on custom PHP templates, product and resource pages, and the Contact Sales forms. I helped resolve compatibility issues between Advanced Custom Fields, WPML and PHP, and coordinated checks in English, German, French, Spanish, Dutch and Japanese before production releases.',
      skills: ['WordPress', 'PHP', 'WPML', 'Release QA'],
      link: 'https://www.kiteworks.com/', action: 'Visit Kiteworks'
    },
    {
      id: 'healthclinicmd', focus: 'integrations', title: 'HealthClinicMD', area: 'Telehealth',
      caption: 'A patient journey and a CRM for clinic staff', image: 'patient',
      alt: 'A mobile appointment screen concept for HealthClinicMD', cover: 'clinic', coverAlt: 'Illustration of the HealthClinicMD telehealth website with a clinician and appointment card',
      role: 'Web developer',
      heading: 'Following a consultation request from both sides',
      first: 'Patients need to find a treatment, request a consultation and know when to sign in. Clinic staff need a place to work with those requests. I built the CRM and dashboard for HealthClinicMD and worked on the pages patients use to get started.',
      second: 'I built and updated responsive treatment pages and consultation forms, then tested registration and the handoff to patient login on desktop and mobile. One of my checks was whether a visitor starting on a treatment page could follow the whole path to the right form.',
      skills: ['CRM', 'Dashboards', 'Responsive web', 'QA'],
      link: 'https://healthclinicmd.com/schedule-a-consultation/', action: 'View consultation page'
    },
    {
      id: 'hautefire', focus: 'mobile', title: 'HauteFire', area: 'Consumer iOS',
      caption: 'Sharing a sneaker collection on iOS', image: 'track',
      alt: 'An orange and white sneaker being laced up on a running track', cover: 'sneaker', coverAlt: 'Illustration of a white and orange sneaker emerging from the HauteFire iPhone app',
      role: 'Mobile project lead',
      heading: 'Where does a shared sneaker link take you?',
      first: 'A collector can share a sneaker in a few taps. The tricky part is what happens on the recipient’s phone. I led the Swift and Firebase development team through changes to the sharing experience and reviewed the builds in TestFlight.',
      second: 'I coordinated changes to the native iOS share sheet, Universal Links that open shared content in the app, and an App Store fallback for people who haven’t installed HauteFire yet. Both paths were part of the release review.',
      skills: ['Swift', 'Firebase', 'Universal Links', 'TestFlight'],
      link: 'https://apps.apple.com/us/app/hautefire/id6504269473', action: 'View on the App Store'
    },
    {
      id: 'ntsuites', focus: 'integrations', title: 'NT Suites', area: 'Flexible office space',
      caption: 'Interactive office maps connected to OfficeRnD', image: 'plan',
      alt: 'Architectural model with an office highlighted in lime green', cover: 'architecture', coverAlt: 'Illustration of a modern office building with curved concrete floors',
      role: 'HBOX Digital team project',
      heading: 'Which offices are available on this floor?',
      first: 'A list can tell you a suite is available. A floor plan shows whether it’s near the entrance or tucked into a quiet corner. The HBOX Digital team connected the two for NT Suites.',
      second: 'The maps draw availability, pricing and dates from OfficeRnD. The same map system supports different floor plans, with a starting view for each floor and controls that keep the suite labels readable on a phone.',
      skills: ['OfficeRnD API', 'Floor plans', 'Mobile web'],
      link: 'https://ntsuites.com/', action: 'Visit NT Suites'
    }
  ];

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
    ['ntsuites','plan','API integration']
  ].map(([id,image,label])=>({project:projects.find(p=>p.id===id),image,label}));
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
  let selected=0;
  const at = step => prints[(selected+step+prints.length)%prints.length];
  const count = n => String(n).padStart(2,'0');
  function fan() {
    backs.forEach((img,i)=>{ img.src=imageUrl(at(i===0?1:-1).image,480); });
    one('.print-count span').textContent=count(selected+1);
    controls.style.setProperty('--position', selected);
  }
  function turn(step) {
    selected=(selected+step+prints.length)%prints.length;
    const {project:p,image,label}=at(0);
    const picture=one('img',front);
    picture.srcset=imageSet(image);
    picture.src=imageUrl(image,768);
    picture.alt=image===p.image?p.alt:p.coverAlt;
    front.href='#project/'+p.id;
    front.setAttribute('aria-label','View '+p.title+' case study');
    one('b',front).textContent=p.title;
    one('.print-title span',front).textContent=label;
    announcement.textContent=p.title+', '+label+', '+(selected+1)+' of '+prints.length;
    fan();
    if (front.animate) {
      const factor=matchMedia('(prefers-reduced-motion: reduce)').matches ? .15 : 1;
      front.getAnimations().filter(a=>a.id==='turn').forEach(a=>a.cancel());
      front.animate([
        {translate:step*10*factor+'% 0',rotate:step*7*factor+'deg',opacity:.28},
        {translate:'0% 0',rotate:'0deg',opacity:1}
      ],{id:'turn',duration:495,easing:'cubic-bezier(.19,1,.25,1)'});
    }
  }
  fan();
  controls.hidden=false;
  all('button',controls).forEach((button,i)=>button.addEventListener('click',()=>turn(i?1:-1)));
  spotlight.addEventListener('keydown',e=>{
    if(e.metaKey || e.ctrlKey || e.altKey || !['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    turn(e.key==='ArrowRight'?1:-1);
  });
  // Native vertical scrolling and pinch zoom still belong to the browser.
  let start=null,swiped=false;
  proofs.addEventListener('pointerdown',e=>{
    start=e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY}:null;
    swiped=false;
  });
  proofs.addEventListener('pointercancel',()=>{start=null});
  proofs.addEventListener('pointerup',e=>{
    if(!start||!e.isPrimary)return;
    const dx=e.clientX-start.x,dy=e.clientY-start.y;
    start=null;
    if(Math.abs(dx)>Math.max(40,Math.abs(dy)*1.6)) {
      swiped=true;
      turn(dx<0?1:-1);
    }
  });
  front.addEventListener('click',e=>{
    if(swiped && e.detail){e.preventDefault();swiped=false}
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

  const cardSizes='(max-width: 760px) 90vw, (max-width: 1650px) 45vw, 800px';
  // Only fixed project data is used for this markup. Form values stay in text controls.
  one('#project-list').innerHTML = projects.map(p =>
    '<a class="project-card reveal" href="#project/' + p.id + '" aria-haspopup="dialog" aria-label="View ' + p.title + ' case study">' +
      '<div class="art"><div class="picture"><img width="1536" height="1024" loading="lazy" decoding="async" src="' + imageUrl(p.image,768) + '" srcset="' + imageSet(p.image) + '" sizes="' + cardSizes + '" alt="' + p.alt + '"><img class="alternate" width="1536" height="1024" decoding="async" data-image="' + p.cover + '" alt=""></div><span class="open-text">View project</span></div>' +
      '<div class="project-foot"><div><span class="role">' + p.role + '</span><h3>' + p.title + '</h3><p>' + p.caption + '</p></div>' +
      '<span class="open-icon"><svg aria-hidden="true"><use href="#go"/></svg></span></div></a>'
  ).join('');
  for (const card of all('.project-card')) {
    const alt=one('img.alternate',card);
    const loadAlternate=()=>{
      if(alt.hasAttribute('src') || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
      alt.sizes=cardSizes;
      alt.srcset=imageSet(alt.dataset.image);
      alt.src=imageUrl(alt.dataset.image,768);
      alt.addEventListener('load',()=>alt.classList.add('ready'),{once:true});
      if(alt.complete && alt.naturalWidth) alt.classList.add('ready');
    };
    card.addEventListener('pointerenter',loadAlternate);
    card.addEventListener('focus',loadAlternate);
  }

  const story = one('#story'), draft = one('#draft'), reel = one('#reel');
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
  function openStory(p) {
    const next = projects[(projects.indexOf(p) + 1) % projects.length];
    one('#story-content').innerHTML =
      '<div class="story-cover"><img width="1536" height="1024" decoding="async" src="' + imageUrl(p.cover,768) + '" srcset="' + imageSet(p.cover) + '" sizes="(max-width: 840px) 94vw, 790px" alt="' + p.coverAlt + '"></div>' +
      '<article class="story-details"><div class="kicker">' + p.area + ' / ' + p.role + '</div>' +
      '<h2 id="story-title">' + p.title + '</h2><h3>' + p.heading + '</h3>' +
      '<p>' + p.first + '</p><p>' + p.second + '</p>' +
      '<div class="tags">' + p.skills.map(v => '<span>' + v + '</span>').join('') + '</div>' +
      '<div class="link-row"><a href="' + p.link + '" class="button solid" target="_blank" rel="noopener noreferrer">' + p.action + '</a>' +
      '<button type="button" class="underline" id="next-story">Next project</button></div>' +
      '<button type="button" id="similar" class="brief-start" aria-haspopup="dialog">Discuss a similar project</button>' +
      '<small>Project artwork is illustrative.</small></article>';
    one('#similar').addEventListener('click',()=>{
      story.close();
      openBrief(p.focus);
    });
    one('#next-story').addEventListener('click', () => {
      history.replaceState(history.state, '', '#project/' + next.id);
      openStory(next);
    });
    story.dataset.project=p.id;
    story.dataset.service=p.focus;
    modal(story);
    record('case',p.id,p.focus);
  }
  function route() {
    if (document.getElementById(location.hash.slice(1))?.matches('.service-list details')) showService();
    const p = projects.find(item => location.hash === '#project/' + item.id);
    if (p && reel.open) reel.close();
    if (p && !draft.open) openStory(p);
    else if (story.open) story.close();
  }
  for (const link of all('a[href^="#project/"]')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      if (reel.open) reel.close();
      history.pushState({fromPage:true}, '', link.hash);
      route();
    });
  }
  window.addEventListener('hashchange', route);
  for (const dialog of [story, draft, reel]) {
    one('.close', dialog).addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
    dialog.addEventListener('close', () => {
      artState();
      if (dialog === story && location.hash.startsWith('#project/') && !story.open) {
        if (history.state?.fromPage) history.back();
        else history.replaceState(null, '', location.pathname + location.search);
      }
    });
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

  // A silent, seekable 24-second sequence of original project artwork.
  // Use the same local assets as the case studies. Only prepare the film on request.
  const film=one('#frames'), filmTitle=one('#film-project'), play=one('#reel-play'),
    timeline=one('.reel-controls input'), timecode=one('.timecode');
  const sequence = projects.flatMap(p=>[p.cover,p.image]);
  let time=0, playing=false, reelFrame, startAt=0, index=-1;
  const duration=sequence.length*3;
  const tc=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
  function drawFilm(){
    const i=Math.min(Math.floor(time/3),sequence.length-1);
    const t=Math.min(1,(time-i*3)/3);
    if(i!==index){
      for(const n of new Set([Math.max(0,i-1),i,i+1])) {
        const image=film.children[n];
        if(image && !image.hasAttribute('src')){
          image.sizes='(max-width: 760px) 94vw, 1024px';
          image.srcset=imageSet(sequence[n]);
          image.src=imageUrl(sequence[n],768);
        }
      }
      const p=projects[Math.floor(i/2)];
      if(Math.floor(index/2)!==Math.floor(i/2)){
        filmTitle.href='#project/'+p.id;
        one('.film-label',filmTitle).textContent=p.area;
        one('strong',filmTitle).textContent=p.title;
        one('.film-description',filmTitle).textContent=p.caption;
        filmTitle.animate?.([{opacity:0,transform:'translateY(28px)'},{opacity:1,transform:'translateY(0)'}],{duration:560,easing:'cubic-bezier(.2,.8,.2,1)'});
      }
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
