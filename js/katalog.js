/* katalog.js - jQuery: AJAX, selector, efek, event, append/remove, .on() dinamis */
$(function () {
  let semua = [];
  let kategoriAktif = 'Semua';

  // ===== AJAX: ambil data produk dari JSON tanpa reload halaman =====
  function muatProduk() {
    $('#status-data').removeClass('ok gagal').text('Memuat data produk...');
    $.ajax({ url: 'data/produk.json', dataType: 'json', cache: false })
      .done(function (data) {
        semua = data;
        window.produkData = data;
        $('#status-data').addClass('ok').text('Berhasil memuat ' + data.length + ' produk dari data/produk.json.');
        setTimeout(function () { $('#status-data').slideUp(300); }, 3000);
        buatFilter(); isiPilihanForm(); tampil();
        $('#stat-produk').text(data.length);
        $('#stat-kategori').text(daftarKategori().length - 1);
      })
      .fail(function (xhr, status) {
        $('#status-data').addClass('gagal').html('Data produk gagal dimuat (' + status + '). Jalankan lewat server lokal seperti ekstensi Live Server di VS Code, lalu <a href="#" id="coba-lagi">coba lagi</a>.');
      });
  }
  $(document).on('click', '#coba-lagi', function (e) { e.preventDefault(); muatProduk(); });

  function daftarKategori() {
    const hasil = ['Semua'];
    for (let i = 0; i < semua.length; i++) {
      if (hasil.indexOf(semua[i].kategori) === -1) hasil.push(semua[i].kategori);
    }
    return hasil;
  }

  function buatFilter() {
    const $f = $('#filter-kategori').empty();
    $.each(daftarKategori(), function (_, k) {
      $f.append($('<button type="button" class="chip"></button>').text(k).toggleClass('aktif', k === kategoriAktif).attr('data-kat', k));
    });
  }

  function isiPilihanForm() {
    $('#produk option:not(:first)').remove();
    $.each(semua, function (_, p) {
      $('#produk').append($('<option></option>').val(p.id).text(p.nama + ' - ' + rupiah(p.harga)));
    });
  }

  function kartu(p) {
    return $('<article class="kartu"></article>').attr('data-id', p.id).html(
      '<img src="' + p.gambar + '" alt="Foto ' + p.nama + '" loading="lazy" title="Klik dua kali untuk melihat detail">' +
      '<div class="kartu-isi"><span class="badge">' + p.kategori + '</span><h3>' + p.nama + '</h3>' +
      '<div class="harga">' + rupiah(p.harga) + ' <small>/ ' + p.satuan + '</small></div>' +
      '<p class="desk">' + p.deskripsi + '</p><p class="desk-penuh">' + p.detail + '</p>' +
      '<div class="kartu-aksi"><button type="button" class="btn btn-garis btn-info">Selengkapnya</button>' +
      '<button type="button" class="btn btn-utama btn-pesan">Pesan</button></div></div>');
  }

  function tampil() {
    const kata = $('#cari').val().toLowerCase().trim();
    const urut = $('#urut').val();
    const hasil = [];
    for (let i = 0; i < semua.length; i++) {
      const p = semua[i];
      if (kategoriAktif !== 'Semua' && p.kategori !== kategoriAktif) continue;
      if (kata && (p.nama + ' ' + p.deskripsi).toLowerCase().indexOf(kata) === -1) continue;
      hasil.push(p);
    }
    if (urut === 'murah') hasil.sort(function (a, b) { return a.harga - b.harga; });
    else if (urut === 'mahal') hasil.sort(function (a, b) { return b.harga - a.harga; });
    else if (urut === 'nama') hasil.sort(function (a, b) { return a.nama.localeCompare(b.nama); });

    const $grid = $('#grid-produk').empty();
    $('#jumlah-hasil').text(hasil.length + ' produk ditemukan');
    if (hasil.length === 0) {
      $grid.append('<p class="kosong">Produk tidak ditemukan. Coba kata kunci lain atau pilih kategori Semua.</p>');
      return;
    }
    $.each(hasil, function (_, p) { $grid.append(kartu(p)); });
    $grid.children().hide().fadeIn(300);
  }

  function cari(id) {
    for (let i = 0; i < semua.length; i++) { if (semua[i].id === Number(id)) return semua[i]; }
    return null;
  }

  function pilihProduk(id) {
    $('#produk').val(id)[0].dispatchEvent(new Event('change', { bubbles: true }));
    $('html, body').animate({ scrollTop: $('#pesan').offset().top - 60 }, 500, function () { $('#jumlah').trigger('focus'); });
  }

  function bukaDetail(id) {
    const p = cari(id);
    if (!p) return;
    $('#modal-isi').html(
      '<img src="' + p.gambar + '" alt="Foto ' + p.nama + '"><div class="modal-isi-teks">' +
      '<span class="badge">' + p.kategori + '</span><h3 id="modal-judul">' + p.nama + '</h3>' +
      '<div class="harga">' + rupiah(p.harga) + ' <small>/ ' + p.satuan + '</small></div>' +
      '<p>' + p.detail + '</p><p><strong>Penjual:</strong> ' + p.penjual + '</p><p><strong>Stok:</strong> ' + p.stok + '</p>' +
      '<button type="button" class="btn btn-utama btn-pesan-modal" data-id="' + p.id + '">Pesan produk ini</button></div>');
    $('#modal').fadeIn(200);
    $('#modal-tutup').trigger('focus');
  }
  function tutupDetail() { $('#modal').fadeOut(150); }

  // ===== Event jQuery (delegasi .on untuk elemen dinamis) =====
  $('#grid-produk')
    .on('click', '.btn-pesan', function () { pilihProduk($(this).closest('.kartu').data('id')); })
    .on('click', '.btn-info', function () {
      const $k = $(this).closest('.kartu');
      $k.find('.desk-penuh').slideToggle(200);
      $(this).text($(this).text() === 'Selengkapnya' ? 'Ringkas' : 'Selengkapnya');
    })
    .on('dblclick', 'img', function () { bukaDetail($(this).closest('.kartu').data('id')); })
    .on('mouseenter', '.kartu', function () { $(this).addClass('sorot'); })
    .on('mouseleave', '.kartu', function () { $(this).removeClass('sorot'); });

  $('#filter-kategori').on('click', '.chip', function () {
    kategoriAktif = $(this).attr('data-kat');
    $('.chip').removeClass('aktif'); $(this).addClass('aktif');
    tampil();
  });
  $('#cari').on('keyup', tampil);
  $('#urut').on('change', tampil);

  $('#modal').on('click', '.btn-pesan-modal', function () { tutupDetail(); pilihProduk($(this).data('id')); });
  $('#modal-tutup').on('click', tutupDetail);
  $('#modal').on('click', function (e) { if (e.target === this) tutupDetail(); });
  $(document).on('keydown', function (e) { if (e.key === 'Escape') tutupDetail(); });

  $('#btn-menu').on('click', function () {
    const buka = $('nav').toggleClass('buka').hasClass('buka');
    $(this).attr('aria-expanded', buka);
  });
  $('#nav-list a').on('click', function () { $('nav').removeClass('buka'); });

  muatProduk();
});
