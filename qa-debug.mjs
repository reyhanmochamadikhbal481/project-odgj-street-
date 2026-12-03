// Debug: ukur state sebelum & sesudah screenshot + cek tab ganda
export default async function run(page, ui) {
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => { localStorage.clear(); });
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });

  await page.waitForFunction(() => {
    const g = document.getElementById('menuGrid');
    return g && g.children.length > 0;
  }, { timeout: 15000 });

  await page.evaluate(() => {
    document.getElementById('drawer').classList.remove('open');
    document.getElementById('menu').scrollIntoView({ block: 'start' });
  });
  await page.waitForTimeout(2500);

  const measure = () => page.evaluate(() => ({
    scrollY: Math.round(window.scrollY),
    drawerOpen: document.getElementById('drawer').classList.contains('open'),
    cartCount: document.getElementById('cartCount')?.textContent,
    url: location.href,
    title: document.title,
  }));

  const before = await measure();
  await page.screenshot({ path: 'qa-debug.png' });
  const after = await measure();

  const pages = page.context().pages();
  return {
    before,
    after,
    pageCount: pages.length,
    pageUrls: await Promise.all(pages.map(p => p.url())),
    activeIndex: pages.indexOf(page),
  };
}
