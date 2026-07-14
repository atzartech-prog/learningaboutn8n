# 🚀 Aplikasi Belajar n8n - Otomatisasi untuk Semua

Aplikasi web interaktif ini dirancang khusus untuk membantu pemula memahami konsep dasar **n8n** (alat otomatisasi/workflow visual) dengan menggunakan analogi bahasa awam, studi kasus nyata di kehidupan sehari-hari, simulator alur kerja interaktif, dan kuis pemahaman mandiri.

---

## 🛠️ Fitur Utama Halaman

1. **🧠 Konsep Dasar**: Penjelasan n8n dengan analogi *"Kantor Pos Pintar"* dan penjabaran tiga pilar utama n8n (**Trigger**, **Node**, dan **JSON Data**).
2. **📋 Studi Kasus Praktek**: Langkah demi langkah merakit otomatisasi di dunia nyata lengkap dengan contoh data JSON yang mengalir:
   - **Google Sheets ke Telegram**: Notifikasi orderan baru ke grup tim sales.
   - **AI Chatbot**: Integrasi Webhook dengan OpenAI untuk asisten otomatis.
   - **Laporan Harian Otomatis**: Penjadwalan email Gmail rekap database toko setiap sore.
3. **⚡ Workspace Simulator**: Canvas editor visual sederhana untuk menyusun node pemicu, filter, dan keluaran. Anda dapat mengatur parameter, menyambungkan garis koneksi secara dinamis, dan mengeklik **"Jalankan Workflow"** untuk melihat simulasi aliran data serta keluaran log konsol.
4. **📝 Kuis Interaktif**: 5 pertanyaan skenario untuk mengukur seberapa jauh pemahaman Anda tentang n8n dengan umpan balik instan.

---

## 📁 Struktur Berkas

Proyek ini menggunakan teknologi web murni tanpa ketergantungan pustaka (library) eksternal berat:
* 📄 [index.html](file:///data/data/com.termux/files/home/belajar-n8n-app/index.html) - Struktur halaman & konten utama.
* 🎨 [style.css](file:///data/data/com.termux/files/home/belajar-n8n-app/style.css) - Styling visual premium (transisi, neon glow, support tema gelap & terang).
* ⚙️ [app.js](file:///data/data/com.termux/files/home/belajar-n8n-app/app.js) - Logika kalkulasi garis koneksi SVG, simulasi animasi node, dan kuis.

---

## 🚀 Cara Menjalankan Aplikasi

Aplikasi ini berupa berkas statis (HTML/CSS/JS). Anda dapat membukanya secara langsung menggunakan browser atau menjalankan server lokal:

### Menggunakan Python (Direkomendasikan)
Buka terminal Anda di folder proyek ini dan jalankan perintah:
```bash
python -m http.server 8080
```
Setelah itu, akses melalui browser di alamat:
**`http://localhost:8080`**

### Menggunakan Node.js (Alternatif)
Jika Anda memiliki Node.js terinstal, Anda dapat menggunakan server statis apa pun, contohnya:
```bash
npx serve .
```

---
Dibuat dengan ❤️ untuk mempermudah belajar otomatisasi tanpa ribet coding.
