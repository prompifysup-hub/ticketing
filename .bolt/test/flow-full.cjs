// Full click-through of the Helpdesk template against its in-memory demo data (AUDIENCE = 'both').
// SPA navigation only after the first load, because the demo store lives in memory.
const puppeteer = require('puppeteer-core');
const [base, out] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failures = 0;
(async () => {
  const browser = await puppeteer.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', headless: 'new', defaultViewport: { width: 1400, height: 950 } });
  const page = await browser.newPage();
  page.on('pageerror', (e) => { failures++; console.log('[pageerror]', e.message); });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('404')) console.log('[console]', m.text().slice(0, 200)); });
  page.on('dialog', (d) => d.accept());
  const el = async (text, tag = '*') => {
    const els = await page.$$(`xpath/.//${tag}[normalize-space(.)='${text}']`);
    for (const e of els) { const b = await e.boundingBox(); if (b && b.width > 0) return e; }
    throw new Error(`"${text}" not found`);
  };
  const click = async (text, tag) => { await (await el(text, tag)).click(); await sleep(500); };
  const nav = async (text) => { await (await el(text, 'a')).click(); await sleep(700); };
  const has = async (text) => (await page.evaluate(() => document.body.innerText)).toLowerCase().includes(text.toLowerCase());
  const path = () => new URL(page.url()).pathname + new URL(page.url()).search;
  const check = (name, ok) => { if (!ok) failures++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}`); };
  const step = async (name, fn) => { try { await fn(); } catch (e) { failures++; console.log(`FAIL ${name}: ${e.message.slice(0, 160)}`); await page.screenshot({ path: `${out}-fail.png` }); } };
  const statValue = (title) => page.$eval(`xpath/.//p[normalize-space(.)='${title}']/following-sibling::p`.replace('xpath/', ''), (e) => e.textContent).catch(() => null);
  const stat = async (title) => {
    const [p] = await page.$$(`xpath/.//p[normalize-space(.)='${title}']/following-sibling::p`);
    return p ? p.evaluate((e) => Number(e.textContent)) : NaN;
  };

  await page.goto(`${base}/dashboard`, { waitUntil: 'networkidle2' }); await sleep(1000);

  await step('dashboard', async () => {
    check('dashboard heading', await has('Dashboard'));
    check('no bell / online / dropdown leftovers', !(await has('Online')) && (await page.$$('header button')).length === 1);
    const total30 = await stat('Total Tickets');
    await page.select('main select', '7'); await sleep(300);
    const total7 = await stat('Total Tickets');
    await page.select('main select', '0'); await sleep(300);
    const totalAll = await stat('Total Tickets');
    check(`date range changes the stats (7d ${total7} ≤ 30d ${total30} ≤ all ${totalAll})`, total7 <= total30 && total30 <= totalAll && totalAll === 6);
    check('recent replies listed', await has('replied on'));
    check('pending tickets listed', await has('Payment processing issue'));
  });

  await step('sidebar', async () => {
    const before = await page.$eval('aside', (a) => a.getBoundingClientRect().width);
    await (await page.$('header button')).click(); await sleep(400);
    const after = await page.$eval('aside', (a) => a.getBoundingClientRect().width);
    await (await page.$('header button')).click(); await sleep(400);
    check(`menu collapses and expands (${before} → ${after})`, after < before);
    for (const [link, p] of [['Tickets', '/tickets'], ['New Ticket', '/tickets/new'], ['Settings', '/settings'], ['Customer portal', '/support'], ]) {
      if (link === 'Customer portal') { await nav(link); check(`sidebar → ${link}`, path() === p); await nav('Staff area'); continue; }
      await nav(link); check(`sidebar → ${link}`, path() === p);
    }
    await nav('Dashboard'); check('sidebar → Dashboard', path() === '/dashboard');
  });

  await step('queue tabs and search', async () => {
    await nav('Tickets');
    check('All tab shows 6', await has('6 tickets'));
    for (const [tab, n] of [['Open', 2], ['Pending', 2], ['Closed', 2]]) {
      await (await page.$(`xpath/.//button[@role='tab'][starts-with(normalize-space(.),'${tab}')]`)).click(); await sleep(300);
      check(`${tab} tab shows ${n} and sets ?status`, (await has(`${n} tickets`)) && path() === `/tickets?status=${tab.toLowerCase()}`);
    }
    await (await page.$(`xpath/.//button[@role='tab'][starts-with(normalize-space(.),'All')]`)).click(); await sleep(300);
    await page.type('input[placeholder="Search tickets…"]', 'refund'); await sleep(300);
    check('search "refund" finds 1', await has('1 tickets'));
    await page.click('input[placeholder="Search tickets…"]', { clickCount: 3 }); await page.keyboard.type('Billing portal'); await sleep(300);
    check('search finds custom field value', await has('Payment processing issue'));
  });

  await step('new ticket', async () => {
    await nav('New Ticket');
    await click('Submit Ticket', 'button'); await sleep(300);
    check('empty form is not submitted (subject + description required)', path() === '/tickets/new');
    await page.type('#ticket-name', 'Ana Silva'); await page.type('#ticket-email', 'ana@example.com');
    await page.type('#ticket-subject', 'Printer on floor 2 is jammed');
    await page.select('#ticket-priority', 'high');
    await page.type('#ticket-description', 'Paper jam error since this morning.');
    await click('Submit Ticket', 'button'); await sleep(500);
    check('opens the new ticket page', path().startsWith('/tickets/') && (await has('Printer on floor 2 is jammed')));
    check('new ticket is open + high', (await has('open')) && (await has('high')));
  });

  await step('ticket page', async () => {
    const selects = await page.$$('main select');
    await selects[1].select('low'); await sleep(300);
    check('priority change shows', (await page.$$eval('main span', (s) => s.map((e) => e.textContent.trim().toLowerCase()))).includes('low'));
    await page.type('main textarea', 'We are sending a technician.');
    await click('Send Reply', 'button'); await sleep(400);
    check('staff reply appears', await has('We are sending a technician.'));
    check('staff reply moves open → pending', (await page.$$eval('main select', (s) => s[0].value)) === 'pending');
    await (await page.$$('main select'))[0].select('closed'); await sleep(300);
    check('status change to closed', (await page.$$eval('main select', (s) => s[0].value)) === 'closed');
    // custom dropdown field "Product" saves immediately
    const productSelect = (await page.$$('main select'))[2];
    await productSelect.select('Website'); await sleep(300);
    check('custom dropdown field saves', (await page.$$eval('main select', (s) => s[2].value)) === 'Website');
    await click('Delete', 'button'); await sleep(600);
    check('delete returns to the queue', path() === '/tickets');
    check('deleted ticket is gone', !(await has('Printer on floor 2 is jammed')));
  });

  await step('settings', async () => {
    await nav('Settings');
    await click('Add field', 'button');
    check('empty name is refused', await has('Give the field a name.'));
    await page.type('input[placeholder="e.g. Order number"]', 'Location');
    await click('Add field', 'button');
    check('text field added', await has('Location'));
    await page.type('input[placeholder="e.g. Order number"]', 'Channel');
    const typeSelect = (await page.$$('main form select'))[0];
    await typeSelect.select('select'); await sleep(200);
    await click('Add field', 'button');
    check('dropdown without choices is refused', await has('Add at least one choice'));
    await page.type('input[placeholder="e.g. Website, Mobile app, Billing portal"]', 'Phone, Email, Chat');
    await click('Add field', 'button');
    check('dropdown field added with choices', await has('Dropdown: Phone, Email, Chat'));
    const rows = async () => page.$$eval('main .font-medium', (els) => els.map((e) => e.textContent.trim()));
    const order1 = await rows();
    const editButtons = await page.$$('button[title="Edit"]');
    await editButtons[editButtons.length - 1].click(); await sleep(200);
    const nameInput = await page.$('input[placeholder="e.g. Order number"]');
    await nameInput.click({ clickCount: 3 }); await page.keyboard.type('Contact channel');
    await click('Save field', 'button');
    check('field renamed', await has('Contact channel'));
    const ups = await page.$$('button[title="Move up"]');
    await ups[ups.length - 1].click(); await sleep(400);
    const order2 = await rows();
    check('move up reorders', order2.indexOf('Contact channel') < order2.indexOf('Location'));
    const dels = await page.$$('button[title="Delete"]');
    const before = (await page.$$('button[title="Delete"]')).length;
    await dels[0].click(); await sleep(400);
    check('field deleted', (await page.$$('button[title="Delete"]')).length === before - 1);
    void order1;
  });

  await step('new fields on the form', async () => {
    await nav('New Ticket');
    check('custom fields appear on the new ticket form', (await has('Location')) && (await has('Contact channel')));
  });

  await step('public pages', async () => {
    await nav('Customer portal');
    await page.type('#ticket-name', 'Ben Ode'); await page.type('#ticket-email', 'ben@example.com');
    await page.type('#ticket-subject', 'Where is my order?'); await page.type('#ticket-description', 'Ordered last week, no update.');
    check('public form has no priority', !(await page.$('#ticket-priority')));
    await click('Send request', 'button'); await sleep(500);
    const num = await page.$eval('main p span.font-semibold', (e) => e.textContent.replace('#', ''));
    check(`request number shown (${num})`, /^[0-9A-Z]{6}$/.test(num));
    await click('Check this request', 'button').catch(async () => { await nav('Check this request'); });
    await sleep(500);
    const inputs = await page.$$('main form input');
    await inputs[1].type('ben@example.com'); await click('Find', 'button');
    check('request found', await has('Where is my order?'));
    await page.type('main textarea', 'Any news?'); await click('Send reply', 'button'); await sleep(400);
    check('customer reply appears', await has('Any news?'));
    // A pending demo ticket (Maria, "Payment processing issue", id demo-t1 → number DEMOT1)
    const num2 = await page.$('main form input');
    await num2.click({ clickCount: 3 }); await page.keyboard.type('#demot1');
    const mail = (await page.$$('main form input'))[1];
    await mail.click({ clickCount: 3 }); await page.keyboard.type('wrong@example.com'); await click('Find', 'button');
    check('wrong email is refused', await has('No request matches that number and email.'));
    await mail.click({ clickCount: 3 }); await page.keyboard.type('MARIA@example.com'); await click('Find', 'button');
    check('"#" + lower-case number and other-case email still find it', (await has('Payment processing issue')) && (await page.evaluate(() => document.body.innerText.toLowerCase())).includes('pending'));
    await page.type('main textarea', 'Here is the screenshot.'); await click('Send reply', 'button'); await sleep(400);
    check('customer reply re-opens a pending ticket', (await page.$$eval('main span', (s) => s.map((e) => e.textContent.trim().toLowerCase()))).includes('open'));
    await nav('Staff area');
    await nav('Tickets');
    check('public request reaches the staff queue', await has('Where is my order?'));
  });

  await page.screenshot({ path: `${out}-end.png` });
  console.log(failures === 0 ? '\nALL PASSED' : `\n${failures} FAILED`);
  await browser.close();
})().catch((e) => { console.log('FAIL', e.message); process.exit(1); });
