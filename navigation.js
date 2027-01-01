'use strict';
(() => {
  // Fallback for static hosts without frame-ancestors. The edge headers
  // protect the other deployments even when JavaScript is disabled.
  if (window.self !== window.top) {
    document.documentElement.inert = true;
    document.documentElement.style.setProperty('display', 'none', 'important');
    return;
  }
  // GitHub Pages cannot issue a server redirect. Use a fixed destination,
  // keep deep links intact, and leave the other hosts alone.
  if (location.hostname === 'arshadalileghari.github.io') {
    const destination = new URL(location.href);
    destination.protocol = 'https:';
    destination.host = 'arshadalilegharigithubio.vercel.app';
    destination.port = '';
    destination.username = '';
    destination.password = '';
    location.replace(destination.href);
    return;
  }
  const one = selector => document.querySelector(selector);
  const year = one('#year');
  if (year) year.textContent = new Date().getFullYear();

  // One navigation tree for every page. Keep the original HTML links as a
  // progressive-enhancement fallback if this script is unavailable.
  const tree = [
    { label:'Work', overview:'/#work', intro:'Selected projects', copy:'Product delivery across six industries.', groups:[
      ['Business systems',[
        ['/work/ntsuites/','NT Suites','Commercial real estate · API sync'],
        ['/work/zmobility/','ZMobility','B2B SaaS · dashboards & CRM'],
        ['/work/healthclinicmd/','HealthClinicMD','Healthcare · patient workflows']]],
      ['Digital products',[
        ['/work/hautefire/','HauteFire','Mobile app · iOS'],
        ['/work/kiteworks/','Kiteworks','Enterprise cybersecurity · web'],
        ['/work/preime/','Préime','E-commerce · Shopify']]]]},
    { label:'Services', overview:'/#services', intro:'What I can build', copy:'Development and delivery for agencies and founders.', groups:[
      ['Product development',[
        ['/services/web-app-development/','Web app development','Full-stack applications'],
        ['/services/saas-project-takeover/','SaaS project takeover','Repair a stalled release'],
        ['/services/mobile-app-development/','Mobile app development','iOS and Android']]],
      ['Automation & integrations',[
        ['/services/ai-workflow-automation/','AI workflow automation','Agents and business workflows'],
        ['/services/officernd-integration/','OfficeRnD integration','Availability maps and directories'],
        ['/services/crm-api-integration/','CRM & API integration','Reliable data synchronization']]],
      ['Delivery partnership',[
        ['/services/dedicated-developers/','Dedicated developers','Flexible technical capacity'],
        ['/services/technical-project-management/','Technical project management','Planning, QA and release']]]]},
    { label:'Guides', overview:'/guides/', intro:'Practical guides', copy:'Explore all topics, interactive examples and checklists.', groups:[
      ['Automation & SaaS',[
        ['/guides/n8n-webhook-test-works-production-fails/','n8n webhook troubleshooting','From a form to the CRM'],
        ['/guides/lovable-app-production-readiness-checklist/','Lovable launch checklist','Before your first paid pilot'],
        ['/guides/prevent-duplicate-crm-records/','Duplicate CRM records','Webhooks and replay safety']]],
      ['E-commerce',[
        ['/guides/shopify-products-missing-from-chatgpt/','Shopify in ChatGPT','Catalog and checkout'],
        ['/guides/shopify-b2b-pricing-checklist/','Shopify B2B pricing','Buyer access and catalogs']]],
      ['Search & publishing',[
        ['/guides/measure-ai-search-traffic-and-leads/','Measure AI search leads','From citations to conversations'],
        ['/guides/multilingual-wordpress-release-checklist/','WordPress releases','Test multilingual pages']]]]},
    { label:'About', overview:'/#about', intro:'Meet Arshad', copy:'Experience, contact details and site information.', groups:[
      ['Profile',[
        ['/#about','About me','Background and experience'],
        ['/#contact','Contact','Discuss your next project']]],
      ['Site information',[
        ['/privacy-policy/','Privacy policy','How data is handled'],
        ['/terms-and-conditions/','Terms and conditions','Using this website']]]]}
  ];
  const header = one('.masthead'), menu = one('#mobile-nav'), toggle = one('.menu-button'), desktop = one('.desktop-nav');
  const small = matchMedia('(max-width:960px)');
  const currentPath = location.pathname.replace(/index\.html$/, '');
  const groupActive = g => (g.overview === '/guides/' && currentPath.startsWith(g.overview)) || g.groups.some(([,links]) => links.some(([url]) => !url.includes('#') && url === currentPath));
  const linkMarkup = ([url,label,description]) => `<a class="mega-link" href="${url}"${url === currentPath ? ' aria-current="page"' : ''}><span>${label}</span><small>${description}</small></a>`;
  const groupsMarkup = g => g.groups.map(([label,links]) => `<div class="mega-column"><span class="mega-kicker">${label}</span><ul>${links.map(link => '<li>'+linkMarkup(link)+'</li>').join('')}</ul></div>`).join('');
  if (header && desktop && menu && toggle) {
    const style = document.createElement('style');
    style.textContent = `
.mega-ready {z-index:15}
.mega-ready .desktop-nav {gap:clamp(.9rem,2.25vw,2.2rem)}
.mega-trigger{min-height:44px;display:flex;align-items:center;gap:8px;white-space:nowrap;font-weight:700;font-size:.96rem;transition:color .18s}
.mega-trigger:hover,.mega-trigger[aria-expanded=true],.mega-trigger.is-active,.mega-mobile-group .is-active{color:var(--rust)}
.mega-chevron{display:block;border:solid currentColor;border-width:0 1.5px 1.5px 0;width:7px;height:7px;transform:translateY(-2px) rotate(45deg);transition:transform .2s;flex:none}
[aria-expanded=true]>.mega-chevron,details[open]>summary>.mega-chevron{transform:translateY(2px) rotate(225deg)}
.mega-panel{position:absolute;left:0;right:0;top:100%;background:var(--paper);color:var(--ink);border-block:1px solid var(--rule);box-shadow:0 24px 50px #19181622;max-height:calc(100dvh - var(--nav) - 4px);overflow:auto;overscroll-behavior:contain;animation:mega-enter .24s var(--ease)}
@keyframes mega-enter{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
.mega-inner{width:min(100% - var(--m)*2,1610px);margin-inline:auto;padding:32px 0 36px;display:grid;grid-template-columns:minmax(180px,1fr) minmax(0,3fr);gap:clamp(26px,4vw,65px)}
.mega-intro{background:#e9e5dc;padding:23px;border-radius:12px;display:flex;flex-direction:column;align-items:flex-start;gap:12px}
.mega-kicker{display:block;color:#655d55;font:700 .74rem/1.45 Mono,monospace;text-transform:uppercase;letter-spacing:.06em;margin-bottom:10px}
.mega-intro strong{font-size:clamp(1.4rem,2.2vw,2.1rem);line-height:1.08;letter-spacing:-.055em}
.mega-intro p{font-size:.95rem;color:#514e49;line-height:1.5}
.mega-ready .mega-overview{font-size:.9rem;font-weight:700;color:var(--rust);display:inline-flex;gap:8px;align-items:center;min-height:44px;margin-top:auto}
.mega-columns{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:clamp(14px,2vw,30px);align-items:start}
.mega-column{min-width:0}
.mega-column ul{list-style:none;margin:0;padding:0}
.mega-ready .mega-link{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-height:56px;padding:10px 9px;margin-inline:-9px;border-radius:8px;font-size:.99rem;line-height:1.25}
.mega-link span{font-weight:700}
.mega-link small{color:#605b54;font-weight:400;font-size:.82rem;line-height:1.43}
.mega-ready .mega-link:hover,.mega-ready .mega-link[aria-current=page]{background:#ebe7de;color:var(--rust)}
.mega-ready .mega-link::after,.mega-ready .mega-overview::after{display:none}
.mega-ready #mobile-nav{display:none}
@media(max-width:960px){
 .mega-ready .desktop-nav,.mega-ready .nav-end .social{display:none}
 .mega-ready .nav-shell{display:flex;justify-content:space-between;gap:12px}
 .mega-ready .nav-end{gap:12px}
 .mega-ready .menu-button{display:flex;justify-content:center;align-items:center;flex-direction:column;gap:5px;width:44px;height:44px;flex:none}
 .mega-ready .menu-button i{width:22px;height:1.7px;background:currentColor;transition:transform .2s}
 .mega-ready .menu-button[aria-expanded=true] i:first-child{transform:translateY(3.35px) rotate(45deg)}
 .mega-ready .menu-button[aria-expanded=true] i:last-child{transform:translateY(-3.35px) rotate(-45deg)}
 .mega-ready #mobile-nav:not([hidden]){display:flex;flex-direction:column;position:absolute;inset:100% 0 auto;background:var(--paper);color:var(--ink);padding:6px var(--m) max(20px,env(safe-area-inset-bottom));max-height:calc(100dvh - var(--nav));overflow:auto;overscroll-behavior:contain;box-shadow:0 24px 50px #19181622;border-bottom:1px solid var(--rule);animation:mega-enter .2s var(--ease)}
 .mega-ready #mobile-nav>a,.mega-mobile-group summary{font-size:1.14rem;font-weight:700;letter-spacing:-.025em;min-height:48px;padding:10px 0;border-top:1px solid var(--rule);display:flex;align-items:center;justify-content:space-between}
 .mega-mobile-group summary{cursor:pointer;list-style:none}
 .mega-mobile-group summary::-webkit-details-marker{display:none}
 .mega-mobile-links{padding:0 8px 12px 13px;border-left:2px solid #e3ded4;margin-bottom:12px}
 .mega-mobile-links .mega-column{margin-top:10px}
 .mega-mobile-links .mega-link{padding:9px 12px;min-height:44px}
 .mega-mobile-links .mega-kicker{margin-bottom:4px}
}
@media(max-width:360px){.mega-ready .nav-end{gap:4px}.mega-ready .nav-end .talk{display:inline-flex;font-size:.8rem;padding-inline:.6rem}.mega-ready .nav-shell{gap:8px}}
@media(prefers-reduced-motion:reduce){.mega-ready .mega-panel,.mega-ready #mobile-nav{animation:none!important}.mega-chevron{transition:none}}
`;
    document.head.append(style);
    header.classList.add('mega-ready');
    // Policy and recovery pages do not include the broader visual effects.
    // Use the same bundled Anime.js engine in menu-only mode.
    if (![...document.scripts].some(script => script.src.includes('/playful.js'))) {
      const motion = document.createElement('script');
      motion.src = '/playful.js?v=mega-anime-20261224&menu-only=1';
      motion.async = true;
      document.head.append(motion);
    }
    desktop.innerHTML = tree.map((g,i) => `<div class="mega-group"><button type="button" class="mega-trigger${groupActive(g)?' is-active':''}" aria-expanded="false" aria-controls="mega-panel-${i}">${g.label}<span class="mega-chevron" aria-hidden="true"></span></button><div class="mega-panel" id="mega-panel-${i}" hidden><div class="mega-inner"><div class="mega-intro"><span class="mega-kicker">Explore / 0${i+1}</span><strong>${g.intro}</strong><p>${g.copy}</p><a class="mega-overview" href="${g.overview}">${g.overview==='/guides/'?'Browse all guides':'View overview'} <span aria-hidden="true">↗</span></a></div><div class="mega-columns">${groupsMarkup(g)}</div></div></div></div>`).join('');
    menu.innerHTML = '<a class="mega-mobile-home" href="/">Home</a>'+tree.map(g => `<details class="mega-mobile-group"><summary${groupActive(g)?' class="is-active"':''}>${g.label}<span class="mega-chevron" aria-hidden="true"></span></summary><div class="mega-mobile-links"><a class="mega-overview" href="${g.overview}">${g.overview==='/guides/'?'Browse all guides':'View overview'} ↗</a>${groupsMarkup(g)}</div></details>`).join('')+'<a href="/#contact">Contact options</a><a class="social" href="https://www.linkedin.com/in/arshadalileghari/" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>';
    const triggers = [...desktop.querySelectorAll('.mega-trigger')];
    const panels = [...desktop.querySelectorAll('.mega-panel')];
    function closeDesktop(except) {
      triggers.forEach((b,i) => {
        if (b === except) return;
        b.setAttribute('aria-expanded','false'); panels[i].hidden = true;
      });
    }
    function openDesktop(b) {
      closeDesktop(b);
      b.setAttribute('aria-expanded','true');
      panels[triggers.indexOf(b)].hidden = false;
    }
    function setMenu(open) {
      menu.hidden = !open;
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      if (!open) menu.querySelectorAll('details[open]').forEach(d => d.open = false);
    }
    triggers.forEach(b => {
      b.addEventListener('click', () => b.getAttribute('aria-expanded') === 'true' ? closeDesktop() : openDesktop(b));
      b.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown') {
          e.preventDefault(); openDesktop(b);
          panels[triggers.indexOf(b)].querySelector('a').focus();
        }
      });
    });
    // Click and touch use the same disclosure controls; no hover-only links.
    toggle.addEventListener('click', () => setMenu(menu.hidden));
    menu.querySelectorAll('details').forEach(d => d.addEventListener('toggle', () => {
      if(d.open) menu.querySelectorAll('details[open]').forEach(other => { if(other!==d) other.open=false; });
    }));
    header.addEventListener('click', e => {
      if(e.target.closest('a')) { closeDesktop(); setMenu(false); }
    });
    document.addEventListener('click', e => {
      if(!desktop.contains(e.target)) closeDesktop();
      if(!menu.hidden && !toggle.contains(e.target) && !menu.contains(e.target)) setMenu(false);
    });
    header.addEventListener('focusout', e => {
      if(e.relatedTarget && !header.contains(e.relatedTarget)) { closeDesktop(); setMenu(false); }
      else if(e.relatedTarget && !desktop.contains(e.relatedTarget)) closeDesktop();
    });
    document.addEventListener('keydown', e => {
      if(e.key !== 'Escape') return;
      const active = triggers.find(b => b.getAttribute('aria-expanded') === 'true');
      if(active){closeDesktop();active.focus();}
      else if(!menu.hidden){setMenu(false);toggle.focus();}
    });
    small.addEventListener('change', () => {closeDesktop();setMenu(false);});
    window.addEventListener('pageshow', () => {closeDesktop();setMenu(false);});
  }

  // Native fragment links also work without JavaScript.
  const contents = one('.contents');
  if (!contents) return;
  const links = Array.from(contents.querySelectorAll('a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1)));
  let queued = false;
  function update() {
    queued = false;
    header.classList.toggle('pinned', scrollY > 12);
    const line = header.offsetHeight + Math.min(145, innerHeight * .21);
    let current = 0;
    sections.forEach((el, i) => { if (el && el.getBoundingClientRect().top <= line) current = i; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 3) current = links.length - 1;
    links.forEach((link, i) => {
      if (current === i) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (!queued) { queued = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', queue, {passive:true});
  window.addEventListener('resize', queue);
  window.addEventListener('pageshow', queue);
  update();
})();

// Site-wide color preference; independent of analytics and other consent.
(() => {
  const root = document.documentElement;
  const navEnd = document.querySelector('.masthead .nav-end');
  if (!navEnd || navEnd.querySelector('.theme-toggle')) return;
  const key = 'aal-color-theme';
  const css = document.createElement('style');
  css.id = 'aal-theme-styles';
  css.textContent = `
.theme-toggle{display:inline-grid;place-items:center;flex:none;width:44px;height:44px;border:1px solid #19181665;border-radius:50%;color:inherit;background:transparent;transition:background-color .2s,color .2s,border-color .2s;line-height:1;padding:0}
.theme-toggle svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.65;stroke-linecap:round;stroke-linejoin:round}
.theme-toggle .theme-sun{display:none}
.theme-toggle[aria-pressed="true"] .theme-sun{display:block}
.theme-toggle[aria-pressed="true"] .theme-moon{display:none}
.theme-toggle:is(:hover,:focus-visible){color:var(--rust);border-color:var(--rust);background:#ff734112}
.theme-toggle:focus-visible{outline:2px solid var(--rust);outline-offset:3px}
.masthead .nav-end{gap:clamp(8px,1.4vw,24px)}
@media(min-width:961px) and (max-width:1150px){.masthead .nav-end .social{display:none}.masthead.mega-ready .desktop-nav{gap:1rem}}
@media(max-width:960px){.masthead .nav-end{gap:6px}.masthead .nav-end .talk{padding-inline:12px}}
@media(max-width:440px){.masthead .nav-end .talk{display:none}.masthead .nav-shell{gap:8px}.masthead .brand{min-width:0}}
@media(prefers-reduced-motion:reduce){.theme-toggle{transition:none}}
@media screen {
  html[data-theme=light]{color-scheme:light;background:#f6f5f0;color:#191816}
  html[data-theme=light] body:is(.legal,.not-found){background:#f6f5f0;color:#191816}
  html[data-theme=light] .legal{--line:var(--rule)}
  html[data-theme=light] .legal :is(.updated,.contents span,.contents a,.legal-shell article p),html[data-theme=light] .not-found-copy{color:#514e49}
  html[data-theme=light] .legal :is(.updated time,.legal-shell article .intro,.legal-shell strong){color:#191816}
  html[data-theme=light] .legal .contents a{border-color:var(--rule)}
  html[data-theme=light] .legal .contents a:is(:hover,[aria-current]),html[data-theme=light] .legal .legal-shell article a,html[data-theme=light] .not-found .kicker{color:var(--rust)}
  html[data-theme=light] .legal .site-footer{color:#514e49}
  html[data-theme=light] .legal .site-footer a{color:#191816}
  html[data-theme=light] .legal .site-footer a:hover{color:var(--rust)}
  html[data-theme=light] .not-found .outline{color:#191816;border-color:#6f6a61}
  html[data-theme=light] .not-found .outline:hover{background:var(--acid);border-color:var(--acid)}
  html[data-theme=dark]{
    color-scheme:dark;--dark-bg:#141412;--dark-panel:#22211f;--dark-raised:#302d29;
    --dark-text:#f5f1e8;--dark-muted:#c9c3b8;--dark-border:#5e5951;--dark-accent:#ff9467;
    --rust:var(--dark-accent);--rule:#ffffff30;--line:#ffffff30;
    background:var(--dark-bg);color:var(--dark-text)
  }
  html[data-theme=dark] body{background:var(--dark-bg);color:var(--dark-text)}
  html[data-theme=dark] .masthead{background:var(--dark-bg);color:var(--dark-text);border-color:var(--rule)}
  html[data-theme=dark] .masthead.pinned{background:#141412f2}
  html[data-theme=dark] :is(.mega-panel,#mobile-nav){background:var(--dark-panel);color:var(--dark-text);box-shadow:0 24px 50px #0007;border-color:var(--rule)}
  html[data-theme=dark] .mega-intro{background:var(--dark-raised)}
  html[data-theme=dark] :is(.mega-kicker,.mega-intro p,.mega-link small){color:var(--dark-muted)}
  html[data-theme=dark] .mega-ready .mega-link:is(:hover,[aria-current=page]){background:var(--dark-raised);color:var(--dark-accent)}
  html[data-theme=dark] .mega-mobile-links{border-color:var(--dark-border)}
  html[data-theme=dark] .theme-toggle{border-color:var(--dark-border)}
  html[data-theme=dark] .theme-toggle:is(:hover,:focus-visible){border-color:var(--dark-accent)}
  html[data-theme=dark] :is(.masthead .talk,.hero .solid,.reading-actions .button,.lead-links .button,.plan-actions .button,.case-page .lead-links .plan-case,.worksheet,.guide-page #checks .scope-link){
    background:var(--dark-accent);color:#191816;border-color:var(--dark-accent);font-weight:700
  }
  html[data-theme=dark] :is(.masthead .talk,.hero .solid,.reading-actions .button,.lead-links .button,.plan-actions .button,.case-page .lead-links .plan-case,.worksheet,.guide-page #checks .scope-link):hover{background:#ffd0b9;color:#191816;border-color:#ffd0b9}
  html[data-theme=dark] :is(.available,.role,.print-label,.print-title span,.print-count span:last-child,.hero-copy p,.hero .evidence,.plan-choose>p,.plan-label,.plan-note p,.plan-test,.work-count,.credits,.guide-hub .guide-tile p,.guides .section-head p,.answer p,.reading-lead p,.library-title p,.source-note a,.article-part p){color:var(--dark-muted)}
  html[data-theme=dark] .hero .evidence b{color:var(--dark-text)}
  html[data-theme=dark] .hero .evidence a:is(:hover,:focus-visible) b{color:var(--dark-accent)}
  html[data-theme=dark] :is(.projects,.bio){--gray:var(--dark-muted)}
  html[data-theme=dark] :is(.print,.plan-sheet,.paper){background:var(--dark-panel);color:var(--dark-text);border:1px solid var(--dark-border)}
  html[data-theme=dark] .deck-ready .print{box-shadow:0 4px 10px #0006,0 22px 40px -15px #0009}
  html[data-theme=dark] .plan-sheet{box-shadow:5px 5px var(--dark-raised),6px 6px var(--dark-border),11px 11px #1b1a18,12px 12px var(--dark-border)}
  html[data-theme=dark] :is(.watch span,.deck-arrows button,.view-pick button,.open-icon,.turn,.plan-options span,.work-filters button,.library-filters button,.demo-options button){border-color:var(--dark-border);color:var(--dark-text)}
  html[data-theme=dark] :is(.open-text,.deck-arrows button:last-child,.view-pick button[aria-pressed=true],.plan-options input:checked+span,.work-filters button[aria-pressed=true],.demo-options button[aria-pressed=true],.library-filters button[aria-pressed=true]){background:var(--dark-accent);color:#191816;border-color:var(--dark-accent)}
  html[data-theme=dark] :is(.watch:hover span,.deck-arrows button:hover,.project-card:hover .open-icon,.view-pick button:hover,.guide-tile:hover .turn){background:var(--dark-accent);color:#191816;border-color:var(--dark-accent)}
  html[data-theme=dark] :is(.plan-options label:hover span,.work-filters button:hover,.library-filters button:hover){background:var(--dark-raised);color:var(--dark-text)}
  html[data-theme=dark] .plan-options input:checked+span:is(:hover,:focus-visible){background:var(--dark-accent);color:#191816}
  html[data-theme=dark] .plan-options input:checked+span svg{color:#191816}
  html[data-theme=dark] .print-count i{background:var(--dark-muted)}
  html[data-theme=dark] .ribbon{border-block:1px solid var(--rule)}
  html[data-theme=dark] :is(.reading .chapter,.reading .signature-line,.reading .memo,.reading .contents a,.guides .chapter){color:var(--dark-muted)}
  html[data-theme=dark] :is(.reading .contents a,.source-note a):is(:hover,[aria-current]){color:var(--dark-accent)}
  html[data-theme=dark] :is(.paper .chapter,.paper .memo,.paper .tally){color:var(--dark-muted)}
  html[data-theme=dark] .paper-list label>span{border-color:var(--dark-muted)}
  html[data-theme=dark] .paper-list input:checked+span{background:#ddfa76;color:#191816;border-color:#ddfa76}
  html[data-theme=dark] .meter{background:#ffffff30}
  /* Preserve the contrast and original colors of illustrations and screenshots. */
  html[data-theme=dark] :is(.cover,.joy-sticker,.plan-mark,.demo-stage,.show-proof){color:#191816}
  html[data-theme=dark] :is(.contextual,.service-page #checks){background:var(--dark-panel);color:var(--dark-text);border:1px solid var(--dark-border)}
  html[data-theme=dark] :is(.contextual :is(p,.chapter,.text-link),.service-page #checks p,.guide-page #checks .scope-offer p){color:var(--dark-muted)}
  html[data-theme=dark] .contextual .text-link{color:var(--dark-accent)}
  html[data-theme=dark] .simulator{border:1px solid var(--dark-border)}
  html[data-theme=dark] .simulator p{color:var(--paper)}
  html[data-theme=dark] .case-page{--copy:var(--dark-muted)}
  html[data-theme=dark] :is(.case-page .project-name){color:var(--dark-text)!important}
  html[data-theme=dark] .change div:last-child dd{color:var(--dark-text)}
  html[data-theme=dark] .timeline li:before{box-shadow:0 0 0 6px var(--dark-bg)}
  html[data-theme=dark] .legal .contents a{color:var(--dark-muted)}
  html[data-theme=dark] .legal .contents a:is(:hover,[aria-current]){color:var(--dark-accent)}
  html[data-theme=dark] .not-found .outline{color:var(--dark-text)}
  html[data-theme=dark] #inquiry{--ink:var(--dark-text);--paper:var(--dark-panel);--rust:var(--dark-accent);color-scheme:dark;border:1px solid var(--dark-border)}
  html[data-theme=dark] #inquiry :is(label,.iq-intro,.iq-meta,summary span,.iq-privacy,.iq-alt){color:var(--dark-muted)}
  html[data-theme=dark] #inquiry :is(textarea,input,select){background:var(--dark-bg);color:var(--dark-text);border-color:var(--dark-border)}
  html[data-theme=dark] #inquiry :is(textarea,input)::placeholder{color:#bcb7ad}
  html[data-theme=dark] #inquiry :is(.iq-send,.iq-send:hover){background:var(--dark-accent);color:#191816}
  html[data-theme=dark] #inquiry .iq-close{border-color:var(--dark-border)}
  html[data-theme=dark] #inquiry .iq-close:hover{background:var(--dark-raised)}
  html[data-theme=dark] #inquiry :is(a,.iq-edit,.iq-err,.iq-fail){color:var(--dark-accent)}
  html[data-theme=dark] #inquiry .iq-fail{background:#42251d}
  html[data-theme=dark] #inquiry [aria-invalid=true]{border-color:var(--dark-accent)}
  html[data-theme=dark] .aal-consent{background:var(--dark-panel);color:var(--dark-text);border-color:var(--dark-border)}
  html[data-theme=dark] .aal-consent a{color:var(--dark-accent)}
  html[data-theme=dark] .aal-consent button{color:var(--dark-text);background:var(--dark-bg);border-color:var(--dark-border)}
  html[data-theme=dark] .aal-consent button[data-choice=yes]{background:var(--dark-accent);color:#191816;border-color:var(--dark-accent)}
}
@media print{.theme-toggle{display:none}}
`;
  document.head.append(css);

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'theme-toggle';
  button.setAttribute('aria-label', 'Dark mode');
  button.innerHTML = '<svg class="theme-moon" aria-hidden="true" viewBox="0 0 24 24"><path d="M20.8 14.2A8.9 8.9 0 0 1 9.8 3.2a9 9 0 1 0 11 11Z"/></svg><svg class="theme-sun" aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
  navEnd.insertBefore(button, navEnd.querySelector('.menu-button'));
  const read = () => {
    try { return localStorage.getItem(key) === 'light' ? 'light' : 'dark'; }
    catch (_) { return root.dataset.theme || 'dark'; }
  };
  function apply(theme, save = false) {
    root.dataset.theme = theme;
    const dark = theme === 'dark';
    button.setAttribute('aria-pressed', String(dark));
    button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#141412' : '#f6f5f0';
    if (save) { try { localStorage.setItem(key, theme); } catch (_) {} }
  }
  apply(read());
  button.addEventListener('click', () => apply(root.dataset.theme === 'dark' ? 'light' : 'dark', true));
  window.addEventListener('storage', event => { if (event.key === key || event.key === null) apply(read()); });
  window.addEventListener('pageshow', () => apply(read()));
})();
