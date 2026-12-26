'use strict';
(() => {
  if (!window.HTMLDialogElement || !HTMLDialogElement.prototype.showModal) return;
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
      <button type="button" class="iq-close" aria-label="Close brief"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18L18 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>
      <div class="iq-overline"><i aria-hidden="true"></i> Arshad Ali Leghari</div>
      <form method="dialog" id="request-form" novalidate>
        <h2 id="inquiry-title" tabindex="-1">Your project <em>brief.</em></h2>
        <p class="iq-intro">Prepare a short message to copy into LinkedIn. Nothing is sent or stored by this website.</p>
        <label>Project type<select name="service">${Object.entries(services).map(([k,v])=>'<option value="'+k+'">'+v[0]+'</option>').join('')}</select></label>
        <label class="iq-message"><span id="iq-question"></span><textarea name="message" rows="3" minlength="10" maxlength="1500" required aria-describedby="iq-tip iq-message-error"></textarea></label>
        <div class="iq-meta"><span id="iq-tip">Leave out passwords and private client details.</span><span id="iq-count">0 / 1500</span></div>
        <div id="iq-message-error" class="iq-err" role="alert" hidden></div>
        <details class="iq-more"><summary>Budget and timing <span>(optional)</span></summary><div class="iq-row">
          <label>Budget in USD<select name="budget"><option value="">Select a range</option><option>Under $1,000</option><option>$1,000 to $5,000</option><option>$5,000 to $15,000</option><option>$15,000+</option><option>Need an estimate</option></select></label>
          <label>When to start<select name="timing"><option value="">Select a timeframe</option><option>As soon as possible</option><option>This month</option><option>Next 3 months</option><option>Exploring options</option></select></label>
        </div></details>
        <button type="submit" class="iq-send">Create brief</button>
        <p class="iq-privacy">Your draft stays in this browser. <a href="/privacy-policy/#project-briefs" target="_blank" rel="noopener noreferrer">Privacy policy</a></p>
      </form>
      <section class="iq-done" hidden aria-labelledby="iq-confirm">
        <h2 id="iq-confirm" tabindex="-1">Brief <em>ready.</em></h2>
        <p class="iq-intro">Copy the draft, open LinkedIn and paste it into a message to me. You decide when to send it.</p>
        <label>Your message<textarea id="iq-draft" rows="7" aria-label="Your project brief"></textarea></label>
        <button type="button" class="iq-send" id="iq-copy">Copy brief</button>
        <p id="iq-copy-status" role="status" aria-live="polite" class="iq-privacy"></p>
        <p class="iq-privacy"><a href="https://www.linkedin.com/in/arshadalileghari/" target="_blank" rel="noopener noreferrer">Open LinkedIn</a> · <button type="button" class="iq-edit" id="iq-edit">Edit details</button></p>
      </section>
      <div class="iq-alt">Prefer a direct message? <a href="https://www.linkedin.com/in/arshadalileghari/" rel="noopener noreferrer" target="_blank">Message me on LinkedIn</a></div>
    </div>`;
  document.body.append(modal);
  const find=sel=>modal.querySelector(sel);
  const form=find('form'),ready=find('.iq-done'),draft=find('#iq-draft'),status=find('#iq-copy-status');
  const {service,message,budget,timing}=form.elements;
  function prompt(){ const [,q,p]=services[service.value];find('#iq-question').textContent=q;message.placeholder=p; }
  function error(reason=''){const box=find('#iq-message-error');box.textContent=reason;box.hidden=!reason;if(reason)message.setAttribute('aria-invalid','true');else message.removeAttribute('aria-invalid');}
  function present(key){
    if(modal.open)return;
    if(key||!message.value){service.value=key?resolve(key):initial;prompt();}
    modal.showModal();document.body.classList.add('iq-open');
    document.dispatchEvent(new CustomEvent('art-state',{detail:{blocked:true}}));
    modal.scrollTop=0;find('#inquiry-title').focus({preventScroll:true});
  }
  modal.addEventListener('close',()=>{
    document.body.classList.remove('iq-open');
    if(location.hash==='#inquiry')history.replaceState(history.state,'',location.pathname+location.search);
    error();status.textContent='';ready.hidden=true;form.hidden=false;
    modal.setAttribute('aria-labelledby','inquiry-title');
    document.dispatchEvent(new CustomEvent('art-state',{detail:{blocked:!!document.querySelector('dialog[open]')}}));
  });
  find('.iq-close').onclick=()=>modal.close();
  modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
  service.addEventListener('change',prompt);
  form.addEventListener('input',()=>{error();find('#iq-count').textContent=message.value.length+' / 1500';});
  form.addEventListener('submit',e=>{
    e.preventDefault();const content=message.value.trim();
    if(content.length<10||content.length>1500){error('Please describe your project in 10 to 1,500 characters.');message.focus();return;}
    draft.value=['Hi Arshad, I’m looking for help with '+services[service.value][0].toLowerCase()+'.',content,budget.value?'Budget: '+budget.value:'',timing.value?'Timeline: '+timing.value:'','Would you be open to discussing the scope and next steps?'].filter(Boolean).join('\n\n');
    form.hidden=true;ready.hidden=false;status.textContent='';modal.setAttribute('aria-labelledby','iq-confirm');modal.scrollTop=0;find('#iq-confirm').focus({preventScroll:true});
  });
  draft.addEventListener('input',()=>{status.textContent='';});
  find('#iq-copy').addEventListener('click',async()=>{
    try{await navigator.clipboard.writeText(draft.value);status.textContent='Copied. Open LinkedIn and paste your message.';}
    catch{draft.focus();draft.select();status.textContent='Your text is selected. Copy it on your device, then paste it into LinkedIn.';}
  });
  find('#iq-edit').onclick=()=>{ready.hidden=true;form.hidden=false;modal.setAttribute('aria-labelledby','inquiry-title');modal.scrollTop=0;message.focus({preventScroll:true});};
  prompt();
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
