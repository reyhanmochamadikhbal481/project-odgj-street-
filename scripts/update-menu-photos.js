// ============================================================
// Update foto menu kembali ke path lokal
// ============================================================

require('dotenv').config();
const { Client } = require('pg');

const dbConfig = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT) || 5432,
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'odgj_street_coffee',
};

async function main() {
  const db = new Client(dbConfig);
  await db.connect();

  console.log('[update] Mengupdate foto menu ke path lokal...');

  // Update semua menu dengan path lokal
  const updates = [
    { name: 'Kopi Susu Gula Aren', url: '/images/menu/kopi-susu-gula-aren.jpg' },
    { name: 'Kopi Susu Vanila', url: '/images/menu/kopi-susu-vanila.jpg' },
    { name: 'Kopi Susu Karamel', url: '/images/menu/kopi-susu-karamel.jpg' },
    { name: 'Cappuccino Dingin', url: '/images/menu/cappuccino-dingin.jpg' },
    { name: 'Es Kopi Item', url: '/images/menu/es-kopi-hitam.jpg' },
    { name: 'Americano', url: '/images/menu/americano.jpg' },
    { name: 'Kopi Tubruk Panas', url: '/images/menu/kopi-tubruk-panas.jpg' },
    { name: 'Long Black', url: '/images/menu/long-black.jpg' },
    { name: 'Cokelat Dingin', url: '/images/menu/cokelat-dingin.jpg' },
    { name: 'Matcha Latte', url: '/images/menu/matcha-latte.jpg' },
    { name: 'Teh Tarik', url: '/images/menu/teh-tarik.jpg' },
    { name: 'Pisang Goreng Krispi', url: '/images/menu/pisang-goreng-krispi.jpg' },
    { name: 'Roti Bakar Coklat Keju', url: '/images/menu/roti-bakar-coklat-keju.jpg' },
    { name: 'Tahu Crispy', url: '/images/menu/tahu-crispy.jpg' },
  ];

  for (const { name, url } of updates) {
    const result = await db.query(
      'UPDATE menu_items SET photo_url = $1 WHERE name = $2 RETURNING id, name',
      [url, name]
    );
    if (result.rowCount > 0) {
      console.log(`✅ ${result.rows[0].name} → ${url}`);
    } else {
      console.log(`❌ Menu "${name}" tidak ditemukan`);
    }
  }

  console.log('\n[update] Selesai! Semua foto menu menggunakan gambar lokal.');
  await db.end();
}

main().catch((err) => {
  console.error('[update] Gagal:', err.message);
  process.exit(1);
});
