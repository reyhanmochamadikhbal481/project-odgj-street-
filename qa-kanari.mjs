// Uji kanari: apakah page.screenshot benar menangkap DOM page ini?
export default async function run(page, ui) {
  await page.goto('http://localhost:3000/', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => {
    const g = document.getElementById('menuGrid');
    return g && g.children.length > 0;
  }, { timeout: 15000 });

  // Sisipkan blok merah besar di posisi atas
  await page.evaluate(() => {
    const d = document.createElement('div');
    d.id = 'kanari';
    d.textContent = 'KANARI-MERAH-12345';
    d.style.cssText = 'position:fixed;top:0;left:0;width:400px;height:120px;background:red;color:white;font-size:32px;z-index:99999;';
    document.body.appendChild(d);
  });
  await page.waitForTimeout(600);

  const kanariExists = await page.evaluate(() => !!document.getElementById('kanari'));
  await page.screenshot({ path: 'qa-kanari.png' });

  return { kanariExists, note: 'cek apakah blok merah terlihat di qa-kanari.png' };
}
