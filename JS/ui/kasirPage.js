import { getData, getSession } from "../store.js";
import {
  buatTransaksi,
  listTransaksi,
  statsKasir,
  tanggalTransaksi,
} from "../logic/transaksi.js";
import {
  buatPagination,
  normal,
  perbaruiTabel,
  uang,
} from "./shared.js";
import { barisRiwayat } from "./rows.js";
import { tampilkanBerhasil } from "./popup.js";

const PER_HALAMAN_KATALOG = 6;

export function initKasir(root, { signal }) {
  const session = getSession();
  if (!session) return;

  const data = getData();

  const el = {
    sparepart: root.querySelector("#daftar-sparepart"),
    jasa: root.querySelector("#daftar-jasa"),
    kosongSparepart: root.querySelector("#kosong-sparepart"),
    kosongJasa: root.querySelector("#kosong-jasa"),
    isiKeranjang: root.querySelector("#isi-keranjang"),
    jumlahKeranjang: root.querySelector("#jumlah-keranjang"),
    totalTransaksi: root.querySelector("#total-transaksi"),
    form: root.querySelector("#form-transaksi"),
    metodeBayar: root.querySelector("#metode-bayar"),
    jumlahBayar: root.querySelector("#jumlah-bayar"),
    kembalian: root.querySelector("#kembalian-transaksi"),
    pesan: root.querySelector("#pesan-transaksi"),
    tombolBayar: root.querySelector("#tombol-bayar"),
    bayarTunai: root.querySelectorAll("[data-bayar-tunai]"),
    riwayat: root.querySelector("#daftar-transaksi-terakhir"),
    kartuJumlah: root.querySelector("#jumlah-transaksi-saya"),
    kartuPendapatan: root.querySelector("#pendapatan-saya"),
    filterBulan: root.querySelector("#filter-bulan-kasir"),
  };

  const keranjang = new Map();
  const kataTerakhir = { sparepart: "", jasa: "" };
  const halamanKatalog = { sparepart: 1, jasa: 1 };

  const sapaan = root.querySelector(".dashboard-header h1");
  if (sapaan) sapaan.textContent = `Selamat datang, ${session.nama}`;

  const totalKeranjang = () =>
    [...keranjang.values()].reduce(
      (jumlah, item) => jumlah + item.jml * item.harga,
      0,
    );

  const jumlahItem = () =>
    [...keranjang.values()].reduce((jumlah, item) => jumlah + item.jml, 0);

  function kartuSparepart(barang) {
    const stok = Number(barang.stok);
    const min = Number(barang.min);
    const habis = stok === 0;
    const menipis = !habis && stok < min;
    const status = habis
      ? "Stok habis"
      : menipis
        ? `Stok menipis, sisa ${stok}`
        : `Stok ${stok}`;

    return `<article class="item-katalog" data-cari="${normal(`${barang.nama} ${barang.kategori} ${barang.kode}`)}">
      <div>
        <span class="item-label">${barang.kategori}</span>
        <h3>${barang.nama}</h3>
        <p class="item-stok${habis ? " status-habis" : menipis ? " status-menipis" : ""}">${status}</p>
      </div>
      <div class="item-katalog-kaki">
        <strong class="item-harga">${uang(barang.harga)}</strong>
        <button type="button" class="tombol tombol-utama tombol-tambah" data-tambah-kode="${barang.kode}" data-tambah-jenis="Barang"${habis ? " disabled" : ""}>${habis ? "Habis" : "Tambah"}</button>
      </div>
    </article>`;
  }

  function kartuJasa(jasa) {
    return `<article class="item-katalog" data-cari="${normal(`${jasa.nama} ${jasa.deskripsi}`)}">
      <div>
        <span class="item-label">Jasa</span>
        <h3>${jasa.nama}</h3>
        <p class="item-deskripsi">${jasa.deskripsi}</p>
      </div>
      <div class="item-katalog-kaki">
        <strong class="item-harga">${uang(jasa.harga)}</strong>
        <button type="button" class="tombol tombol-utama tombol-tambah" data-tambah-kode="${jasa.kode}" data-tambah-jenis="Jasa">Tambah</button>
      </div>
    </article>`;
  }

  function saringKatalog(jenis, kata = null, resetHalaman = false) {
    const form = root.querySelector(`[data-cari-katalog="${jenis}"]`);
    const daftar = el[jenis];
    const kosong =
      jenis === "sparepart" ? el.kosongSparepart : el.kosongJasa;
    if (!form || !daftar || !kosong) return;

    const kataCari = normal(
      kata === null ? form.querySelector(".pos-cari-input").value : kata,
    );
    kataTerakhir[jenis] = kataCari;
    if (resetHalaman) halamanKatalog[jenis] = 1;

    const kartu = [...daftar.querySelectorAll(".item-katalog")];
    const cocok = kartu.filter((item) => item.dataset.cari.includes(kataCari));
    const totalHalaman = Math.max(
      1,
      Math.ceil(cocok.length / PER_HALAMAN_KATALOG),
    );
    halamanKatalog[jenis] = Math.min(
      Math.max(1, halamanKatalog[jenis]),
      totalHalaman,
    );

    kartu.forEach((item) => (item.hidden = true));
    cocok.forEach((item, i) => {
      item.hidden =
        Math.floor(i / PER_HALAMAN_KATALOG) + 1 !== halamanKatalog[jenis];
    });

    kosong.hidden = cocok.length > 0;

    buatPagination(
      `katalog-${jenis}`,
      cocok.length,
      halamanKatalog[jenis],
      (halaman) => {
        halamanKatalog[jenis] = halaman;
        saringKatalog(jenis);
      },
      PER_HALAMAN_KATALOG,
    );
  }

  function renderKatalog() {
    if (el.sparepart) {
      el.sparepart.innerHTML = data.barang.map(kartuSparepart).join("");
    }
    if (el.jasa) {
      el.jasa.innerHTML = data.jasa.map(kartuJasa).join("");
    }

    saringKatalog("sparepart", kataTerakhir.sparepart);
    saringKatalog("jasa", kataTerakhir.jasa);
  }

  function perbaruiTombolKatalog() {
    root
      .querySelectorAll('[data-tambah-jenis="Barang"]')
      .forEach((tombol) => {
        const barang = data.barang.find(
          (b) => b.kode === tombol.dataset.tambahKode,
        );
        if (!barang) return;

        const stok = Number(barang.stok);
        const dipilih = keranjang.get(barang.kode)?.jml || 0;
        const batas = stok === 0 || dipilih >= stok;
        tombol.disabled = batas;
        tombol.textContent = stok === 0 ? "Habis" : batas ? "Maks." : "Tambah";
      });
  }

  function perbaruiKembalian() {
    const total = totalKeranjang();
    const dibayar = Number(el.jumlahBayar?.value) || 0;
    if (el.kembalian) {
      el.kembalian.textContent = uang(Math.max(0, dibayar - total));
    }
  }

  function perbaruiPembayaran() {
    const tunai = el.metodeBayar?.value === "Tunai";
    el.bayarTunai.forEach((node) => (node.hidden = !tunai));
    if (el.jumlahBayar) {
      el.jumlahBayar.required = tunai;
      if (!tunai) el.jumlahBayar.value = "";
    }
    perbaruiKembalian();
  }

  function renderKeranjang() {
    const daftar = [...keranjang.values()];

    if (el.isiKeranjang) {
      el.isiKeranjang.innerHTML = daftar.length
        ? daftar
            .map(
              (item) => `<div class="keranjang-item">
                <div class="keranjang-info">
                  <strong>${item.nama}</strong>
                  <span>${item.jenis} &middot; ${uang(item.harga)}</span>
                </div>
                <button type="button" class="keranjang-hapus" data-hapus-item="${item.kode}" aria-label="Hapus ${item.nama}">&times;</button>
                <div class="keranjang-kontrol">
                  <button type="button" data-aksi="kurang" data-kode="${item.kode}" aria-label="Kurangi ${item.nama}">&minus;</button>
                  <span aria-label="Jumlah ${item.nama}">${item.jml}</span>
                  <button type="button" data-aksi="tambah" data-kode="${item.kode}" aria-label="Tambah ${item.nama}">+</button>
                </div>
                <strong class="keranjang-subtotal">${uang(item.jml * item.harga)}</strong>
              </div>`,
            )
            .join("")
        : `<p class="keranjang-kosong">Keranjang masih kosong. Pilih sparepart atau jasa di sebelah kiri.</p>`;
    }

    if (el.jumlahKeranjang) {
      el.jumlahKeranjang.textContent = `${jumlahItem()} item`;
    }
    if (el.totalTransaksi) {
      el.totalTransaksi.textContent = uang(totalKeranjang());
    }
    if (el.tombolBayar) {
      el.tombolBayar.disabled = daftar.length === 0;
    }

    if (el.pesan && daftar.length) el.pesan.hidden = true;
    perbaruiTombolKatalog();
    perbaruiKembalian();
  }

  function renderKartuKasir() {
    const stats = statsKasir(session.username);
    if (el.kartuJumlah) el.kartuJumlah.textContent = stats.jumlahTransaksi;
    if (el.kartuPendapatan) el.kartuPendapatan.textContent = uang(stats.pendapatan);
  }

  function renderRiwayat(resetHalaman = false) {
    const hasil = listTransaksi();
    if (!hasil.ok || !el.riwayat) return;

    const nilaiBulan = el.filterBulan?.value ?? "all";
    const sekarang = new Date();
    const daftar =
      nilaiBulan === "all"
        ? hasil.data
        : hasil.data.filter((trx) => {
            const tanggal = tanggalTransaksi(trx.waktu);
            return (
              tanggal &&
              tanggal.getFullYear() === sekarang.getFullYear() &&
              tanggal.getMonth() === Number(nilaiBulan)
            );
          });

    el.riwayat.innerHTML = daftar
      .map((trx) => barisRiwayat(trx.nomor, trx, false))
      .join("");

    const tabel = el.riwayat.closest("table");
    if (tabel) perbaruiTabel(tabel, { reset: resetHalaman });
  }

  function tambahItem(kode, jenis) {
    const sumber =
      jenis === "Barang"
        ? data.barang.find((b) => b.kode === kode)
        : data.jasa.find((j) => j.kode === kode);
    if (!sumber) return;

    const stok = jenis === "Barang" ? Number(sumber.stok) : Infinity;
    const item = keranjang.get(kode);

    if (item) {
      if (item.jml >= stok) return;
      item.jml += 1;
    } else {
      if (stok === 0) return;
      keranjang.set(kode, {
        kode,
        nama: sumber.nama,
        jenis,
        harga: Number(sumber.harga),
        jml: 1,
      });
    }

    renderKeranjang();
  }

  function ubahJumlah(kode, selisih) {
    const item = keranjang.get(kode);
    if (!item) return;

    if (selisih > 0 && item.jenis === "Barang") {
      const barang = data.barang.find((b) => b.kode === kode);
      if (!barang || item.jml >= Number(barang.stok)) return;
    }

    item.jml += selisih;
    if (item.jml <= 0) keranjang.delete(kode);
    renderKeranjang();
  }

  function tampilkanPesan(pesan) {
    if (!el.pesan) return;
    el.pesan.textContent = pesan;
    el.pesan.hidden = false;
  }

  function refresh() {
    renderKartuKasir();
    renderKatalog();
    renderRiwayat();
    renderKeranjang();
    perbaruiPembayaran();
  }

  root.addEventListener(
    "click",
    (e) => {
      const tambah = e.target.closest("[data-tambah-kode]");
      if (tambah) {
        tambahItem(tambah.dataset.tambahKode, tambah.dataset.tambahJenis);
        return;
      }

      const hapus = e.target.closest("[data-hapus-item]");
      if (hapus) {
        keranjang.delete(hapus.dataset.hapusItem);
        renderKeranjang();
        return;
      }

      const aksi = e.target.closest("[data-aksi]");
      if (aksi) {
        ubahJumlah(
          aksi.dataset.kode,
          aksi.dataset.aksi === "tambah" ? 1 : -1,
        );
      }
    },
    { signal },
  );

  root.querySelectorAll("[data-cari-katalog]").forEach((form) => {
    form.addEventListener(
      "submit",
      (e) => {
        e.preventDefault();
        saringKatalog(form.dataset.cariKatalog, null, true);
      },
      { signal },
    );
  });

  el.filterBulan?.addEventListener(
    "change",
    () => renderRiwayat(true),
    { signal },
  );

  el.metodeBayar?.addEventListener("change", perbaruiPembayaran, { signal });
  el.jumlahBayar?.addEventListener(
    "input",
    () => {
      if (el.pesan) el.pesan.hidden = true;
      perbaruiKembalian();
    },
    { signal },
  );

  el.form?.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();
      const daftar = [...keranjang.values()];

      if (!daftar.length) {
        tampilkanPesan("Keranjang masih kosong. Pilih item terlebih dahulu.");
        return;
      }

      const total = totalKeranjang();
      const metode = el.metodeBayar?.value || "Tunai";

      if (metode === "Tunai") {
        const dibayar = Number(el.jumlahBayar?.value);
        if (!Number.isFinite(dibayar) || dibayar < total) {
          tampilkanPesan("Uang diterima belum cukup untuk total transaksi.");
          el.jumlahBayar?.focus();
          return;
        }
      }

      const hasil = buatTransaksi({
        items: daftar.map(({ kode, nama, jenis, jml, harga }) => ({
          kode,
          nama,
          jenis,
          jml,
          harga,
        })),
        bayar: el.jumlahBayar?.value,
        metode,
      });

      if (!hasil.ok) {
        tampilkanPesan(hasil.error);
        return;
      }

      keranjang.clear();
      el.form.reset();
      if (el.pesan) el.pesan.hidden = true;
      renderKeranjang();
      perbaruiPembayaran();
      tampilkanBerhasil(`Transaksi ${hasil.data.nomor} berhasil disimpan.`);
    },
    { signal },
  );

  refresh();
  return refresh;
}
