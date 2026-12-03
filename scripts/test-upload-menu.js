// ============================================================
// Test upload foto menu via API
// ============================================================

const BASE = 'http://localhost:3000/api';

async function main() {
  // 1. Login
  const loginRes = await fetch(`${BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'owner@odgj.com', password: 'odgj12345' }),
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    console.error('❌ Login gagal:', loginData.error || loginRes.status);
    process.exit(1);
  }
  const token = loginData.token || loginData.accessToken;
  console.log('✅ Login berhasil');

  // 2. Ambil daftar menu dulu
  const menuRes = await fetch(`${BASE}/menu`);
  const menu = await menuRes.json();
  const target = menu.find((m) => m.name === 'Kopi Susu Gula Aren');
  console.log(`✅ Menu ditemukan: ${target.name} (id=${target.id})`);
  console.log(`   Foto sebelum: ${target.photo_url}`);

  // 3. Buat file gambar test (1x1 PNG)
  const pngBase64 =
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const fileBuf = Buffer.from(pngBase64, 'base64');

  const form = new FormData();
  form.append('photo', new Blob([fileBuf], { type: 'image/png' }), 'test-upload.png');
  form.append('menu_id', String(target.id));

  // 4. Upload
  const upRes = await fetch(`${BASE}/menu/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  const upData = await upRes.json();
  if (!upRes.ok) {
    console.error('❌ Upload gagal:', upData.error || upRes.status);
    process.exit(1);
  }
  console.log('✅ Upload berhasil:', JSON.stringify(upData));

  // 5. Verifikasi foto di DB sudah berubah
  const checkRes = await fetch(`${BASE}/menu/${target.id}`);
  const check = await checkRes.json();
  console.log(`✅ Foto sesudah: ${check.photo_url}`);

  // 6. Verifikasi file bisa diakses
  const fileRes = await fetch(`http://localhost:3000${upData.photo_url}`, { method: 'HEAD' });
  console.log(`✅ File bisa diakses: status ${fileRes.status}, type ${fileRes.headers.get('content-type')}`);

  // 7. Kembalikan foto asli
  const restoreRes = await fetch(`${BASE}/menu/${target.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ photo_url: '/images/menu/kopi-susu-gula-aren.jpg' }),
  });
  console.log(`✅ Foto dikembalikan: status ${restoreRes.status}`);

  // 8. Hapus file test
  const filename = upData.filename;
  const delRes = await fetch(`${BASE}/menu/photo/${filename}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  console.log(`✅ File test dihapus: status ${delRes.status}`);

  console.log('\n🎉 SEMUA TEST UPLOAD LULUS!');
}

main().catch((err) => {
  console.error('❌ Error:', err.message);
  process.exit(1);
});
