// QA2: buka modal edit menu dan tunggu transisi selesai sebelum screenshot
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

  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForSelector('#menuModal.open', { timeout: 5000 });

  // Tunggu gambar preview termuat penuh
  await page.waitForFunction(() => {
    const img = document.querySelector('#menuPhotoPreview img');
    return img && img.complete && img.naturalWidth > 0;
  }, { timeout: 8000 });

  // Pastikan modal benar-benar terlihat
  const box = await page.locator('#menuModal .modal-card').boundingBox();
  const visible = await page.locator('#menuModal .modal-card').isVisible();

  await page.screenshot({ path: 'qa-menu-modal-open.png' });

  return { modalVisible: visible, modalBox: box };
}
