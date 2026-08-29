import { test as base, expect } from '../client/node_modules/@playwright/test/index.js';

const isExpectedFailure = (url, status) => (
  (url.includes('/api/auth/register') && [400, 409].includes(status))
  || (url.includes('/api/admin/') && status === 403)
  || (url.includes('/api/admin/dishes') && status === 400)
  || (url.includes('/api/orders') && status === 503)
);

export const test = base.extend({
  networkAndConsoleAudit: [async ({ page }, use) => {
    const unexpected = [];
    const expectedStatusCodes = new Set();
    const onConsole = (message) => {
      const isExpectedResourceFailure = [...expectedStatusCodes]
        .some((status) => message.text().includes(`status of ${status}`));
      if (message.type() === 'error' && !isExpectedResourceFailure) {
        unexpected.push(`console: ${message.text()}`);
      }
    };
    const onPageError = (error) => unexpected.push(`pageerror: ${error.message}`);
    const onResponse = (response) => {
      const url = response.url();
      const status = response.status();
      if (url.startsWith('http://127.0.0.1:') && status >= 400) {
        if (isExpectedFailure(url, status)) expectedStatusCodes.add(status);
        else unexpected.push(`HTTP ${status}: ${url}`);
      }
    };

    page.on('console', onConsole);
    page.on('pageerror', onPageError);
    page.on('response', onResponse);
    await use();
    expect(unexpected, unexpected.join('\n')).toEqual([]);
  }, { auto: true }]
});

export { expect };
