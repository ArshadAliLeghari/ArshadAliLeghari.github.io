'use strict';
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const panel = $('#cookie-settings'), banner = $('#cookie-banner'), control = $('#measurement');
  const status = $('#cookie-alert');
  const story = $('article[data-project]');
  const context=document.body.dataset;
  // Append new public routes at the end to keep existing visit flags stable.
  const paths=[
    "/",
    "/work/hautefire/",
    "/work/ntsuites/",
    "/work/zmobility/",
    "/work/healthclinicmd/",
    "/work/kiteworks/",
    "/work/preime/",
    "/services/web-app-development/",
    "/services/mobile-app-development/",
    "/services/ai-workflow-automation/",
    "/services/crm-api-integration/",
    "/services/dedicated-developers/",
    "/services/technical-project-management/",
    "/guides/prevent-duplicate-crm-records/",
    "/guides/shopify-b2b-pricing-checklist/",
    "/guides/multilingual-wordpress-release-checklist/",
    "/privacy-policy/",
    "/terms-and-conditions/"
  ];
  const path=location.pathname.replace(/\/index\.html$/, '/');
  const pageIndex=paths.indexOf(path);
  const landing=pageIndex>=0 && !!context.inquiry;
  const essential = 'aal_choice', referral = 'aal_ref', activity = 'aal_visit';
  const day = 86400;
  let noticeTimer, forcedOff = false, blocked = false;
  function get(key) {
    try { return document.cookie.split(/;\s*/).find(x=>x.startsWith(key+'='))?.slice(key.length+1) || ''; }
    catch { return ''; }
  }
  function set(key, val, seconds) {
    try {
      document.cookie = key+'='+val+'; Max-Age='+seconds+'; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');
      return get(key)===val;
    } catch {return false}
  }
  const gpc = () => navigator.globalPrivacyControl === true;
  const allowed = () => !forcedOff && !gpc() && get(essential)==='v2.allow';
  const known = () => ['v2.allow','v1.deny'].includes(get(essential));
  function forgetAnalytics() {
    for(const key of [referral,activity]) if (get(key)) set(key,'',0);
  }
  function announce(message) {
    clearTimeout(noticeTimer);
    status.hidden=false;
    status.textContent=message;
    noticeTimer=setTimeout(()=>{status.hidden=true;},3200);
  }
  function reserveSpace() {
    const space=banner.hidden?0:banner.offsetHeight+32;
    document.documentElement.style.setProperty('--choice-space',space+'px');
  }
  function render() {
    if(!allowed()) forgetAnalytics();
    banner.hidden=known() || gpc() || blocked;
    control.disabled=gpc();
    $('#privacy-signal').hidden=!gpc();
    control.checked=allowed();
    reserveSpace();
  }
  function save(yes) {
    const permit = yes && !gpc();
    const ok=set(essential,permit?'v2.allow':'v1.deny',180*day);
    forcedOff=!ok;
    blocked=!ok;
    if(panel.open)panel.close();
    render();
    if(!ok) announce('Cookies are blocked. Analytics are off for this page.');
    else {
      announce(permit?'Analytics enabled':'Only essential cookies are on');
      if(permit) begin();
    }
  }
  for(const button of all('[data-settings]')) {
    button.hidden=false;
    button.addEventListener('click',()=>{
      render();
      panel.showModal();
      panel.scrollTop=0;
    });
  }
  $('.preference-close').addEventListener('click',()=>panel.close());
  $('#save-choice').addEventListener('click',()=>save(control.checked));
  for(const btn of all('[data-choice]')) btn.addEventListener('click',()=>save(btn.dataset.choice==='allow'));
  if ('ResizeObserver' in window) new ResizeObserver(reserveSpace).observe(banner);
  window.addEventListener('resize',reserveSpace);
  // The analytics request contains only fixed categories. No raw query string, referring
  // address, free text, account data or per-person identifier is sent.
  const services=['web','mobile','automation','integrations','staff','management'];
  const projects=['kiteworks','healthclinicmd','hautefire','ntsuites','preime','zmobility','guidecrm','guidestore','guideqa'];
  const channels=['internal','direct','linkedin','upwork','google','bing','email','facebook','instagram','x','referral'];
  const labels=['general',...services,'profile','post','outreach'];
  const first = (value,choices,other='none') => choices.includes(value)?value:other;
  function acquisition() {
    const query=new URLSearchParams(location.search);
    const param=key=>(query.get(key)||'').toLowerCase().slice(0,32);
    const tag=param('utm_source'), theme=param('utm_campaign');
    const category=first(({fullstack:'web','full-stack':'web',ios:'mobile',android:'mobile',ai:'automation',crm:'integrations'})[theme] || theme,labels,'general');
    let source=first(tag,channels,'direct');
    if(source==='direct' && document.referrer) {
      try {
        const from=new URL(document.referrer);
        if(from.origin!==location.origin) {
          const host=from.hostname;
          const matches=name=>host===name||host.endsWith('.'+name);
          source=channels.find(s=>matches(s+'.com'))||'referral';
          if(matches('lnkd.in'))source='linkedin';
          if(/(^|\.)google\.(?:[a-z]{2}|com?\.[a-z]{2})$/.test(host))source='google';
          if(matches('t.co')||matches('twitter.com'))source='x';
        }
      } catch { /* referrer withheld */ }
    }
    return [source,category];
  }
  function send(kind, visit, service='none', project='none', pageEvent=false) {
    if(!allowed())return;
    const body=JSON.stringify(pageEvent?[kind,visit.source,path]:[kind,visit.source,visit.campaign,service,project]);
    // Pages is static. Only the consented, enumerated count goes to the Worker.
    const onPages=location.origin==='https://arshadalileghari.github.io';
    const endpoint=onPages?'https://arshad-ali-leghari.mustafakazi.chatgpt.site/api/interest':'/api/interest';
    fetch(endpoint,{
      method:'POST',mode:onPages?'cors':'same-origin',credentials:onPages?'omit':'same-origin',redirect:'error',
      keepalive:true,cache:'no-store',referrerPolicy:onPages?'no-referrer':'origin',
      headers:{'Content-Type':'application/json','X-Portfolio-Consent':pageEvent?'analytics-v2':'analytics-v1'},body
    }).then(r=>{
      // Internal test links use the normal opt-in flow and a discarded write.
      if(visit.source==='internal' && allowed() && kind==='page') {
        announce(r.status===204?'Analytics verified. Test page visit excluded.':'Analytics check failed ('+r.status+').');
      }
    }).catch(()=>{
      if(visit.source==='internal' && allowed())announce('Analytics check unavailable.');
    });
  }
  // Keep one page flag per canonical route in the same 30-minute visit cookie.
  // There is no unique identifier, path string, or form text in the cookie.
  function writeVisit(v) {
    return set(activity,[v.source,v.campaign,v.flags,v.service,v.project,v.seenPages].join('.'),1800);
  }
  function visit(entering=false) {
    if(!landing || !allowed() || document.prerendering)return null;
    const [src,label,flags,focus,project,bits]=get(activity).split('.');
    const [source,campaign]=acquisition();
    const [previous,earlier]=get(referral).split('.');
    const seen=channels.includes(previous)&&labels.includes(earlier);
    const tagged=source!=='direct'||campaign!=='general';
    const changed=entering&&(tagged||src==='internal')&&(source!==src||campaign!==label);
    if(!changed && channels.includes(src) && labels.includes(label) && /^\d{1,7}$/.test(flags||'') && Number(flags)<1048576){
      const seenPages=/^\d{1,6}$/.test(bits||'')&&Number(bits)<(1<<paths.length)?Number(bits):0;
      return pageVisit({source:src,campaign:label,flags:Number(flags),service:first(focus,services),project:first(project,projects),seenPages});
    }
    const v={source:!tagged&&seen?previous:source,campaign:!tagged&&seen?earlier:campaign,flags:0,service:'none',project:'none',seenPages:0};
    if(v.source!=='internal' && (!seen || previous!==v.source || earlier!==v.campaign)) set(referral,v.source+'.'+v.campaign,30*day);
    if(!writeVisit(v))return null;
    send(seen?'return':'visit',v);
    return pageVisit(v);
  }
  function pageVisit(v){
    const mask=1<<pageIndex;
    const fresh=!(v.seenPages&mask);
    v.seenPages|=mask;
    if(!writeVisit(v))return null;
    if(fresh)send('page',v,'none','none',true);
    return v;
  }
  // The request handler reads consent again immediately before it sends the form.
  // Only a successful insert on the server is allowed to count a delivery.
  window.portfolioAttribution=()=>{
    if(!landing||!allowed()||document.prerendering)return;
    const v=visit();
    if(v && v.source!=='internal')return ['analytics-v2',path,v.source,v.campaign];
  };
  function measure(kind, key, related) {
    if(!landing || !allowed()) return;
    const v=visit();
    if(!v)return;
    if(['open','submit','linkedin'].includes(kind))send(kind,v,'none','none',true);
    if(kind==='submit')return;
    let bit;
    if(kind==='service' && services.includes(key)){
      bit=services.indexOf(key);
      v.service=key;v.project='none';
    }else if(kind==='case' && projects.includes(key)){
      const i=projects.indexOf(key);
      bit=i<4 ? 6+i : 15+(i-4);
      v.project=key;v.service=first(related,services);
    }else {
      const index=['open','create','copy','linkedin'].indexOf(kind);
      if(index<0)return;
      bit=10+index;
      if(services.includes(key))v.service=key;
    }
    const already=v.flags & (1<<bit);
    v.flags|=1<<bit;
    if(writeVisit(v)&&!already)send(kind,v,v.service,v.project);
  }
  function begin(){
    if(!landing || !allowed() || document.prerendering)return;
    visit(true);
    const active=all('.service-list details').find(d=>d.open&&location.hash==='#'+d.id);
    if(active)measure('service',active.dataset.service);
    if(story)measure('case',story.dataset.project,story.dataset.service);
    else if(context.guide)measure('case',context.guide,context.interest);
    else if(context.interest)measure('service',context.interest);
  }
  if(landing){
    document.addEventListener('portfolio-action',e=>measure(e.detail.kind,e.detail.key,e.detail.related));
    document.addEventListener('click',event=>{
      const link = event.target.closest('a[href]');
      if(link?.hostname==='www.linkedin.com' && !event.defaultPrevented)measure('linkedin');
    });
  }
  // Re-read the shared cookie on every action, including after another tab
  // changes preferences. Never backfill actions taken before opting in.
  function refresh(){
    if(gpc()&&['v1.allow','v2.allow'].includes(get(essential)))set(essential,'v1.deny',180*day);
    if(!panel.open || control.disabled!==gpc())render();
  }
  window.addEventListener('pageshow',e=>{refresh();if(e.persisted)begin()});
  window.addEventListener('focus',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
  document.addEventListener('prerenderingchange',begin);
  refresh();begin();
})();
