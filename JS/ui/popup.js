import { getData, getSession } from "../store.js";
import { logout } from "../logic/auth.js";
import { uang } from "./shared.js";
import {
  hapusBarang,
  hapusJasa,
  hapusKategori,
  hapusPegawai,
  tambahBarang,
  tambahJasa,
  tambahKategori,
  tambahPegawai,
  tambahStok,
  ubahBarang,
  ubahJasa,
  ubahPegawai,
} from "../logic/master.js";

const TEMPLATE_POPUP = {
  hapus: `
    <dialog class="popup" id="popup-hapus" role="alertdialog" aria-labelledby="hapus-judul">
      <div class="popup-kotak popup-kotak-kecil popup-hapus">
        <div class="ikon-peringatan" aria-hidden="true">!</div>
        <h2 id="hapus-judul">Hapus <span data-isi="jenis">barang</span> ini?</h2>
        <p class="popup-sub">
          <strong data-isi="nama"></strong> (<span data-isi="kode"></span>)
          akan dihapus dari daftar. Tindakan ini tidak bisa dibatalkan.
        </p>
        <form method="dialog" class="form-aksi form-aksi-tengah">
          <button value="batal" class="tombol">Batal</button>
          <button value="hapus" class="tombol tombol-bahaya-penuh">Ya, Hapus</button>
        </form>
      </div>
    </dialog>`,

  barang: `
    <dialog class="popup" id="popup-barang" aria-labelledby="barang-judul">
      <div class="popup-kotak">
        <h2 id="barang-judul">
          <span data-hanya="tambah">Tambah Barang Baru</span>
          <span data-hanya="ubah">Ubah Data Barang</span>
        </h2>
        <form method="dialog" class="form-grid">
          <div class="form-field">
            <label for="barang-kode">Kode Barang</label>
            <input type="text" id="barang-kode" name="kode" data-kunci required readonly placeholder="SP-006" />
          </div>
          <div class="form-field">
            <label for="barang-nama">Nama Barang</label>
            <input type="text" id="barang-nama" name="nama" required placeholder="Contoh: Rantai motor" />
          </div>
          <div class="form-field">
            <label for="barang-kategori">Kategori</label>
            <select id="barang-kategori" name="kategori"></select>
          </div>
          <div class="form-field">
            <label for="barang-harga">Harga Jual (Rp)</label>
            <input type="number" id="barang-harga" name="harga" min="0" required placeholder="0" />
          </div>
          <div class="form-field" data-hanya="tambah">
            <label for="barang-stok">Stok Awal</label>
            <input type="number" id="barang-stok" name="stok" min="0" required placeholder="0" />
          </div>
          <div class="form-field form-field-min">
            <label for="barang-min">Stok Minimum</label>
            <input type="number" id="barang-min" name="min" min="0" required placeholder="0" />
          </div>
          <div class="form-aksi">
            <button type="button" class="tombol" data-tutup>Batal</button>
            <button type="submit" class="tombol tombol-utama">
              <span data-hanya="tambah">Simpan</span>
              <span data-hanya="ubah">Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </dialog>`,

  jasa: `
    <dialog class="popup" id="popup-jasa" aria-labelledby="jasa-judul">
      <div class="popup-kotak">
        <h2 id="jasa-judul">
          <span data-hanya="tambah">Tambah Jasa Baru</span>
          <span data-hanya="ubah">Ubah Data Jasa</span>
        </h2>
        <form method="dialog" class="form-grid">
          <div class="form-field">
            <label for="jasa-kode">ID Jasa</label>
            <input type="text" id="jasa-kode" name="kode" data-kunci required readonly placeholder="JS-006" />
          </div>
          <div class="form-field">
            <label for="jasa-harga">Harga (Rp)</label>
            <input type="number" id="jasa-harga" name="harga" min="0" required placeholder="0" />
          </div>
          <div class="form-field form-field-penuh">
            <label for="jasa-nama">Nama Jasa</label>
            <input type="text" id="jasa-nama" name="nama" required placeholder="Contoh: Servis Injeksi" />
          </div>
          <div class="form-field form-field-penuh">
            <label for="jasa-deskripsi">Deskripsi</label>
            <textarea id="jasa-deskripsi" name="deskripsi" rows="3"
                      placeholder="Jelaskan apa saja yang termasuk dalam jasa ini"></textarea>
          </div>
          <div class="form-aksi">
            <button type="button" class="tombol" data-tutup>Batal</button>
            <button type="submit" class="tombol tombol-utama">
              <span data-hanya="tambah">Simpan</span>
              <span data-hanya="ubah">Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </dialog>`,

  pegawai: `
    <dialog class="popup" id="popup-pegawai" aria-labelledby="pegawai-judul">
      <div class="popup-kotak">
        <h2 id="pegawai-judul">
          <span data-hanya="tambah">Tambah Akun Pegawai</span>
          <span data-hanya="ubah">Ubah Akun Pegawai</span>
        </h2>
        <form method="dialog" class="form-grid">
          <div class="form-field">
            <label for="pegawai-kode">ID Pegawai</label>
            <input type="text" id="pegawai-kode" name="kode" data-kunci required readonly placeholder="PG-006" />
          </div>
          <div class="form-field">
            <label for="pegawai-username">Username</label>
            <input type="text" id="pegawai-username" name="username" required
                   autocomplete="off" placeholder="Contoh: Permana" />
          </div>
          <div class="form-field form-field-penuh">
            <label for="pegawai-nama">Nama Lengkap</label>
            <input type="text" id="pegawai-nama" name="nama" required placeholder="Nama pegawai" />
          </div>
          <div class="form-field form-field-penuh">
            <label for="pegawai-hp">No. HP</label>
            <input type="tel" id="pegawai-hp" name="hp" required placeholder="08xx-xxxx-xxxx" />
          </div>
          <div class="form-field form-field-sandi">
            <label for="pegawai-sandi">Password</label>
            <input type="password" id="pegawai-sandi" name="sandi" data-wajib="tambah"
                   autocomplete="new-password" />
            <small class="form-field-hint" data-hanya="ubah">Kosongkan jika tidak ingin mengubah</small>
          </div>
          <div class="form-field" data-hanya="tambah">
            <label for="pegawai-sandi2">Konfirmasi Password</label>
            <input type="password" id="pegawai-sandi2" name="sandi2" required
                   autocomplete="new-password" />
          </div>
          <div class="form-aksi">
            <button type="button" class="tombol" data-tutup>Batal</button>
            <button type="submit" class="tombol tombol-utama">
              <span data-hanya="tambah">Simpan</span>
              <span data-hanya="ubah">Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </dialog>`,

  stok: `
    <dialog class="popup" id="popup-stok" aria-labelledby="stok-judul">
      <div class="popup-kotak popup-kotak-kecil">
        <h2 id="stok-judul">Tambah Stok</h2>
        <p class="popup-sub"><span data-isi="nama"></span> &middot; <span data-isi="kode"></span></p>
        <div class="ringkas-stok">
          <div><span>Stok saat ini</span><strong data-isi="stok"></strong></div>
          <div><span>Stok minimum</span><strong data-isi="min"></strong></div>
        </div>
        <form method="dialog" class="form-grid form-grid-satu">
          <div class="form-field">
            <label for="stok-jumlah">Jumlah stok masuk</label>
            <input type="number" id="stok-jumlah" name="jumlah" min="1" required placeholder="Contoh: 20" />
          </div>
          <div class="form-aksi">
            <button type="button" class="tombol" data-tutup>Batal</button>
            <button type="submit" class="tombol tombol-utama">Tambah Stok</button>
          </div>
        </form>
      </div>
    </dialog>`,

  "tambah-kategori": `
    <dialog class="popup" id="popup-tambah-kategori" aria-labelledby="tkategori-judul">
      <div class="popup-kotak popup-kotak-kecil">
        <h2 id="tkategori-judul">Tambah Kategori</h2>
        <p class="popup-sub">Kategori saat ini:</p>
        <ul class="daftar-kategori"></ul>
        <form method="dialog" class="form-grid form-grid-satu">
          <div class="form-field">
            <label for="kategori-nama">Nama kategori baru</label>
            <input type="text" id="kategori-nama" name="nama" required placeholder="Contoh: Ban" />
          </div>
          <div class="form-aksi">
            <button type="button" class="tombol" data-tutup>Batal</button>
            <button type="submit" class="tombol tombol-utama">Simpan Kategori</button>
          </div>
        </form>
      </div>
    </dialog>`,

  "hapus-kategori": `
    <dialog class="popup" id="popup-hapus-kategori" role="alertdialog" aria-labelledby="hkategori-judul">
      <div class="popup-kotak popup-kotak-kecil popup-hapus">
        <div class="ikon-peringatan" aria-hidden="true">!</div>
        <h2 id="hkategori-judul">Hapus Kategori</h2>
        <p class="popup-sub">Kategori yang masih dipakai barang tidak bisa dihapus.</p>
        <form method="dialog" class="form-grid form-grid-satu">
          <div class="form-field">
            <label for="kategori-hapus">Pilih kategori</label>
            <select id="kategori-hapus" name="kategori" required>
              <option value="" selected disabled>Pilih kategori...</option>
            </select>
          </div>
          <div class="form-aksi form-aksi-tengah">
            <button type="button" class="tombol" data-tutup>Batal</button>
            <button value="hapus" class="tombol tombol-bahaya-penuh">Ya, Hapus Kategori</button>
          </div>
        </form>
      </div>
    </dialog>`,

  "detail-transaksi": `
    <dialog class="popup" id="popup-detail-transaksi" aria-labelledby="detail-judul">
      <div class="popup-kotak">
        <h2 id="detail-judul">Detail Transaksi</h2>
        <p class="popup-sub">
          <span data-isi="nomor"></span> &middot;
          <span data-isi="waktu"></span> &middot;
          <span data-isi="kasir"></span>
        </p>
        <div class="halaman-tabel-wrap">
          <table class="tabel-rincian">
            <thead>
              <tr>
                <th>Item</th>
                <th class="kolom-angka">Jml</th>
                <th class="kolom-angka">Harga</th>
                <th class="kolom-angka">Subtotal</th>
              </tr>
            </thead>
            <tbody></tbody>
            <tfoot>
              <tr>
                <td colspan="3">Total</td>
                <td class="kolom-angka" data-isi="total"></td>
              </tr>
            </tfoot>
          </table>
        </div>
        <form method="dialog" class="form-aksi">
          <button type="button" class="tombol" data-tutup>Tutup</button>
        </form>
      </div>
    </dialog>`,

  berhasil: `
    <dialog class="popup" id="popup-berhasil" aria-labelledby="berhasil-judul">
      <div class="popup-kotak popup-kotak-kecil popup-berhasil">
        <div class="ikon-berhasil" aria-hidden="true">&#10003;</div>
        <h2 id="berhasil-judul">Berhasil</h2>
        <p class="popup-sub" data-isi="pesan"></p>
        <form method="dialog" class="form-aksi form-aksi-tengah">
          <button value="tutup" class="tombol tombol-utama">Oke</button>
        </form>
      </div>
    </dialog>`,

  akun: `
    <dialog class="popup" id="popup-akun" aria-labelledby="akun-judul">
      <div class="popup-kotak popup-kotak-kecil popup-akun">
        <img class="akun-foto" src="Asset/image/avatar-default.jpg" alt="" />
        <h2 id="akun-judul" data-isi="nama"></h2>
        <p class="popup-sub" data-isi="keterangan"></p>
        <form method="dialog" class="form-aksi form-aksi-tengah">
          <button value="batal" class="tombol">Batal</button>
          <button type="button" class="tombol tombol-bahaya-penuh" data-keluar>Keluar</button>
        </form>
      </div>
    </dialog>`,
};

