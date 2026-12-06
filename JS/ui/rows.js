import { uang } from "./shared.js";

export function totalTransaksi(trx) {
  return (trx.item || []).reduce(
    (jumlah, item) => jumlah + Number(item.jml) * Number(item.harga),
    0,
  );
}

export function jamTransaksi(waktu) {
  return String(waktu).split(", ")[1] || waktu;
}

export function statusStok(stok, min) {
  stok = Number(stok);
  min = Number(min);
  if (stok === 0) return ["Habis", "baris-habis stok-habis", "lencana-habis"];
  if (stok < min) return ["Menipis", "baris-menipis", "lencana-menipis"];
  return ["Aman", "baris-aman", "lencana-aman"];
}

export function barisBarang(d, checked) {
  const stok = Number(d.stok);
  const min = Number(d.min);
  const [label, kelas, lencana] = statusStok(stok, min);
  return `<tr class="${kelas}">
    <td data-label="Pilih"><input type="radio" name="pilih-barang" class="pilih" aria-label="Pilih ${d.nama}" data-kode="${d.kode}" data-nama="${d.nama}" data-kategori="${d.kategori}" data-harga="${d.harga}" data-stok="${stok}" data-min="${min}"${checked ? " checked" : ""}></td>
    <td data-label="Kode">${d.kode}</td>
    <td data-label="Nama Barang" class="kolom-nama">${d.nama}</td>
    <td data-label="Kategori">${d.kategori}</td>
    <td data-label="Harga Jual">${uang(d.harga)}</td>
    <td data-label="Stok / Min." class="stok-angka"><span class="stok-sekarang">${stok}</span>/<span class="stok-minimum">${min}</span></td>
    <td data-label="Status"><span class="lencana ${lencana}">${label}</span></td>
  </tr>`;
}

export function barisJasa(d, checked) {
  return `<tr>
    <td data-label="Pilih"><input type="radio" name="pilih-jasa" class="pilih" aria-label="Pilih ${d.nama}" data-kode="${d.kode}" data-nama="${d.nama}" data-harga="${d.harga}" data-deskripsi="${d.deskripsi || ""}"${checked ? " checked" : ""}></td>
    <td data-label="ID Jasa">${d.kode}</td>
    <td data-label="Nama Jasa" class="kolom-nama">${d.nama}</td>
    <td data-label="Deskripsi" class="kolom-deskripsi">${d.deskripsi || ""}</td>
    <td data-label="Harga" class="kolom-harga">${uang(d.harga)}</td>
  </tr>`;
}

export function barisPegawai(d, checked) {
  return `<tr>
    <td data-label="Pilih"><input type="radio" name="pilih-pegawai" class="pilih" aria-label="Pilih ${d.nama}" data-kode="${d.kode}" data-username="${d.username}" data-nama="${d.nama}" data-hp="${d.hp}"${checked ? " checked" : ""}></td>
    <td data-label="ID Pegawai">${d.kode}</td>
    <td data-label="Nama" class="kolom-nama">${d.nama}</td>
    <td data-label="Username">${d.username}</td>
    <td data-label="No. HP">${d.hp}</td>
  </tr>`;
}

export function barisRiwayat(nomor, trx, lengkap) {
  return `<tr>
    <td data-label="No. Transaksi" class="kolom-nama">${nomor}</td>
    <td data-label="Tanggal">${trx.waktu}</td>
    ${lengkap ? `<td data-label="Pegawai">${trx.kasir}</td>` : ""}
    <td data-label="Total" class="kolom-angka">${uang(totalTransaksi(trx))}</td>
    <td data-label="Aksi"><button type="button" class="tombol" data-popup="popup-detail-transaksi"${lengkap ? ` data-nomor="${nomor}"` : ""}>Detail</button></td>
  </tr>`;
}
