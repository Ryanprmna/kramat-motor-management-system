import { getData, getSession } from "../store.js";
import { dashboardOwner } from "../logic/transaksi.js";
import { perbaruiTabel, uang } from "./shared.js";
import {
  barisBarang,
  barisJasa,
  barisPegawai,
  barisRiwayat,
  totalTransaksi,
} from "./rows.js";

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const BULAN_SINGKAT = {
  jan: 0,
  januari: 0,
  feb: 1,
  februari: 1,
  mar: 2,
  maret: 2,
  apr: 3,
  april: 3,
  mei: 4,
  may: 4,
  jun: 5,
  juni: 5,
  jul: 6,
  juli: 6,
  agu: 7,
  agt: 7,
  agustus: 7,
  sep: 8,
  sept: 8,
  september: 8,
  okt: 9,
  oktober: 9,
  nov: 10,
  november: 10,
  des: 11,
  desember: 11,
};

function tanggalTransaksi(waktu) {
  const cocok = String(waktu).match(
    /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})(?:,\s*(\d{1,2}):(\d{2}))?/,
  );
  if (!cocok) return null;

  const bulan = BULAN_SINGKAT[cocok[2].toLocaleLowerCase("id-ID")];
  if (bulan === undefined) return null;

  return new Date(
    Number(cocok[3]),
    bulan,
    Number(cocok[1]),
    Number(cocok[4] || 0),
    Number(cocok[5] || 0),
  );
}

function periodeLaporan(bulan, rentang) {
  const sekarang = new Date();
  const akhirHariIni = new Date(sekarang);
  akhirHariIni.setHours(23, 59, 59, 999);

  if (bulan === "all") {
    const mulai = new Date(akhirHariIni);
    mulai.setDate(mulai.getDate() - 29);
    mulai.setHours(0, 0, 0, 0);
    return { mulai, akhir: akhirHariIni, semuaBulan: true, semuaHari: true };
  }

  const nomorBulan = Number(bulan);
  const akhir =
    nomorBulan === sekarang.getMonth()
      ? akhirHariIni
      : new Date(sekarang.getFullYear(), nomorBulan + 1, 0, 23, 59, 59, 999);

  if (rentang === "all") {
    const mulai = new Date(sekarang.getFullYear(), nomorBulan, 1, 0, 0, 0, 0);
    return { mulai, akhir, semuaBulan: false, semuaHari: true };
  }

  const jumlahHari = Number(rentang) || 7;
  const mulai = new Date(akhir);
  mulai.setDate(mulai.getDate() - (jumlahHari - 1));
  mulai.setHours(0, 0, 0, 0);

  return { mulai, akhir, semuaBulan: false, semuaHari: false };
}