export function pasangPopup(daftar) {
  const html = daftar
    .map((nama) => {
      if (!TEMPLATE_POPUP[nama]) {
        console.warn(`Template popup "${nama}" tidak ditemukan`);
        return "";
      }
      return TEMPLATE_POPUP[nama];
    })
    .join("");

  const root = document.getElementById("popup-root") || document.body;
  root.insertAdjacentHTML("beforeend", html);
}

const isiTeks = (dialog, kunci, nilai) =>
  dialog
    .querySelectorAll(`[data-isi="${kunci}"]`)
    .forEach((el) => (el.textContent = nilai));

const isiNilai = (dialog, kunci, nilai) =>
  dialog
    .querySelectorAll(`[name="${kunci}"]`)
    .forEach((el) => (el.value = nilai));

export function tampilkanBerhasil(pesan, judul = "Berhasil") {
  const dialog = document.getElementById("popup-berhasil");
  if (!dialog) return;
  const judulEl = dialog.querySelector("#berhasil-judul");
  if (judulEl) judulEl.textContent = judul;
  isiTeks(dialog, "pesan", pesan);
  if (!dialog.open) dialog.showModal();
}

/* ID OTOMATIS */
const ATURAN_ID = {
  "popup-barang": { awalan: "SP", tabel: "#kelola-data-barang tbody .pilih" },
  "popup-jasa": { awalan: "JS", tabel: "#kelola-jasa tbody .pilih" },
  "popup-pegawai": { awalan: "PG", tabel: "#kelola-akun-pegawai tbody .pilih" },
};

