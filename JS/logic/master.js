import { getData } from "../store.js";
import {
  commit,
  fail,
  nextKode,
  ok,
  requireRole,
} from "./_shared.js";

function angka(nilai, bawaan = 0) {
  const n = Number(nilai);
  return Number.isFinite(n) ? n : bawaan;
}

/* ---------- BARANG ---------- */
export function tambahBarang(input) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const kode = String(input.kode || nextKode(d.barang, "kode", "SP-")).trim();
  if (!kode) return fail("Kode barang wajib diisi.");
  if (d.barang.some((b) => b.kode === kode)) {
    return fail(`Kode barang "${kode}" sudah dipakai.`);
  }

  d.barang.push({
    kode,
    nama: String(input.nama ?? "").trim(),
    kategori: String(input.kategori ?? "").trim(),
    harga: angka(input.harga),
    stok: angka(input.stok),
    min: angka(input.min),
  });

  commit();
  return ok();
}

export function ubahBarang(kode, input) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const barang = getData().barang.find((b) => b.kode === kode);
  if (!barang) return fail("Barang tidak ditemukan.");

  barang.nama = String(input.nama ?? "").trim();
  barang.kategori = String(input.kategori ?? "").trim();
  barang.harga = angka(input.harga);
  barang.min = angka(input.min);

  commit();
  return ok();
}

export function hapusBarang(kode) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const index = d.barang.findIndex((b) => b.kode === kode);
  if (index < 0) return fail("Barang tidak ditemukan.");

  d.barang.splice(index, 1);
  d.barang.forEach((b, n) => {
    b.kode = `SP-${String(n + 1).padStart(3, "0")}`;
  });

  commit();
  return ok();
}

export function tambahStok(kode, jumlah) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const barang = getData().barang.find((b) => b.kode === kode);
  if (!barang) return fail("Barang tidak ditemukan.");

  const tambahan = angka(jumlah);
  if (tambahan <= 0) return fail("Jumlah stok masuk harus lebih dari 0.");

  barang.stok = angka(barang.stok) + tambahan;
  commit();
  return ok();
}

/* ---------- JASA ---------- */
export function tambahJasa(input) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const kode = String(input.kode || nextKode(d.jasa, "kode", "JS-")).trim();
  if (!kode) return fail("ID jasa wajib diisi.");
  if (d.jasa.some((j) => j.kode === kode)) {
    return fail(`ID jasa "${kode}" sudah dipakai.`);
  }

  d.jasa.push({
    kode,
    nama: String(input.nama ?? "").trim(),
    harga: angka(input.harga),
    deskripsi: String(input.deskripsi ?? "").trim(),
  });

  commit();
  return ok();
}

export function ubahJasa(kode, input) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const jasa = getData().jasa.find((j) => j.kode === kode);
  if (!jasa) return fail("Jasa tidak ditemukan.");

  jasa.nama = String(input.nama ?? "").trim();
  jasa.harga = angka(input.harga);
  jasa.deskripsi = String(input.deskripsi ?? "").trim();

  commit();
  return ok();
}

export function hapusJasa(kode) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const index = d.jasa.findIndex((j) => j.kode === kode);
  if (index < 0) return fail("Jasa tidak ditemukan.");

  d.jasa.splice(index, 1);
  commit();
  return ok();
}

/* ---------- PEGAWAI & AKUN ---------- */
export function tambahPegawai(input) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const kode = String(input.kode || nextKode(d.pegawai, "kode", "PG-")).trim();
  const username = String(input.username ?? "").trim();
  const usernameKecil = username.toLowerCase();

  if (!usernameKecil) return fail("Username wajib diisi.");
  if (d.pegawai.some((p) => p.kode === kode)) {
    return fail(`ID pegawai "${kode}" sudah dipakai.`);
  }
  if (d.akun.some((a) => String(a.username).toLowerCase() === usernameKecil)) {
    return fail(`Username "${username}" sudah dipakai.`);
  }

  d.pegawai.push({
    kode,
    username,
    nama: String(input.nama ?? "").trim(),
    hp: String(input.hp ?? "").trim(),
  });

  d.akun.push({
    username: usernameKecil,
    password: String(input.sandi || usernameKecil + "123"),
    role: "kasir",
    nama: String(input.nama ?? "").trim(),
  });

  commit();
  return ok();
}

export function ubahPegawai(kode, input) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const pegawai = d.pegawai.find((p) => p.kode === kode);
  if (!pegawai) return fail("Pegawai tidak ditemukan.");

  const usernameLama = String(pegawai.username).toLowerCase();
  const usernameBaru = String(input.username ?? "").trim();
  const usernameBaruKecil = usernameBaru.toLowerCase();

  const bentrok = d.akun.some(
    (a) =>
      String(a.username).toLowerCase() === usernameBaruKecil &&
      String(a.username).toLowerCase() !== usernameLama,
  );
  if (bentrok) return fail(`Username "${usernameBaru}" sudah dipakai.`);

  pegawai.nama = String(input.nama ?? "").trim();
  pegawai.username = usernameBaru;
  pegawai.hp = String(input.hp ?? "").trim();

  const akun = d.akun.find(
    (a) => String(a.username).toLowerCase() === usernameLama,
  );
  if (akun) {
    akun.username = usernameBaruKecil;
    akun.nama = pegawai.nama;
    if (input.sandi) akun.password = String(input.sandi);
  } else {
    d.akun.push({
      username: usernameBaruKecil,
      password: String(input.sandi || usernameBaruKecil + "123"),
      role: "kasir",
      nama: pegawai.nama,
    });
  }

  commit();
  return ok();
}

export function hapusPegawai(kode) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const index = d.pegawai.findIndex((p) => p.kode === kode);
  if (index < 0) return fail("Pegawai tidak ditemukan.");

  const usernameKecil = String(d.pegawai[index].username).toLowerCase();
  const iAkun = d.akun.findIndex(
    (a) => String(a.username).toLowerCase() === usernameKecil,
  );
  if (iAkun >= 0) d.akun.splice(iAkun, 1);
  d.pegawai.splice(index, 1);

  commit();
  return ok();
}

/* ---------- KATEGORI ---------- */
export function tambahKategori(nama) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  const bersih = String(nama ?? "").trim();
  if (!bersih) return fail("Nama kategori wajib diisi.");
  if (d.kategori.includes(bersih)) return fail("Kategori sudah ada.");

  d.kategori.push(bersih);
  commit();
  return ok();
}

export function hapusKategori(nama) {
  const denied = requireRole("owner");
  if (denied) return denied;

  const d = getData();
  if (d.barang.some((b) => b.kategori === nama)) {
    return fail("Kategori masih dipakai barang sehingga tidak bisa dihapus.");
  }

  const index = d.kategori.indexOf(nama);
  if (index < 0) return fail("Kategori tidak ditemukan.");

  d.kategori.splice(index, 1);
  commit();
  return ok();
}
