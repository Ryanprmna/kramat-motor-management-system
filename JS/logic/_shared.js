import { getData, getSession, notify } from "../store.js";

export function ok(data = null) {
  return { ok: true, data };
}

export function fail(error, fields = null) {
  return { ok: false, error, fields };
}

export function requireRole(...roles) {
  const current = getSession();
  if (!current) return fail("Anda harus masuk terlebih dahulu.");
  if (!roles.includes(current.role)) {
    return fail("Anda tidak berhak melakukan tindakan ini.");
  }
  return null;
}

export function clone(value) {
  return structuredClone(value);
}

export function commit() {
  notify();
}

export function nextId(rows, key) {
  return rows.reduce((max, row) => Math.max(max, Number(row[key]) || 0), 0) + 1;
}

export function nextKode(rows, key, prefix, digits = 3) {
  const max = rows.reduce((nilai, row) => {
    const match = new RegExp(`^${prefix}(\\d+)$`).exec(String(row[key] ?? ""));
    return match ? Math.max(nilai, Number(match[1])) : nilai;
  }, 0);
  return `${prefix}${String(max + 1).padStart(digits, "0")}`;
}

export function data() {
  return getData();
}