function idBerikutnya(awalan, selektor) {
  const nomor = [...document.querySelectorAll(selektor)].map(
    (el) => Number((el.dataset.kode || "").replace(/\D/g, "")) || 0,
  );
  const urutan = (nomor.length ? Math.max(...nomor) : 0) + 1;
  return `${awalan}-${String(urutan).padStart(3, "0")}`;
}

function isiIdOtomatis(dialog) {
  const aturan = ATURAN_ID[dialog.id];
  const kunci = dialog.querySelector("[data-kunci]");
  if (!aturan || !kunci) return;
  kunci.value = idBerikutnya(aturan.awalan, aturan.tabel);
}

/* MODE TAMBAH / UBAH */
function aturMode(dialog, mode) {
  dialog.dataset.mode = mode;

  dialog.querySelectorAll("[data-hanya]").forEach((el) => {
    const tampil = el.dataset.hanya === mode;
    el.hidden = !tampil;
    el.querySelectorAll("input, select, textarea").forEach(
      (i) => (i.disabled = !tampil),
    );
  });

  dialog.querySelectorAll("[data-wajib]").forEach((el) => {
    el.required = el.dataset.wajib === mode;
  });

  const kunci = dialog.querySelector("[data-kunci]");
  if (kunci) kunci.readOnly = true;
}

