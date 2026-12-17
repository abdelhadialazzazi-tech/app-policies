'use strict';

const parameters = new URLSearchParams(location.search);
const language=parameters.get('lang');
const lang=['fr','ar'].includes(language)?language:'en';
document.documentElement.lang=lang;
document.documentElement.dir=lang==='ar'?'rtl':'ltr';
const messages={
 en:['Verify that you are human','Complete the verification to vote.','Try again','Verification complete.','Verification failed.'],
 fr:['Vérification humaine','Terminez la vérification pour voter.','Réessayer','Vérification terminée.','Échec de la vérification.'],
 ar:['تحقق من أنك إنسان','أكمل التحقق للتصويت.','حاول مجددًا','اكتمل التحقق.','فشل التحقق.']
}[lang];
const heading = document.querySelector('#heading');
const status = document.querySelector('#status');
const retry = document.querySelector('#retry');
const widget = document.querySelector('#challenge');

let widgetId;
let delivered = false;
[heading.textContent,status.textContent,retry.textContent]=messages;
function verified(token) {
  if (delivered || typeof token !== 'string' || !/^\S{1,2048}$/.test(token)) return;
  delivered = true;
  window.PsgCaptcha.postMessage(token);
  status.textContent=messages[3];
  retry.hidden = true;
}
function showRetry() {
  status.textContent=messages[4];
  retry.hidden = false;
}
window.fanReady = () => {
  if (!window.turnstile || widgetId !== undefined) return;
  widgetId = window.turnstile.render(widget, {
    sitekey: widget.dataset.sitekey,
    action: 'fan_signup',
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
