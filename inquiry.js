'use strict';
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
  const endpoint = 'https://arshad-ali-leghari.mustafakazi.chatgpt.site/api/inquiries';
  const services = {
    general: ['Help me choose', 'What do you need help with?', 'I have a project in mind and need help planning the first step.'],
    web: ['Web app or dashboard','What do you want to build or fix?', 'Our team exports the same report every week. We need a dashboard that updates automatically.'],
    integrations: ['CRM and APIs','Which systems need to work together?', 'Our checkout sometimes creates two deals in the CRM for the same order.'],
    mobile: ['Mobile app','What should happen in the app?', 'Customers open a shared link on iOS and land on the home screen instead of the product.'],
    automation: ['AI and automation','What would you like to automate?', 'Our support team needs draft answers from our product guides, with a person reviewing each reply.'],
    commerce: ['Shopify and e-commerce','What’s happening in your store?', 'Wholesale customers see retail prices after they sign in.'],
    wordpress: ['WordPress','What needs to change on your site?', 'We need to launch a contact form in six languages and test where each request goes.'],
    management: ['Project management','What’s holding up your release?', 'We have a staging build and need help deciding what has to pass before launch.'],
    staff: ['Dedicated developer','What should the developer own?', 'We need someone to take over a React dashboard and deliver the next feature.']
  };
  const cases={ntsuites:'integrations',healthclinicmd:'integrations',hautefire:'mobile',zmobility:'web',kiteworks:'wordpress',preime:'commerce'};
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const resolve=k=>own(cases,k)?cases[k]:own(services,k)?k:'general';
  const initial=resolve(document.body.dataset.inquiry);
  const modal=document.createElement('dialog');
  modal.id='inquiry';
  modal.setAttribute('aria-labelledby','inquiry-title');
  modal.innerHTML=`
  <div class="iq-panel">
    <button type="button" class="iq-close" aria-label="Close inquiry"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
    <div class="iq-overline"><i aria-hidden="true"></i> Arshad Ali Leghari</div>
    <form method="dialog" id="request-form" novalidate>
      <h2 id="inquiry-title" tabindex="-1">Start a <em>project.</em></h2>
      <p class="iq-intro">Tell me what you need. I’ll reply by email with a first step and any questions about scope.</p>
      <div class="iq-row">
        <label>Your email<input name="email" type="email" autocomplete="email" maxlength="254" required placeholder="you@company.com" aria-describedby="iq-email-error"><span class="iq-err" id="iq-email-error" hidden></span></label>
        <label>Project type<select name="service">${Object.entries(services).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')}</select></label>
      </div>
      <label class="iq-message"><span id="iq-question"></span>
        <textarea name="message" rows="3" minlength="10" maxlength="1500" required aria-describedby="iq-tip iq-message-error"></textarea></label>
      <div class="iq-meta"><span id="iq-tip">Leave out passwords and private client details.</span><span id="iq-count">0 / 1500</span></div>
      <div id="iq-message-error" class="iq-err" hidden></div>
      <label class="iq-extra" aria-hidden="true">Leave this field empty<input tabindex="-1" type="text" name="website" autocomplete="off"></label>
      <details class="iq-more">
        <summary>Budget and timing <span>(optional)</span></summary>
        <div class="iq-row">
          <label>Budget in USD<select name="budget"><option value="">Select a range</option><option>Under $1,000</option><option>$1,000 to $5,000</option><option>$5,000 to $15,000</option><option>$15,000+</option><option>Need an estimate</option></select></label>
          <label>When to start<select name="timing"><option value="">Select a timeframe</option><option>As soon as possible</option><option>This month</option><option>Next 3 months</option><option>Exploring options</option></select></label>
        </div>
      </details>
      <p class="iq-fail" role="alert" hidden></p>
      <button type="submit" class="iq-send">Send inquiry</button>
      <p class="iq-privacy">Goes directly to my private inbox. <a href="/privacy-policy/#project-briefs" target="_blank" rel="noopener">Privacy policy</a></p>
    </form>
    <section class="iq-done" hidden aria-labelledby="iq-confirm">
      <svg aria-hidden="true" viewBox="0 0 54 54"><circle cx="27" cy="27" r="26" fill="#dfefdf"/><path d="m16 27 7 7 15-16" fill="none" stroke="#185f42" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
      <h2 id="iq-confirm" tabindex="-1">Inquiry <em>received.</em></h2>
      <p class="iq-intro">Thanks for sharing your project. I’ll follow up at <strong></strong> with next steps.</p>
      <button type="button" class="iq-send">Back to the portfolio</button>
    </section>
    <div class="iq-alt">Prefer LinkedIn? <a href="https://www.linkedin.com/in/arshadalileghari/" rel="noopener noreferrer" target="_blank">Message me there</a></div>
  </div>`;
  document.body.append(modal);
  const find=sel=>modal.querySelector(sel);
  const form=find('form'),sent=find('.iq-done'),send=find('button[type=submit]'),fail=find('.iq-fail');
  const {service,email,message}=form.elements;
  let pending=false,last='',token='';
  const post=(url,body,signal)=>fetch(url,{method:'POST',credentials:'omit',mode:'cors',cache:'no-store',
    redirect:'error',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal});
  // Start the check while the visitor types. Never send fields with this request.
  let preparation=null;
  async function prepare(){
    const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),6500);
    const started=Date.now();
    try{
      const response=await post(endpoint+'/challenge',{},abort.signal);
      if(!response.ok)return {status:response.status};
      const {ticket,waitMs,ttlMs}=await response.json();
      if(typeof ticket!=='string'||ticket.length!==36||!Number.isFinite(waitMs)||waitMs<0||waitMs>4000||
        !Number.isFinite(ttlMs)||ttlMs<=waitMs+5000)return {};
      return {ticket,ready:Date.now()+waitMs+100,expires:started+ttlMs-5000};
    }catch{return {}}
    finally{clearTimeout(timer)}
  }
  async function takeTicket(){
    const queued=preparation;
    preparation=null;
    const item=queued&&await queued;
    if(item?.status===429||item?.expires>Date.now())return item;
    return prepare();
  }
  const metric=kind=>document.dispatchEvent(new CustomEvent('portfolio-action',{detail:{kind,key:({commerce:'web',wordpress:'management'})[service.value]||service.value}}));
  function prompt(){
    const [,q,p]=services[service.value];find('#iq-question').textContent=q;message.placeholder=p;
  }
  function error(field,reason=''){
    const box=find('#iq-'+field.name+'-error');box.textContent=reason;box.hidden=!reason;
    if(reason) field.setAttribute('aria-invalid','true');else field.removeAttribute('aria-invalid');
  }
  function present(key){
    if(!modal.open){
      if(!pending&&sent.hidden){
        if(key||(!email.value&&!message.value))service.value=key?resolve(key):initial;
        prompt();
      }
      modal.showModal();document.body.classList.add('iq-open');
      document.dispatchEvent(new CustomEvent('art-state',{detail:{blocked:true}}));
      modal.scrollTop=0;
      find(sent.hidden?'#inquiry-title':'#iq-confirm').focus({preventScroll:true});
      if(!pending&&sent.hidden)metric('open');
    }
  }
  modal.addEventListener('close',()=>{
    document.body.classList.remove('iq-open');
    if(location.hash==='#inquiry')history.replaceState(history.state,'',location.pathname+location.search);
    if(!pending){
      error(email);error(message);
      fail.hidden=true;send.textContent='Send inquiry';
    }
    document.dispatchEvent(new CustomEvent('art-state',{detail:{blocked:!!document.querySelector('dialog[open]')}}));
    if(!sent.hidden) {
      sent.hidden=true;form.hidden=false;find('strong').textContent='';modal.setAttribute('aria-labelledby','inquiry-title');
    }
  });
  find('.iq-close').onclick=find('.iq-done button').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal&&!pending)modal.close()});
  service.addEventListener('change',prompt);
  form.addEventListener('input',e=>{
    if(!pending&&!preparation&&e.target.name!=='website')preparation=prepare();
    if(e.target===email||e.target===message)error(e.target);
    find('#iq-count').textContent=message.value.length+' / 1500';
    fail.hidden=true;
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    if(pending)return;
    if(!email.value.trim().toLowerCase().endsWith('.invalid'))metric('submit');
    const badMail=!email.validity.valid||!email.value.trim().match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/);
    const text=message.value.trim();
    const links=/\b(?:https?:\/\/|www\.)\S+/gi;
    const badText=text.length<10||text.length>1500?'Please add at least 10 characters about your project.':
      (text.match(links)||[]).length>4?'Please keep your message to four links or fewer.':
      !/[\p{L}\p{N}]/u.test(text.replace(links,'')) || /^(.)\1+$/u.test(text.replace(/\s/g,''))?'Add a short description of the work you need.':'';
    error(email,badMail?'Enter a valid email for my reply.':'');
    error(message,badText);
    if(badMail||badText){(badMail?email:message).focus();return}
    const data=Object.fromEntries(new FormData(form));
    data.email=data.email.trim();data.message=data.message.trim();
    const body=JSON.stringify(data);
    pending=true;fail.hidden=true;
    for(const el of form.elements)el.disabled=true;
    send.textContent='Sending…';form.setAttribute('aria-busy','true');
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),24000);
    let reason='I couldn’t confirm delivery. Your details are still here. Retry or message me on LinkedIn.';
    try{
      if(last!==body){token=crypto.randomUUID();last=body}
      for(let attempt=0;attempt<2;attempt++){
        const check=await takeTicket();
        if(check.status===429)reason='Please try again in ten minutes or message me on LinkedIn.';
        if(!check.ticket)throw Error('check unavailable');
        if(check.ready>Date.now())await new Promise(done=>setTimeout(done,check.ready-Date.now()));
        const payload={...data,id:token,ticket:check.ticket};
        // Delivery is independent of analytics consent or script availability.
        try {
          const tag=window.portfolioAttribution?.();
          if(tag && !data.email.toLowerCase().endsWith('.invalid'))payload.attribution=tag;
        }catch{ /* optional counters must not interrupt a project request */ }
        const res=await post(endpoint,payload,controller.signal);
        const result=await res.json();
        if(res.ok&&result.received===true)break;
        // Retry only after an explicit rejection before storage, never on a lost receipt.
        if(!attempt&&res.status===409&&result.error==='challenge')continue;
        if(res.status===429)reason='Please try again in an hour or reach me on LinkedIn.';
        else if(result.error==='email')reason='Please check your email address and try again.';
        else if(result.error==='description')reason='Describe the project in your own words and include up to four links.';
        else if(res.status===400||res.status===422)reason='Check your details and try again. LinkedIn is also available below.';
        throw Error('unconfirmed');
      }
      form.hidden=true;sent.hidden=false;find('strong').textContent=data.email;
      modal.setAttribute('aria-labelledby','iq-confirm');
      last='';token='';form.reset();find('.iq-more').open=false;find('#iq-count').textContent='0 / 1500';
      modal.scrollTop=0;
      if(modal.open)find('#iq-confirm').focus({preventScroll:true});
    }catch{
      fail.textContent=reason;fail.hidden=false;
      if(modal.open)fail.scrollIntoView({block:'nearest'});
    }finally{
      clearTimeout(timer);pending=false;form.removeAttribute('aria-busy');
      for(const el of form.elements)el.disabled=false;
      send.textContent=fail.hidden?'Send inquiry':'Try again';
    }
  });
  const targets='[data-brief],[data-inquire],a[href^="/#brief/"],a[href="#contact"],a[href="/#contact"]';
  document.querySelectorAll(targets).forEach(el=>el.setAttribute('aria-haspopup','dialog'));
  document.addEventListener('click',e=>{
    const trigger=e.target.closest(targets);
    if(!trigger||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button>0)return;
    e.preventDefault();const key=trigger.dataset.brief||trigger.hash?.split('/')[1];
    present(key||'');
  });
  function deepLink(){
    if(location.hash.startsWith('#brief/')){
      const focus=location.hash.slice(7);
      history.replaceState(history.state,'',location.pathname+location.search+'#contact');
      present(focus);
    }else if(location.hash==='#inquiry')present('');
  }
  window.addEventListener('hashchange',deepLink);deepLink();
})();
