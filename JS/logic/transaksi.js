import { getData, getSession } from "../store.js";
import {
  clone,
  commit,
  fail,
  ok,
  requireRole,
} from "./_shared.js";

export function totalTransaksi(trx) {
  return (trx.item || []).reduce(
    (jumlah, item) => jumlah + Number(item.jml) * Number(item.harga),
    0,
  );
}

export function listTransaksi() {
  const denied = requireRole("kasir", "owner");
  if (denied) return denied;

  const d = getData();
  const session = getSession();
  let rows = d.riwayatOwner
    .map((nomor) => d.transaksi[nomor])
    .filter(Boolean);

  if (session?.role === "kasir") {
    const nama = String(session.nama ?? "").toLowerCase();
    rows = rows.filter(
      (trx) => String(trx.kasir).toLowerCase() === nama,
    );
  }

  return ok(clone(rows));
}

function nomorBaru(d) {
  const terakhir = Math.max(
    0,
    ...Object.keys(d.transaksi).map(
      (nomor) => Number(String(nomor).replace(/\D/g, "")) || 0,
    ),
  );
  return "TRX-" + String(terakhir + 1).padStart(4, "0");
}

function waktuSekarang() {
  const sekarang = new Date();
  const tanggal = sekarang.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const jam = `${String(sekarang.getHours()).padStart(2, "0")}:${String(
    sekarang.getMinutes(),
  ).padStart(2, "0")}`;
  return `${tanggal}, ${jam}`;
}

export function buatTransaksi({
  nama_pelanggan = "Umum",
  no_polisi = "—",
  items,
  bayar,
  metode = "Tunai",
} = {}) {
  const denied = requireRole("kasir");
  if (denied) return denied;

  if (!Array.isArray(items) || items.length === 0) {
    return fail("Pilih minimal 1 jasa servis atau suku cadang.");
  }

  const d = getData();

  for (const item of items) {
    if (item.jenis !== "Barang") continue;
    const barang =
      d.barang.find((b) => b.kode === item.kode) ||
      d.barang.find((b) => b.nama === item.nama);
    if (!barang) return fail(`Suku cadang "${item.nama}" tidak ditemukan.`);
    if (Number(barang.stok) < Number(item.jml)) {
      return fail(
        `Stok "${barang.nama}" tidak cukup (sisa: ${barang.stok}).`,
      );
    }
  }

  const total = items.reduce(
    (jumlah, item) => jumlah + Number(item.harga) * Number(item.jml),
    0,
  );
  const tunai = metode === "Tunai";
  const nominalBayar = tunai ? Number(bayar) : total;

  if (tunai && (!Number.isFinite(nominalBayar) || nominalBayar < total)) {
    return fail("Nominal pembayaran kurang dari total tagihan.");
  }

  for (const item of items) {
    if (item.jenis !== "Barang") continue;
    const barang =
      d.barang.find((b) => b.kode === item.kode) ||
      d.barang.find((b) => b.nama === item.nama);
    if (barang) barang.stok = Math.max(0, Number(barang.stok) - Number(item.jml));
  }

  const session = getSession();
  const row = {
    nomor: nomorBaru(d),
    waktu: waktuSekarang(),
    kasir: session?.nama || "Kasir",
    metode,
    nama_pelanggan: String(nama_pelanggan || "Umum").trim() || "Umum",
    no_polisi: String(no_polisi || "—").trim() || "—",
    item: clone(
      items.map(({ kode, nama, jenis, jml, harga }) => ({
        kode,
        nama,
        jenis,
        jml: Number(jml),
        harga: Number(harga),
      })),
    ),
    total,
    bayar: nominalBayar,
    kembalian: Math.max(0, nominalBayar - total),
  };

  d.transaksi[row.nomor] = row;
  d.riwayatOwner.unshift(row.nomor);
  d.riwayatKasir.unshift(row.nomor);

  commit();
  return ok(clone(row));
}

const BULAN = {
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

export function tanggalTransaksi(waktu) {
  const cocok = String(waktu).match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!cocok) return null;

  const bulan = BULAN[cocok[2].toLowerCase()];
  if (bulan === undefined) return null;

  return new Date(Number(cocok[3]), bulan, Number(cocok[1]));
}

function transaksiHariIni(trx) {
  const tanggal = tanggalTransaksi(trx.waktu);
  if (!tanggal) return false;

  const sekarang = new Date();
  return (
    tanggal.getFullYear() === sekarang.getFullYear() &&
    tanggal.getMonth() === sekarang.getMonth() &&
    tanggal.getDate() === sekarang.getDate()
  );
}

export function ringkasanPenjualan() {
  const d = getData();
  const rows = Object.values(d.transaksi);
  const totalOmzet = rows.reduce((j, trx) => j + totalTransaksi(trx), 0);
  const jumlahTransaksi = rows.length;

  return {
    totalOmzet,
    jumlahTransaksi,
    rataRata: jumlahTransaksi ? Math.round(totalOmzet / jumlahTransaksi) : 0,
  };
}

export function dashboardOwner() {
  const d = getData();
  const rows = Object.values(d.transaksi).filter(transaksiHariIni);
  const totalOmzet = rows.reduce((j, trx) => j + totalTransaksi(trx), 0);
  const jumlahTransaksi = rows.length;

  return {
    omzetHariIni: totalOmzet,
    transaksiHariIni: jumlahTransaksi,
    rataRataTransaksi: jumlahTransaksi
      ? Math.round(totalOmzet / jumlahTransaksi)
      : 0,
  };
}

export function statsKasir(username) {
  const d = getData();
  const kunci = String(username ?? "").toLowerCase();
  const pegawai = d.pegawai.find(
    (p) => String(p.username).toLowerCase() === kunci,
  );
  const nama = pegawai?.nama || getSession()?.nama || "";

  const rows = Object.values(d.transaksi).filter(
    (trx) =>
      String(trx.kasir).toLowerCase() === String(nama).toLowerCase() &&
      transaksiHariIni(trx),
  );

  return {
    jumlahTransaksi: rows.length,
    pendapatan: rows.reduce((j, trx) => j + totalTransaksi(trx), 0),
  };
}
