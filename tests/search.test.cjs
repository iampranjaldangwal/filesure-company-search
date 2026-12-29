// Tests execute the actual browser script with a minimal DOM and fetch stub.
// All company records below are synthetic test fixtures.
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const html = readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const source = html.match(/<script>([\s\S]+)<\/script>/)[1];

const fixture = [
  ['MAHINDRA & MAHINDRA LIMITED', 'L00000000000000000001', 'Active', '01/01/2000', 'Address'],
  ['MAHINDRA LOGISTICS LIMITED', 'L00000000000000000002', 'Inactive', null, null],
  ['TATA CONSULTANCY SERVICES LIMITED', 'L00000000000000000003', 'Active', null, null],
  ['<script> test', null, null, null, '<img src=x>'],
  null,
];

async function boot(data = fixture, ok = true) {
  const els = {};
  for (const key of ['q', 'meta', 'results', 'detail']) {
    els[key] = {
      value: '', disabled: true, innerHTML: '', textContent: '',
      style: {}, events: {},
      addEventListener(event, fn) { this.events[event] = fn; },
      focus() { this.focused = true; },
      scrollIntoView() {},
    };
  }
  const app = new Function('document', 'fetch', 'setTimeout', 'clearTimeout',
    source + '\nreturn { search, badge, norm };')(
    { getElementById: key => els[key] },
    async () => ({ ok, json: async () => data }),
    fn => fn(), () => {});
  for (let i = 0; i < 10; i++) await Promise.resolve();
  return { els, app };
}

test('valid records load and invalid rows are ignored', async () => {
  const { els } = await boot();
  assert.equal(els.q.disabled, false);
  assert.match(els.meta.textContent, /4 real/);
});

for (const query of ['Mahindra & Mahindra', 'Mahindra and Mahindra', 'mahindraandmahindra']) {
  test('normalized query: ' + query, async () => {
    const { els, app } = await boot();
    app.search(query);
    assert.match(els.results.innerHTML, /MAHINDRA &amp; MAHINDRA LIMITED/);
  });
}

test('prefix search finds related companies', async () => {
  const { els, app } = await boot();
  app.search('mahindra');
  assert.match(els.results.innerHTML, /LOGISTICS/);
  assert.match(els.results.innerHTML, /MAHINDRA &amp; MAHINDRA/);
});

test('Inactive is not misclassified as Active', async () => {
  const { app } = await boot();
  assert.match(app.badge('Inactive'), /badge inactive/);
  assert.doesNotMatch(app.badge('Inactive'), /badge active/);
});

test('exact CIN lookup', async () => {
  const { els, app } = await boot();
  app.search('L00000000000000000003');
  assert.match(els.results.innerHTML, /TATA CONSULTANCY/);
  assert.doesNotMatch(els.results.innerHTML, /MAHINDRA/);
});

test('short query clears result list', async () => {
  const { els, app } = await boot();
  app.search('mahindra');
  app.search('x');
  assert.equal(els.results.innerHTML, '');
});

test('no match has a useful empty state', async () => {
  const { els, app } = await boot();
  app.search('nonexistent');
  assert.equal(els.meta.textContent, 'No matches');
  assert.match(els.results.innerHTML, /No companies match/);
});

test('result fields are HTML-escaped', async () => {
  const { els, app } = await boot();
  app.search('script');
  assert.match(els.results.innerHTML, /&lt;script&gt;/);
  assert.doesNotMatch(els.results.innerHTML, /<script>/);
});

test('detail view escapes address, handles missing fields and receives focus', async () => {
  const { els, app } = await boot();
  app.search('script');
  els.results.events.click({ target: { closest: () => ({ dataset: { i: '3' } }) } });
  assert.match(els.detail.innerHTML, /Not available in source data/);
  assert.match(els.detail.innerHTML, /&lt;img src=x&gt;/);
  assert.equal(els.detail.focused, true);
});

test('HTTP failure leaves search disabled and shows an error', async () => {
  const { els } = await boot([], false);
  assert.equal(els.q.disabled, true);
  assert.match(els.meta.textContent, /Could not load/);
});

test('invalid data leaves search disabled and shows an error', async () => {
  const { els } = await boot({});
  assert.equal(els.q.disabled, true);
  assert.match(els.meta.textContent, /Could not load/);
});
