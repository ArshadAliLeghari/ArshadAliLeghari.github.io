'use strict';
(() => {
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