function isiRincianTransaksi(dialog) {
  const nomor = dialog.querySelector('[data-isi="nomor"]').textContent.trim();
  const trx = getData().transaksi[nomor];
  if (!trx) return;

  isiTeks(dialog, "waktu", trx.waktu);
  isiTeks(dialog, "kasir", trx.kasir);
  isiTeks(
    dialog,
    "total",
    uang(
      (trx.item || []).reduce(
        (j, i) => j + Number(i.jml) * Number(i.harga),
        0,
      ),
    ),
  );
  dialog.querySelector("tbody").innerHTML = (trx.item || [])
    .map(
      (i) => `
      <tr>
        <td>${i.nama} <span class="jenis-item">${i.jenis}</span></td>
        <td class="kolom-angka">${i.jml}</td>
        <td class="kolom-angka">${uang(i.harga)}</td>
        <td class="kolom-angka">${uang(i.jml * i.harga)}</td>
      </tr>`,
    )
    .join("");
}

const PENGISI = { "popup-detail-transaksi": isiRincianTransaksi };

export function bukaPopup(pemicu) {
  const { popup, mode, sumber, ...statis } = pemicu.dataset;
  const dialog = document.getElementById(popup);
  if (!dialog) {
    console.warn(`Dialog #${popup} belum dipasang.`);
    return;
  }

  let data = statis;
  let terpilih = null;
  if (sumber) {
    terpilih = document.querySelector(`input[name="${sumber}"]:checked`);
    if (!terpilih) return;
    data = { ...terpilih.dataset, ...statis };
  }

  if (popup === "popup-detail-transaksi" && !data.nomor) {
    const baris = pemicu.closest("tr");
    data = { ...data, nomor: baris?.cells[0].textContent.trim() };
  }

  dialog._terpilih = terpilih;
  dialog.querySelectorAll("form").forEach((f) => f.reset());
  dialog.returnValue = "";

  for (const [kunci, nilai] of Object.entries(data)) {
    isiTeks(dialog, kunci, nilai);
    isiNilai(dialog, kunci, nilai);
  }

  if (mode) aturMode(dialog, mode);
  if (mode === "tambah") isiIdOtomatis(dialog);
  PENGISI[popup]?.(dialog, pemicu);
  dialog.showModal();
}

