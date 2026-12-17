# Pasar Nusantara - Website Katalog Produk UMKM

## Identitas
- **Nama:** [Refina]
- **NIM:** [241091700127]
- **Nomor absensi:** 21
- **Tema proyek:** Website Katalog Produk UMKM

## Deskripsi dan tujuan
Pasar Nusantara adalah katalog online sederhana untuk produk UMKM lokal. Pengunjung dapat melihat produk, kategori, harga, deskripsi, dan foto, lalu memesan lewat formulir yang tersedia. Tujuannya membantu pelaku UMKM menampilkan produk dan menerima pesanan tanpa perlu membuat toko online yang rumit.

## Fitur utama
- Halaman utama dengan HTML semantik (`header`, `nav`, `main`, `section`, `article`, `aside`, `footer`) dan navigasi responsif.
- Katalog produk dimuat dengan **AJAX jQuery** dari `data/produk.json`, lengkap dengan pesan berhasil dan pesan gagal.
- Pencarian produk, filter kategori, dan pengurutan harga atau nama.
- Detail produk: tombol "Selengkapnya" (slide) dan jendela detail (klik dua kali pada foto).
- Formulir pemesanan dengan validasi: kolom wajib bertanda `*`, format email, nomor telepon Indonesia, jumlah, stok, tanggal, dan alamat (wajib jika dikirim).
- Perkiraan total harga langsung saat produk atau jumlah berubah.
- Daftar pesanan dalam tabel, hapus satu pesanan atau semua, tombol WhatsApp, data tersimpan di `localStorage`.
- Tampilan nyaman di komputer dan smartphone.

## Teknologi
HTML5, CSS3, JavaScript (DOM, event handling, array, perulangan dengan `break` dan `continue`), jQuery 3.7.1 (CDN), AJAX (`$.ajax`), localStorage.

## Struktur folder
```
katalog-umkm/
├── index.html
├── README.md
├── css/style.css
├── js/main.js        (form, validasi, daftar pesanan - JavaScript murni)
├── js/katalog.js     (AJAX, filter, efek, event - jQuery)
├── data/produk.json
└── images/*.jpf
```

## Cara menjalankan
Karena AJAX membaca file JSON, website harus dibuka lewat server lokal (bukan klik dua kali `index.html`):
1. Buka folder `katalog-umkm` di VS Code.
2. Pasang ekstensi **Live Server**.
3. Klik kanan `index.html`, pilih **Open with Live Server**.

Alternatif: jalankan `python -m http.server 8000` di folder proyek, lalu buka `http://localhost:8000`.

## Tautan website
https://github.com/reviphina13/uas-katalog-umkm


## Screenshot
![Beranda](screenshots/Beranda.png)
![Katalog](screenshots/Katalog.png)
![Formulir](screenshots/Formulir.png)


## Video tutorial
[https://www.youtube.com/watch?v=qlgzFJlVja8]
