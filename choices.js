'use strict';
// Remove the portfolio's retired first-party tracking cookies. No new cookies,
// tracking events, or requests are created by this script.
(() => {
  for(const key of ['aal_choice','aal_ref','aal_visit']) {
    try { document.cookie=key+'=; Max-Age=0; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':''); } catch {}
  }
  for(const el of document.querySelectorAll('#cookie-banner,#cookie-settings,#cookie-alert,[data-settings]')) el.remove();
  document.documentElement.style.setProperty('--choice-space','0px');
})();