function hapus(dialog) {
  const terpilih = dialog._terpilih;
  const baris = terpilih?.closest("tr");
  if (!baris) return { ok: true };

  const kode = terpilih.dataset.kode;
  const bagian = baris.closest("section")?.id;

  if (bagian === "kelola-data-barang") return hapusBarang(kode);
  if (bagian === "kelola-jasa") return hapusJasa(kode);
  if (bagian === "kelola-akun-pegawai") return hapusPegawai(kode);
  return { ok: true };
}

function tanganiSubmit(dialog, data) {
  switch (dialog.id) {
    case "popup-barang": {
      const ubah = dialog.dataset.mode === "ubah";
      const hasil = ubah
        ? ubahBarang(dialog._terpilih?.dataset.kode, data)
        : tambahBarang(data);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil(
        ubah ? "Data barang berhasil diperbarui." : "Barang berhasil ditambahkan.",
      );
    }
    case "popup-jasa": {
      const ubah = dialog.dataset.mode === "ubah";
      const hasil = ubah
        ? ubahJasa(dialog._terpilih?.dataset.kode, data)
        : tambahJasa(data);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil(
        ubah ? "Data jasa berhasil diperbarui." : "Jasa berhasil ditambahkan.",
      );
    }
    case "popup-pegawai": {
      if (dialog.dataset.mode === "tambah" && data.sandi !== data.sandi2) {
        const inputSandi2 = dialog.querySelector("#pegawai-sandi2");
        inputSandi2?.setCustomValidity("Password tidak cocok.");
        inputSandi2?.reportValidity();
        return;
      }
      dialog.querySelector("#pegawai-sandi2")?.setCustomValidity("");
      const ubah = dialog.dataset.mode === "ubah";
      const hasil = ubah
        ? ubahPegawai(dialog._terpilih?.dataset.kode, data)
        : tambahPegawai(data);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil(
        ubah
          ? "Akun pegawai berhasil diperbarui."
          : "Akun pegawai berhasil ditambahkan.",
      );
    }
    case "popup-stok": {
      const hasil = tambahStok(dialog._terpilih?.dataset.kode, data.jumlah);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil("Stok barang berhasil ditambahkan.");
    }
    case "popup-tambah-kategori": {
      const hasil = tambahKategori(data.nama);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil("Kategori berhasil ditambahkan.");
    }
    case "popup-hapus-kategori": {
      const hasil = hapusKategori(data.kategori);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil("Kategori berhasil dihapus.");
    }
    case "popup-hapus": {
      const jenis =
        dialog.querySelector('[data-isi="jenis"]')?.textContent.trim() ||
        "data";
      const hasil = hapus(dialog);
      if (!hasil.ok) return tampilkanBerhasil(hasil.error, "Perhatian");
      return tampilkanBerhasil(
        `${jenis[0].toUpperCase()}${jenis.slice(1)} berhasil dihapus.`,
      );
    }
  }
}

export function initPopupGlobal({ navigate }) {
  if (initPopupGlobal.done) return;
  initPopupGlobal.done = true;

  document.addEventListener("submit", (e) => {
    const dialog = e.target.closest("dialog.popup");
    if (!dialog || e.submitter?.value === "batal") return;
    const data = Object.fromEntries(new FormData(e.target));
    tanganiSubmit(dialog, data);
  });

  document.addEventListener("click", (e) => {
    const tutup = e.target.closest("[data-tutup]");
    if (tutup) {
      tutup.closest("dialog")?.close();
      return;
    }

    const keluar = e.target.closest("[data-keluar]");
    if (keluar) {
      logout();
      navigate("#/login");
      return;
    }

    const akun = e.target.closest(".akun");
    if (akun) {
      e.preventDefault();
      const session = getSession();
      if (!session) {
        navigate("#/login");
        return;
      }
      bukaPopup({
        dataset: {
          popup: "popup-akun",
          nama: session.nama,
          keterangan: `@${session.username} (${session.role})`,
        },
      });
      return;
    }

    const pemicu = e.target.closest("[data-popup]");
    if (pemicu) {
      e.preventDefault();
      bukaPopup(pemicu);
      return;
    }

    if (e.target.matches("dialog.popup")) e.target.close();
  });
}
