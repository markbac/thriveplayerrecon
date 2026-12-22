import { WebApp } from './app_ui';

/** Draw the page straight away (module scripts run once the page is parsed), so the UI kit's
 * nt.js finds the header, the pages and the menu when it sets up on DOMContentLoaded. */
function start(): void {
  const root = document.getElementById('app');
  if (root) {
    new WebApp(root);
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
