// QA: login ke admin, buka modal edit menu, cek UI upload foto
export default async function run(page, ui) {
  const results = {};

  // Tunggu form login
  await page.waitForSelector('#loginEmail', { timeout: 15000 });
  await page.fill('#loginEmail', 'owner@odgj.com');
  await page.fill('#loginPassword', 'odgj12345');

  // Klik tombol login
  const loginBtn = await page.locator('button[type="submit"]').first();
  await loginBtn.click();

  // Tunggu dashboard admin muncul
  await page.waitForFunction(() => {
    const el = document.getElementById('menuNav');
    return el && el.offsetParent !== null;
  }, { timeout: 15000 });
  results.login = 'OK';

  // Buka view menu
  await page.click('#menuNav');
  await page.waitForTimeout(800);

  // Cek apakah board menu termuat
  const boardText = await page.locator('#menuBoard').innerText();
  results.menuBoardLoaded = boardText.includes('Kopi Susu');

  // Klik tombol Edit pertama
  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForSelector('#menuModal.open', { timeout: 5000 });

  // Cek elemen baru ada
  results.hasFileInput = (await page.locator('#menuPhotoFile').count()) > 0;
  results.hasUploadBtn = (await page.locator('#uploadPhotoBtn').count()) > 0;
  results.hasUrlInput = (await page.locator('#menuPhotoUrl').count()) > 0;
  results.uploadBtnText = await page.locator('#uploadPhotoBtn').innerText();

  // Cek preview foto menu tampil
  await page.waitForTimeout(600);
  const previewHasImg = (await page.locator('#menuPhotoPreview img').count()) > 0;
  results.previewImgVisible = previewHasImg;
  if (previewHasImg) {
    results.previewSrc = await page.locator('#menuPhotoPreview img').getAttribute('src');
    // Cek gambar benar-benar termuat (bukan broken)
    results.previewImgNaturalWidth = await page.locator('#menuPhotoPreview img').evaluate(
      (img) => img.naturalWidth
    );
  }

  // Ambil screenshot modal
  await page.screenshot({ path: 'qa-menu-modal.png', fullPage: false });

  return results;
}
