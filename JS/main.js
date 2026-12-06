import { load } from "./store.js";
import { navigate, start } from "./router.js";
import { initPopupGlobal, pasangPopup } from "./ui/popup.js";
import { initGlobalUI } from "./ui/shared.js";

const SEMUA_POPUP = [
  "hapus",
  "barang",
  "jasa",
  "pegawai",
  "stok",
  "tambah-kategori",
  "hapus-kategori",
  "detail-transaksi",
  "berhasil",
  "akun",
];

async function boot() {
  try {
    await load();
  } catch (error) {
    console.error("Gagal memuat aplikasi:", error);
    document.getElementById("app").innerHTML = `
      <main style="padding:2rem;font-family:sans-serif">
        <h1>Data gagal dimuat</h1>
        <p>Pastikan aplikasi dibuka lewat server lokal (misalnya VS Code Live Server atau <code>python -m http.server 5500</code>), bukan klik dua kali <code>index.html</code>.</p>
        <p>Detail: ${error.message}</p>
      </main>`;
    return;
  }

  pasangPopup(SEMUA_POPUP);
  initPopupGlobal({ navigate });
  initGlobalUI();
  start();
}

boot();
