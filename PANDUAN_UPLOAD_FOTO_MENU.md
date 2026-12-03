# 📸 Panduan Upload Foto Menu

## ✨ Fitur Baru: Upload Gambar Lokal

Sekarang Anda bisa mengganti foto menu dengan 2 cara:

### 🎯 Cara 1: Upload File Gambar (Recommended)

1. **Buka Admin Panel**
   - Akses: http://localhost:3000/admin.html
   - Login dengan akun Owner/Manager

2. **Edit Menu**
   - Klik tab "Menu" di sidebar
   - Klik tombol "Edit" pada menu yang ingin diganti fotonya

3. **Upload Gambar**
   - Klik tombol "Choose File" untuk pilih gambar dari komputer
   - Klik tombol **"📤 Upload"**
   - Preview gambar akan muncul otomatis
   - Klik **"Simpan"** untuk menyimpan perubahan

4. **Selesai!** ✅
   - Gambar tersimpan di folder `public/images/menu/`
   - Langsung terlihat di katalog menu

---

### 🔗 Cara 2: Paste URL Gambar

1. **Buka Admin Panel** → Edit Menu
2. **Paste URL gambar** di field "URL Foto"
   - Contoh: `https://images.unsplash.com/photo-xxx.jpg`
   - Atau: `https://i.pinimg.com/originals/xx/yy/zz.jpg`
3. Preview akan muncul otomatis
4. Klik **"Simpan"**

⚠️ **Catatan**: Link eksternal bisa error jika sumber gambar down atau memblokir embed.

---

## 📋 Spesifikasi File

- **Format**: JPG, PNG, WEBP, GIF
- **Ukuran Max**: 5MB
- **Resolusi Recommended**: 800x600px atau 1200x900px
- **Aspect Ratio**: 4:3 atau 16:9 (landscape lebih bagus)

---

## 🗂️ Lokasi File

Gambar yang diupload disimpan di:
```
C:\Users\RAYHAN M IKHBAL\odgj-street-coffee\public\images\menu\
```

Gambar bisa diakses via browser:
```
http://localhost:3000/images/menu/nama-file.jpg
```

---

## 🚀 API Endpoint (Untuk Developer)

### Upload Foto
```
POST /api/menu/upload
Authorization: Bearer {token}
Content-Type: multipart/form-data

Body:
- photo: File (required)
- menu_id: Number (optional, auto-update ke menu)

Response:
{
  "message": "Upload berhasil",
  "photo_url": "/images/menu/kopi-susu-1731467234567.jpg",
  "filename": "kopi-susu-1731467234567.jpg"
}
```

### Hapus Foto
```
DELETE /api/menu/photo/:filename
Authorization: Bearer {token}

Response:
{
  "message": "Gambar dihapus"
}
```

---

## 💡 Tips

1. **Kompress gambar** sebelum upload untuk loading lebih cepat
   - Tools: TinyPNG, Squoosh.app, ImageOptim

2. **Gunakan nama file deskriptif**
   - ✅ `kopi-susu-gula-aren.jpg`
   - ❌ `IMG_1234.jpg`

3. **Backup gambar lama** sebelum ganti
   - Copy dari folder `public/images/menu/` ke tempat aman

4. **Konsisten dengan style foto**
   - Pakai background sama untuk semua menu
   - Lighting & angle konsisten

---

## 🔧 Troubleshooting

### Gambar tidak muncul setelah upload
- Clear cache browser (Ctrl + F5)
- Cek apakah file ada di `public/images/menu/`
- Cek console browser untuk error

### Upload gagal
- Pastikan file tidak lebih dari 5MB
- Pastikan format file: JPG, PNG, WEBP, atau GIF
- Cek permission folder `public/images/menu/`

### Preview tidak muncul
- Cek URL gambar apakah valid
- Untuk link eksternal, cek apakah bisa diakses di browser
- Cek console browser untuk error CORS

---

## 📞 Support

Jika ada masalah, hubungi developer atau cek log di:
- `server.log` untuk error server
- Console browser (F12) untuk error frontend

---

**Dibuat**: 13 November 2026  
**Versi**: 2.0.0
