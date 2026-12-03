// QA komprehensif: sidebar, view switching, modal, upload, CSP, warning
export default async function run(page, ui) {
  const consoleIssues = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') {
      consoleIssues.push({ type: msg.type(), t: msg.text().slice(0, 160) });
    }
  });

  const results = {};

  // 1. Login
  await page.waitForSelector('#loginEmail', { timeout: 15000 });
  await page.fill('#loginEmail', 'owner@odgj.com');
  await page.fill('#loginPassword', 'odgj12345');
  await page.locator('button[type="submit"]').first().click();
  await page.waitForFunction(() => {
    const el = document.getElementById('menuNav');
    return el && el.offsetParent !== null;
  }, { timeout: 15000 });
  await page.waitForTimeout(1500);
  results.login = 'OK';

  // 2. Sidebar tampil (desktop 1280px)
  const sidebarBox = await page.locator('#sidebar').boundingBox();
  results.sidebarVisible = !!sidebarBox && sidebarBox.x >= 0 && sidebarBox.x < 10;
  results.sidebarWidth = sidebarBox?.width;

  // 3. Hanya SATU view yang tampil (view switching bekerja)
  results.visibleViews = await page.evaluate(() => {
    return [...document.querySelectorAll('.a-view')]
      .filter(v => v.offsetParent !== null || getComputedStyle(v).display !== 'none')
      .map(v => v.id);
  });

  // 4. Klik menu → view-menu aktif
  await page.click('#menuNav');
  await page.waitForTimeout(900);
  results.activeViewAfterClick = await page.evaluate(() => {
    const a = document.querySelector('.a-view.active');
    return a ? a.id : null;
  });
  results.menuBoardLoaded = (await page.locator('#menuBoard').innerText()).includes('Kopi Susu');

  // 5. Buka modal edit — harus overlay di viewport
  const editBtn = await page.locator('#menuBoard button:has-text("Edit")').first();
  await editBtn.click();
  await page.waitForSelector('#menuModal.open', { timeout: 5000 });
  await page.waitForFunction(() => {
    const img = document.querySelector('#menuPhotoPreview img');
    return img && img.complete && img.naturalWidth > 0;
  }, { timeout: 8000 });
  await page.waitForTimeout(400);

  const modalInfo = await page.evaluate(() => {
    const m = document.getElementById('menuModal');
    const card = m.querySelector('.modal-card');
    const r = card.getBoundingClientRect();
    const cs = getComputedStyle(m);
    return {
      position: cs.position,
      display: cs.display,
      cardTop: Math.round(r.top),
      cardBottom: Math.round(r.bottom),
      inViewport: r.top >= 0 && r.bottom <= window.innerHeight + 1,
      viewportH: window.innerHeight,
    };
  });
  results.modal = modalInfo;

  // 6. Form edit terisi benar (category & sort tidak undefined)
  results.formState = await page.evaluate(() => ({
    categoryValue: document.getElementById('menuCategory').value,
    categoryText: document.getElementById('menuCategory').selectedOptions[0]?.text,
    sortValue: document.getElementById('menuSort').value,
    priceValue: document.getElementById('menuPrice').value,
    photoUrl: document.getElementById('menuPhotoUrl').value,
  }));

  // 7. Elemen upload ada
  results.uploadUI = {
    fileInput: (await page.locator('#menuPhotoFile').count()) > 0,
    uploadBtn: await page.locator('#uploadPhotoBtn').innerText(),
  };

  // Screenshot modal terbuka
  await page.screenshot({ path: 'qa-fixed-modal.png' });

  // 8. Tutup modal, cek view lain (reservasi) juga berganti view
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const resNav = page.locator('.a-sidebar-btn[data-view="reservations"]');
  await resNav.click();
  await page.waitForTimeout(900);
  results.activeViewAfterRes = await page.evaluate(() => document.querySelector('.a-view.active')?.id);

  await page.screenshot({ path: 'qa-fixed-reservation.png' });

  // 9. Kumpulkan console issues setelah semua interaksi
  results.consoleIssues = consoleIssues;

  return results;
}