export function initOwner(root, { signal }) {
  const session = getSession();
  if (!session) return;

  const data = getData();

  const sapaan = root.querySelector(".dashboard-header h1");
  if (sapaan) sapaan.textContent = `Selamat datang, ${session.nama}`;

  function muatKategori() {
    const opsi = data.kategori.map((k) => `<option>${k}</option>`).join("");
    document
      .querySelectorAll('select[name="kategori"]')
      .forEach((sel) => (sel.innerHTML = opsi));

    const dipakai = new Set(data.barang.map((b) => b.kategori));
    const hapus = document.getElementById("kategori-hapus");
    if (hapus) {
      hapus.innerHTML =
        '<option value="" selected disabled>Pilih kategori...</option>' +
        data.kategori
          .map(
            (k) => `<option${dipakai.has(k) ? " disabled" : ""}>${k}</option>`,
          )
          .join("");
    }

    document.querySelectorAll(".daftar-kategori").forEach((list) => {
      list.innerHTML = data.kategori
        .map((k) => `<li class="chip-kategori">${k}</li>`)
        .join("");
    });
  }

  function perbaruiKartuOwner() {
    const ringkasan = dashboardOwner();
    const omzetEl = root.querySelector("#omzet-hari-ini");
    if (omzetEl) omzetEl.textContent = uang(ringkasan.omzetHariIni);

    const jumlahEl = root.querySelector("#jumlah-transaksi");
    if (jumlahEl) jumlahEl.textContent = ringkasan.transaksiHariIni;

    const rataEl = root.querySelector("#rata-rata-transaksi");
    if (rataEl) rataEl.textContent = uang(ringkasan.rataRataTransaksi);
  }

  function perbaruiStokMenipis() {
    const daftar = root.querySelector("#daftar-stok-menipis");
    if (!daftar) return;

    daftar.innerHTML = data.barang
      .filter((b) => Number(b.stok) < Number(b.min))
      .map(
        (b) => `<li class="stok-item${Number(b.stok) === 0 ? " stok-habis" : ""}">
        <span class="stok-nama">${b.nama}</span>
        <span class="stok-angka"><span class="stok-sekarang">${b.stok}</span>/<span class="stok-minimum">${b.min}</span></span>
      </li>`,
      )
      .join("");
  }

  function renderTabel(selektor, html) {
    const tbody = root.querySelector(selektor);
    if (!tbody) return;
    tbody.innerHTML = html;
    const tabel = tbody.closest("table");
    if (tabel) perbaruiTabel(tabel);
  }

  function renderBarang() {
    renderTabel(
      "#kelola-data-barang tbody",
      data.barang.map((b) => barisBarang(b, false)).join(""),
    );
  }

  function renderJasa() {
    renderTabel(
      "#kelola-jasa tbody",
      data.jasa.map((j) => barisJasa(j, false)).join(""),
    );
  }

  function renderPegawai() {
    renderTabel(
      "#kelola-akun-pegawai tbody",
      data.pegawai.map((p) => barisPegawai(p, false)).join(""),
    );
  }

  function terapkanFilterLaporan(resetHalaman = false) {
    const tbody = root.querySelector("#riwayat-owner");
    const filterBulan = root.querySelector("#filter-bulan");
    if (!tbody || !filterBulan) return;

    const filterRentang = root.querySelector("#filter-rentang");
    const info = root.querySelector("#info-laporan");
    const semuaBulan = filterBulan.value === "all";
    if (filterRentang) filterRentang.disabled = semuaBulan;

    const rentang = filterRentang?.value || "all";
    const {
      mulai,
      akhir,
      semuaBulan: tanpaBulan,
      semuaHari,
    } = periodeLaporan(filterBulan.value, rentang);

    const daftar = data.riwayatOwner.filter((nomor) => {
      const trx = data.transaksi[nomor];
      if (!trx) return false;
      const tanggal = tanggalTransaksi(trx.waktu);
      return tanggal && tanggal >= mulai && tanggal <= akhir;
    });

    tbody.innerHTML = daftar
      .map((nomor) => barisRiwayat(nomor, data.transaksi[nomor], true))
      .join("");

    const total = daftar.reduce(
      (jumlah, nomor) => jumlah + totalTransaksi(data.transaksi[nomor]),
      0,
    );
    const kartu = root.querySelectorAll(
      ".panel-penjualan .ringkasan .dash-value",
    );
    if (kartu.length === 3) {
      kartu[0].textContent = uang(total);
      kartu[1].textContent = daftar.length;
      kartu[2].textContent = uang(
        daftar.length ? Math.round(total / daftar.length) : 0,
      );
    }

    if (info) {
      info.textContent = tanpaBulan
        ? `Menampilkan ${daftar.length} transaksi dalam 30 hari terakhir (semua bulan).`
        : semuaHari
          ? `Menampilkan ${daftar.length} transaksi pada ${NAMA_BULAN[Number(filterBulan.value)]} (seluruh hari).`
          : `Menampilkan ${daftar.length} transaksi pada ${NAMA_BULAN[Number(filterBulan.value)]} (${Number(rentang)} hari terakhir).`;
    }

    perbaruiTabel(tbody.closest("table"), { reset: resetHalaman });
  }

  function refresh() {
    perbaruiKartuOwner();
    perbaruiStokMenipis();
    renderBarang();
    renderJasa();
    renderPegawai();
    muatKategori();
    terapkanFilterLaporan();
  }

  root
    .querySelector("#filter-bulan")
    ?.addEventListener(
      "change",
      () => terapkanFilterLaporan(true),
      { signal },
    );

  root
    .querySelector("#filter-rentang")
    ?.addEventListener(
      "change",
      () => terapkanFilterLaporan(true),
      { signal },
    );

  refresh();
  return refresh;
}
