// Quick test: paste URL gambar di Admin Panel dan cek preview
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
  await page.waitForTimeout(800);

  // Buka modal edit menu pertama
  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForSelector('#menuModal.open', { timeout: 5000 });
  await page.waitForTimeout(600);

  // 1. Paste URL gambar contoh (gambar local yang pasti bisa diakses)
  const testUrl = '/images/menu/kopi-susu-gula-aren.jpg';
  await page.evaluate((testUrl) => {
    const urlInput = document.getElementById('menuPhotoUrl');
    urlInput.value = testUrl;
    const evt = new Event('input', { bubbles: true });
    urlInput.dispatchEvent(evt);
  }, testUrl);

  await page.waitForTimeout(800);

  // 2. Cek preview gambar di modal (hanya cek elemen ada + src)
  const previewImg = await page.locator('#menuPhotoPreview img').count();
  const previewSrc = await page.locator('#menuPhotoPreview img').getAttribute('src');
  const previewNatural = previewImg > 0
    ? await page.locator('#menuPhotoPreview img').evaluate(
        (img) => img.naturalWidth
      )
    : 0;

  // 3. Cek form state setelah save (pakai selector spesifik)
  const formPhotoUrl = await page.evaluate(() => {
    const urlInput = document.getElementById('menuPhotoUrl');
    return urlInput ? urlInput.value : null;
  });

  return {
    previewImgCount: previewImg,
    previewSrcStart: previewSrc ? previewSrc.slice(0, 80) : null,
    previewNaturalWidth: previewNatural,
    formPhotoUrl: formPhotoUrl,
    previewWorks: previewImg > 0 && previewNatural > 0
  };
}