'use strict';

const parameters = new URLSearchParams(location.search);
const english = parameters.get('lang') === 'en';
const dashboard = parameters.get('client') === 'dashboard';
document.documentElement.lang = english ? 'en' : 'es';
const heading = document.querySelector('#heading');
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');
const widget = document.querySelector('#challenge');
let port;
let widgetId;
let delivered = false;
if (english) {
  heading.textContent = 'Verify that you are human';
  status.textContent = 'Complete the verification to vote.';
  retry.textContent = 'Try again';
}
if (dashboard) {
  status.textContent = 'Complete the verification to sign in.';
  window.addEventListener('message', (event) => {
    if (port || event.source !== window.parent || window.parent === window ||
        !['null', location.origin].includes(event.origin) ||
        event.data !== 'river-dashboard-captcha' || event.ports.length !== 1) return;
    port = event.ports[0];
    window.fanReady();
  });
}
function verified(token) {
  if (delivered || typeof token !== 'string' || !/^\S{1,2048}$/.test(token)) return;
  delivered = true;
  if (dashboard) {
    port.postMessage(token);
    port.close();
  } else if (window.RiverCaptcha) {
    window.RiverCaptcha.postMessage(token);
  }
  status.textContent = english ? 'Verification complete.' : 'Verificación completada.';
  retry.hidden = true;
}
function showRetry() {
  status.textContent = english ? 'Verification could not finish.' : 'No se pudo completar la verificación.';
  retry.hidden = false;
}
window.fanReady = () => {
  if (!window.turnstile || widgetId !== undefined || (dashboard && !port)) return;
  widgetId = window.turnstile.render(widget, {
    sitekey: widget.dataset.sitekey,
    action: dashboard ? 'dashboard_login' : 'fan_signup',
    language: document.documentElement.lang,
    size: 'flexible',
    'response-field': false,
    callback: verified,
    'error-callback': showRetry,
    'expired-callback': showRetry,
  });
};
retry.addEventListener('click', () => {
  if (widgetId === undefined) location.reload();
  else {
    retry.hidden = true;
    window.turnstile.reset(widgetId);
  }
});
document.querySelector('script[src^="https://challenges.cloudflare.com/"]')
  .addEventListener('error', showRetry);
