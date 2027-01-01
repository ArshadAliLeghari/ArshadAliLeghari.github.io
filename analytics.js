'use strict';
(() => {
  // This site has no inquiry backend. Measure contact intent, not sent messages.
  // Legacy links change hosts. Never count a redirect or a preview as a visit.
  if (location.hostname !== 'arshadalilegharigithubio.vercel.app') return;
  const id = 'G-GL11CZ7P15';
  const preference = 'aal_analytics_consent_v1';
  const allowed = navigator.globalPrivacyControl !== true;
  let state;
  try { state = localStorage.getItem(preference); } catch {}
  let started = false;
  let accepting = false;
  const canonical = document.querySelector('link[rel="canonical"]');
  const page = new URL(canonical?.href || location.pathname, location.origin);
  const pageLocation = location.origin + (page.origin === location.origin ? page.pathname : location.pathname);
  let referrer = '';
  try { if (document.referrer) referrer = new URL(document.referrer).origin + '/'; } catch {}
  const data = { page_location: pageLocation, page_referrer: referrer, page_title: document.title };
  function setPreference(value) {
    state = value;
    try { localStorage.setItem(preference, value); } catch {}
  }
  function send(event, params = {}) {
    if (started && accepting && allowed) {
      window.gtag('event', event, { ...data, ...params, send_to: id });
    }
  }
  function activate() {
    if (!allowed || started) return;
    accepting = true;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied', ad_storage: 'denied',
      ad_user_data: 'denied', ad_personalization: 'denied'
    });
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    window.gtag('js', new Date());
    // This is a static site. Let config send the only page view after opt-in.
    window.gtag('config', id, {
      ...data, allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(tag);
  }
  function eraseAnalyticsCookies() {
    document.cookie.split(';').forEach(entry => {
      const name = entry.split('=')[0].trim();
      if (/^_ga(?:_|$)/.test(name)) {
        for (const scope of ['', '; domain=' + location.hostname, '; domain=.' + location.hostname]) {
          document.cookie = name + '=; Max-Age=0; path=/' + scope + '; SameSite=Lax; Secure';
        }
      }
    });
  }
  function consent(value) {
    setPreference(value);
    if (value === 'yes' && allowed) {
      if (!started) activate();
      else if (!accepting) location.reload();
    } else if (started) {
      accepting = false;
      window['ga-disable-' + id] = true;
      window.gtag('consent', 'update', { analytics_storage: 'denied' });
      eraseAnalyticsCookies();
      // Return to a page with no third-party analytics script loaded.
      location.reload();
    } else {
      eraseAnalyticsCookies();
    }
    banner.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
  }

  const css = document.createElement('style');
  css.textContent = `
  .aal-consent[hidden]{display:none!important}
  .aal-consent{position:fixed;z-index:900;bottom:16px;left:16px;width:min(420px,calc(100vw - 32px));box-sizing:border-box;padding:18px;background:#fffdf7;color:#242320;box-shadow:0 8px 36px #0003;border:1px solid #242320;border-radius:12px;font:14px/1.5 system-ui,sans-serif}
  .aal-consent p{margin:0 0 12px}.aal-consent strong{font-size:16px;font-weight:700}
  .aal-consent a{color:#222;text-decoration:underline}.aal-consent-actions{display:flex;gap:8px;flex-wrap:wrap}
  .aal-consent button,.aal-cookie-settings{font:inherit;cursor:pointer;border:1px solid #242320;border-radius:6px;padding:8px 14px}
  .aal-consent button{background:#fffdf7;color:#242320;flex:1}.aal-consent button[data-choice=yes]{background:#242320;color:#fffdf7}
  .aal-cookie-settings{background:transparent;color:inherit;text-decoration:underline;padding:4px 8px;border-color:currentColor;margin:8px 0}
  @media(max-width:480px){.aal-consent{bottom:8px;left:8px;width:calc(100vw - 16px);padding:12px}}
  `;
  document.head.append(css);
  const banner = document.createElement('aside');
  banner.className = 'aal-consent';
  banner.id = 'aal-analytics-consent';
  banner.setAttribute('aria-label', 'Optional analytics cookies');
  banner.innerHTML = '<p><strong>Optional analytics</strong><br>I use Google Analytics to see which pages and contact options are useful. It only runs if you allow it. Your project brief stays in your browser. <a href="/privacy-policy/#cookies">Privacy policy</a></p><div class="aal-consent-actions"><button type="button" data-choice="no">Decline</button><button type="button" data-choice="yes">Allow analytics</button></div>';
  const settings = document.createElement('button');
  settings.className = 'aal-cookie-settings';
  settings.type = 'button';
  settings.textContent = 'Analytics preferences';
  settings.setAttribute('aria-controls', banner.id);
  settings.setAttribute('aria-expanded', 'false');
  const footer = document.querySelector('footer') || document.body;
  footer.append(settings);
  document.body.append(banner);
  banner.hidden = state === 'yes' || state === 'no' || !allowed;
  settings.hidden = !allowed;
  settings.setAttribute('aria-expanded', String(!banner.hidden));
  settings.addEventListener('click', () => {
    banner.hidden = !banner.hidden;
    settings.setAttribute('aria-expanded', String(!banner.hidden));
    if (!banner.hidden) banner.querySelector('button').focus();
  });
  banner.addEventListener('click', e => {
    const choice = e.target.closest('button[data-choice]');
    if (choice) consent(choice.dataset.choice);
  });
  if (state === 'yes' && allowed) activate();
  else if (!allowed || state === 'no') eraseAnalyticsCookies();

  // Contact link destinations are categorized without transmitting hrefs,
  // phone numbers, message text, form fields or button labels.
  document.addEventListener('click', e => {
    const link = e.target.closest?.('a[href]');
    if (!link) return;
    let url;
    try { url = new URL(link.href); } catch { return; }
    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') {
      send('contact_click', { method: 'whatsapp' });
    } else if (url.hostname === 'www.linkedin.com' || url.hostname === 'linkedin.com') {
      const contact = Boolean(link.closest('#inquiry') || /message|contact|chat/i.test(link.textContent));
      send(contact ? 'contact_click' : 'linkedin_profile_click', { method: 'linkedin' });
    }
  }, true);
  document.addEventListener('aal-brief-event', e => {
    const name = e.detail;
    if (['project_brief_open','project_brief_ready','project_brief_copied'].includes(name)) send(name);
  });
})();
