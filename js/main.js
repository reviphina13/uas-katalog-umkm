/* main.js - JavaScript murni: form, validasi, array, DOM, event handling, localStorage */
(function () {
  'use strict';
  const KEY = 'umkm_pesanan_v1';
  const NOMOR_WA = '6281200000000';
  let pesanan = [];
  try { pesanan = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { pesanan = []; }

  const el = (id) => document.getElementById(id);
  const rupiah = (n) => 'Rp ' + Number(n).toLocaleString('id-ID');
  window.rupiah = rupiah;

  function simpan() { localStorage.setItem(KEY, JSON.stringify(pesanan)); }

  function cariProduk(id) {
    const data = window.produkData || [];
    let hasil = null;
    for (let i = 0; i < data.length; i++) {
      if (data[i].id === Number(id)) { hasil = data[i]; break; }
    }
    return hasil;
  }

  function toast(pesan, salah) {
    const t = el('toast');
    t.textContent = pesan;
    t.className = 'toast tampil' + (salah ? ' salah' : '');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.className = 'toast'; }, 3200);
  }
  window.tampilToast = toast;

  function hariIni() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  function setError(field, pesan) {
    el('err-' + field).textContent = pesan || '';
    el(field).classList.toggle('invalid', Boolean(pesan));
  }

  function validasi() {
    const v = {
      nama: el('nama').value.trim(), email: el('email').value.trim(),
      telepon: el('telepon').value.replace(/[\s-]/g, ''), tanggal: el('tanggal').value,
      produk: el('produk').value, jumlah: Number(el('jumlah').value),
      metode: el('metode').value, alamat: el('alamat').value.trim(), catatan: el('catatan').value.trim()
    };
    const e = {};
    if (!v.nama) e.nama = 'Nama lengkap wajib diisi.';
    else if (v.nama.length < 3) e.nama = 'Nama minimal 3 huruf.';
    else if (!/^[A-Za-z\s.'-]+$/.test(v.nama)) e.nama = 'Nama hanya boleh berisi huruf, spasi, dan tanda titik.';

    if (!v.email) e.email = 'Email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.email)) e.email = 'Format email belum benar. Contoh: nama@email.com';

    if (!v.telepon) e.telepon = 'Nomor WhatsApp wajib diisi.';
    else if (!/^(\+62|62|0)8[1-9][0-9]{7,10}$/.test(v.telepon)) e.telepon = 'Nomor harus diawali 08, +62, atau 62, panjang 10-13 digit. Contoh: 081234567890';

    if (!v.produk) e.produk = 'Pilih satu produk.';
    if (!el('jumlah').value || !Number.isInteger(v.jumlah) || v.jumlah < 1) e.jumlah = 'Jumlah minimal 1 dan harus bilangan bulat.';
    else if (v.jumlah > 100) e.jumlah = 'Jumlah maksimal 100. Untuk lebih banyak, hubungi kami.';
    else if (v.produk && cariProduk(v.produk) && v.jumlah > cariProduk(v.produk).stok) e.jumlah = 'Stok hanya tersisa ' + cariProduk(v.produk).stok + '.';

    if (!v.tanggal) e.tanggal = 'Tanggal ambil atau kirim wajib diisi.';
    else if (v.tanggal < hariIni()) e.tanggal = 'Tanggal tidak boleh sebelum hari ini.';

    if (v.metode === 'kirim' && v.alamat.length < 10) e.alamat = 'Alamat pengiriman wajib diisi lengkap (minimal 10 karakter).';

    let valid = true;
    ['nama', 'email', 'telepon', 'produk', 'jumlah', 'tanggal', 'alamat'].forEach((f) => {
      setError(f, e[f]);
      if (e[f]) valid = false;
    });
    return { valid, v };
  }

  function updateRingkasan() {
    const p = cariProduk(el('produk').value);
    const j = Number(el('jumlah').value) || 0;
    el('ringkasan').textContent = p && j > 0
      ? 'Perkiraan total: ' + rupiah(p.harga * j) + ' (' + j + ' x ' + rupiah(p.harga) + ', belum termasuk ongkir)'
      : 'Pilih produk untuk melihat perkiraan total.';
  }

  function render() {
    const tbody = el('isi-pesanan');
    tbody.innerHTML = '';
    let total = 0;
    if (pesanan.length === 0) {
      const tr = document.createElement('tr');
      tr.innerHTML = '<td colspan="6" class="kosong-tabel">Belum ada pesanan. Pilih produk di katalog lalu isi formulir.</td>';
      tbody.appendChild(tr);
    }
    for (let i = 0; i < pesanan.length; i++) {
      const o = pesanan[i];
      if (!o || typeof o.total !== 'number') continue; // lewati data rusak
      total += o.total;
      const tr = document.createElement('tr');
      const pesanWA = 'Halo, saya ' + o.nama + '. Saya pesan ' + o.jumlah + ' ' + o.namaProduk + ' (total ' + rupiah(o.total) + ') untuk tanggal ' + o.tanggal + '.';
      tr.innerHTML = '<td></td><td></td><td></td><td></td><td></td><td><a class="link-wa" target="_blank" rel="noopener">WhatsApp</a><button type="button" class="btn-kecil" data-id="' + o.id + '">Hapus</button></td>';
      const sel = tr.children;
      sel[0].textContent = o.nama;
      sel[1].textContent = o.namaProduk;
      sel[2].textContent = o.jumlah;
      sel[3].textContent = o.tanggal;
      sel[4].textContent = rupiah(o.total);
      sel[5].querySelector('a').href = 'https://wa.me/' + NOMOR_WA + '?text=' + encodeURIComponent(pesanWA);
      tbody.appendChild(tr);
    }
    el('total-semua').textContent = rupiah(total);
  }

  // Submit formulir
  el('form-pesan').addEventListener('submit', function (ev) {
    ev.preventDefault();
    const hasil = validasi();
    if (!hasil.valid) {
      toast('Formulir belum benar. Periksa kolom yang bertanda merah.', true);
      const pertama = document.querySelector('#form-pesan .invalid');
      if (pertama) pertama.focus();
      return;
    }
    const v = hasil.v;
    const p = cariProduk(v.produk);
    pesanan.push({
      id: Date.now(), nama: v.nama, email: v.email, telepon: v.telepon, tanggal: v.tanggal,
      produkId: p.id, namaProduk: p.nama, jumlah: v.jumlah, total: p.harga * v.jumlah,
      metode: v.metode, alamat: v.alamat, catatan: v.catatan
    });
    simpan(); render();
    this.reset(); el('grup-alamat').hidden = true; el('hitung-catatan').textContent = '0';
    ['nama', 'email', 'telepon', 'produk', 'jumlah', 'tanggal', 'alamat'].forEach((f) => setError(f, ''));
    updateRingkasan();
    toast('Pesanan ' + p.nama + ' berhasil dikirim. Cek daftar pesanan di bawah.');
  });

  // Hapus satu pesanan (event delegation)
  el('isi-pesanan').addEventListener('click', function (ev) {
    const btn = ev.target.closest('.btn-kecil');
    if (!btn) return;
    if (!confirm('Hapus pesanan ini?')) return;
    pesanan = pesanan.filter((o) => String(o.id) !== btn.dataset.id);
    simpan(); render(); toast('Pesanan dihapus.');
  });

  el('btn-hapus-semua').addEventListener('click', function () {
    if (pesanan.length === 0) { toast('Belum ada pesanan untuk dihapus.', true); return; }
    if (confirm('Hapus semua pesanan?')) { pesanan = []; simpan(); render(); toast('Semua pesanan dihapus.'); }
  });

  el('metode').addEventListener('change', function () { el('grup-alamat').hidden = this.value !== 'kirim'; });
  el('produk').addEventListener('change', updateRingkasan);
  el('jumlah').addEventListener('input', updateRingkasan);
  el('catatan').addEventListener('input', function () { el('hitung-catatan').textContent = this.value.length; });
  ['nama', 'email', 'telepon', 'tanggal', 'alamat'].forEach((f) => el(f).addEventListener('input', () => setError(f, '')));

  el('tanggal').min = hariIni();
  el('tahun').textContent = new Date().getFullYear();
  render();
})();
