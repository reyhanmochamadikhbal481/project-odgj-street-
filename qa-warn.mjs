// Lacak sumber value "undefined" yang di-set ke input
export default async function run(page, ui) {
  await page.addInitScript(() => {
    window.__bad = [];
    for (const proto of [HTMLInputElement.prototype, HTMLTextAreaElement.prototype, HTMLSelectElement.prototype]) {
      const desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (!desc || !desc.set) continue;
      Object.defineProperty(proto, 'value', {
        configurable: true,
        enumerable: desc.enumerable,
        get() { return desc.get.call(this); },
        set(v) {
          if (v === undefined || v === 'undefined' || v === null && this.type === 'number') {
            window.__bad.push({ id: this.id || this.name || this.tagName, type: this.type || '', val: String(v), stack: (new Error().stack || '').split('\n').slice(1, 6).join(' | ') });
          }
          desc.set.call(this, v);
        },
      });
    }
  });

  await page.waitForSelector('#loginEmail', { timeout: 15000 });
  await page.fill('#loginEmail', 'owner@odgj.com');
  await page.fill('#loginPassword', 'odgj12345');
  await page.locator('button[type="submit"]').first().click();
  await page.waitForFunction(() => {
    const el = document.getElementById('menuNav');
    return el && el.offsetParent !== null;
  }, { timeout: 15000 });
  await page.waitForTimeout(2500);

  // Buka modal menu juga (jalankan openMenuModal utk edit pertama)
  await page.click('#menuNav');
  await page.waitForTimeout(600);
  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForTimeout(800);

  const bad = await page.evaluate(() => window.__bad || []);
  return { count: bad.length, bad: bad.slice(0, 10) };
}
