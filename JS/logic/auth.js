import { getData, setSession, clearSession } from "../store.js";
import { fail, ok } from "./_shared.js";

export function login(username, password) {
  const kunci = String(username ?? "").trim().toLowerCase();
  const akun = getData().akun.find(
    (a) =>
      String(a.username).toLowerCase() === kunci &&
      String(a.password) === String(password),
  );

  if (!akun) return fail("Username atau password salah.");

  setSession({
    username: akun.username,
    role: akun.role,
    nama: akun.nama,
  });

  return ok(akun);
}

export function logout() {
  clearSession();
}

export function namaPegawai(username) {
  const kunci = String(username ?? "").trim().toLowerCase();
  if (!kunci) return "";

  const pegawai = getData().pegawai.find(
    (p) => String(p.username).toLowerCase() === kunci,
  );
  return pegawai ? pegawai.nama : "";
}
