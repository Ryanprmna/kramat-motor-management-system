const state = {
  data: {
    akun: [],
    pegawai: [],
    jasa: [],
    barang: [],
    kategori: [],
    transaksi: {},
    riwayatOwner: [],
    riwayatKasir: [],
  },
  session: null,
};

const listeners = new Set();

const FILES = [
  ["akun", "data/pengguna.json"],
  ["pegawai", "data/pegawai.json"],
  ["jasa", "data/jasa_servis.json"],
  ["barang", "data/suku_cadang.json"],
  ["kategori", "data/kategori.json"],
  ["transaksiList", "data/transaksi.json"],
];

function totalTransaksi(trx) {
  if (Number.isFinite(Number(trx.total))) return Number(trx.total);
  return (trx.item || []).reduce(
    (jumlah, item) => jumlah + Number(item.jml) * Number(item.harga),
    0,
  );
}

function nomorUrut(nomor) {
  return Number(String(nomor).replace(/\D/g, "")) || 0;
}

export async function load() {
  const responses = await Promise.all(
    FILES.map(async ([key, path]) => {
      const response = await fetch(path, { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`Gagal memuat ${path} (HTTP ${response.status}).`);
      }
      const data = await response.json();
      return [key, data];
    }),
  );

  const raw = Object.fromEntries(responses);
  const transaksi = {};
  (raw.transaksiList || []).forEach((trx) => {
    transaksi[trx.nomor] = { ...trx, total: totalTransaksi(trx) };
  });

  const urut = Object.keys(transaksi).sort(
    (a, b) => nomorUrut(b) - nomorUrut(a),
  );

  state.data = {
    akun: raw.akun || [],
    pegawai: raw.pegawai || [],
    jasa: raw.jasa || [],
    barang: raw.barang || [],
    kategori: raw.kategori || [],
    transaksi,
    riwayatOwner: [...urut],
    riwayatKasir: [...urut],
  };
}

export function getData() {
  return state.data;
}

export function getSession() {
  return state.session;
}

export function setSession(session) {
  state.session = session;
  notify();
}

export function clearSession() {
  state.session = null;
  notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notify() {
  listeners.forEach((listener) => {
    try {
      listener();
    } catch (error) {
      console.error("Gagal merender ulang:", error);
    }
  });
}
