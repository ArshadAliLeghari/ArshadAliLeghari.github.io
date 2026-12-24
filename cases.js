'use strict';
(() => {
  const one = s => document.querySelector(s);
  const masthead = one('.masthead');
  const pin = () => masthead.classList.toggle('pinned',scrollY>12);
  pin();
  window.addEventListener('scroll',pin,{passive:true});
  const proof = one('.show-proof'), viewer = one('#proof-view'), zoom = one('#zoom');
  const scroller = one('.viewer-scroll');
  const enlarge = active => {
    scroller.classList.toggle('magnified',active);
    zoom.setAttribute('aria-pressed',String(active));
    zoom.textContent=active?'Fit image':'Zoom in';
    scroller.scrollTop=scroller.scrollLeft=0;
  };
  if (viewer.showModal) {
    proof.setAttribute('aria-haspopup','dialog');
    proof.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
      event.preventDefault();
      enlarge(false);
      viewer.showModal();
      document.body.classList.add('proof-open');
    });
    viewer.addEventListener('close',()=>document.body.classList.remove('proof-open'));
    viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
    one('#dismiss').addEventListener('click',()=>viewer.close());
    zoom.addEventListener('click',()=>enlarge(!scroller.classList.contains('magnified')));
  }
  const widget=one('#widget');
  if (!widget)return;
  const choices=one('.demo-options');
  const buttons=[...choices.querySelectorAll('button')];
  const counts=['18 units available.','18 available, broken down by equipment type.','18 available, 27 in use, 45 total.'];
  const choose=i=>{
    widget.dataset.size=buttons[i].textContent.toLowerCase();
    buttons.forEach((button,n)=>button.setAttribute('aria-pressed',String(n===i)));
    one('#widget-status').textContent=counts[i];
  };
  buttons.forEach((button,i)=>button.addEventListener('click',()=>{choose(i)}));
  choose(1);
  choices.hidden=false;
})();
