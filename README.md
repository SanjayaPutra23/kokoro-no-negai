# Kokoro no Negai (心の願い) 🤍

Kartu ucapan interaktif statis bernuansa *Japanese Soft Aesthetic / Romantic Dusk* yang dibuat khusus untuk **Mayyy** dari **Um Jayyy**.

Dibangun murni menggunakan **HTML5, CSS3, dan Vanilla JavaScript** tanpa framework atau proses *build*, sehingga ringan, nyaman dibuka di browser HP maupun *in-app browser* Telegram, dan siap langsung dipublikasikan ke **GitHub Pages** atau **Netlify**.

---

## Struktur File

```text
.
├── index.html   # Struktur halaman 4 tahap, meta Open Graph & inline SVG favicon
├── style.css    # Desain mobile-first (100dvh + safe-area), animasi amplop & kartu washi
├── script.js    # Objek CONFIG teks, logika 4 tahap interaksi & animasi canvas sakura
└── README.md    # Panduan kustomisasi dan publikasi (GitHub Pages & Netlify)
```

Semua pemanggilan file menggunakan *relative path* (`./style.css` dan `./script.js`) sehingga aman dijalankan di *root domain* maupun *subpath* seperti `https://username.github.io/kokoro-no-negai/`.

---

## Cara Mengubah Kata-Kata

Buka file `script.js` dan ubah isi objek `const CONFIG = { ... }` di bagian paling atas:

- `recipientName` & `senderName`: Nama penerima dan pengirim.
- `japaneseQuote` & `quoteTranslation`: Kalimat bahasa Jepang beserta terjemahannya.
- `letterParagraphs`: Daftar paragraf surat personal pada Tahap 3.
- `closingNote`, `acceptButtonText`, `acceptedButtonText`: Pesan penutup dan teks tombol interaktif pada Tahap 4.

> **Catatan:** Jika ingin mengubah teks *link preview* saat dikirim ke Telegram/WhatsApp, sesuaikan juga atribut `content` pada `<meta property="og:title">` dan `<meta property="og:description">` di bagian `<head>` dalam `index.html`.

---

## Cara Deploy ke GitHub Pages

1. Buat *repository* baru di GitHub (misalnya `kokoro-no-negai`), pilih **Public**.
2. Unggah keempat file (`index.html`, `style.css`, `script.js`, `README.md`) ke dalam *repository* tersebut:
   - **Lewat browser:** Klik **Add file → Upload files**, tarik keempat file, lalu klik **Commit changes**.
   - **Lewat Git CLI:**
     ```bash
     git init
     git add .
     git commit -m "Initial commit: Kokoro no Negai"
     git branch -M main
     git remote add origin https://github.com/USERNAME/kokoro-no-negai.git
     git push -u origin main
     ```
3. Buka menu **Settings → Pages** di halaman *repository* GitHub Anda.
4. Pada bagian **Build and deployment → Source**, pilih **Deploy from a branch**.
5. Pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
6. Tunggu sekitar 1–2 menit, website akan aktif di:
   `https://USERNAME.github.io/kokoro-no-negai/`

---

## Cara Deploy ke Netlify

### Opsi A — Cara Tercepat (Tanpa Git / Drag & Drop)
1. Masuk ke [app.netlify.com](https://app.netlify.com/).
2. Buka menu **Sites** (atau langsung ke [app.netlify.com/drop](https://app.netlify.com/drop)).
3. Tarik dan lepas (*drag & drop*) folder project yang berisi `index.html`, `style.css`, dan `script.js` ke area unggah.
4. Website langsung aktif dalam hitungan detik. Anda bisa mengganti nama subdomain melalui **Site configuration → Change site name** (misalnya menjadi `kokoro-no-negai.netlify.app`).

### Opsi B — Terhubung ke GitHub (Otomatis Update)
1. Masuk ke [app.netlify.com](https://app.netlify.com/) lalu klik **Add new site → Import an existing project**.
2. Pilih **GitHub** dan pilih *repository* `kokoro-no-negai`.
3. Kosongkan **Build command** dan biarkan **Publish directory** kosong (atau isi `.`), lalu klik **Deploy site**.
