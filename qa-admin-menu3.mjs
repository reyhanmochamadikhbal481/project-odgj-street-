// QA3: periksa computed style #menuModal
export default async function run(page, ui) {
  await page.waitForSelector('#loginEmail', { timeout: 15000 });
  await page.fill('#loginEmail', 'owner@odgj.com');
  await page.fill('#loginPassword', 'odgj12345');
  await page.locator('button[type="submit"]').first().click();
  await page.waitForFunction(() => {
    const el = document.getElementById('menuNav');
    return el && el.offsetParent !== null;
  }, { timeout: 15000 });

  await page.click('#menuNav');
  await page.waitForTimeout(600);

  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForSelector('#menuModal.open', { timeout: 5000 });
  await page.waitForTimeout(500);

  const info = await page.evaluate(() => {
    const m = document.getElementById('menuModal');
    const cs = getComputedStyle(m);
    const rect = m.getBoundingClientRect();
    return {
      parentTag: m.parentElement.tagName + '.' + m.parentElement.className,
      position: cs.position,
      display: cs.display,
      zIndex: cs.zIndex,
      transform: cs.transform,
      rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height },
      scrollY: window.scrollY,
      bodyTransform: getComputedStyle(document.body).transform,
      htmlTransform: getComputedStyle(document.documentElement).transform,
      ancestorsWithTransform: (() => {
        const list = [];
        let p = m.parentElement;
        while (p && p !== document.documentElement) {
          const t = getComputedStyle(p).transform;
          if (t && t !== 'none') list.push(p.tagName + '.' + p.className + ' => ' + t);
          p = p.parentElement;
        }
        return list;
      })(),
    };
  });

  return info;
}
