export const PER_HALAMAN = 5;

export const uang = (n) => "Rp " + Number(n || 0).toLocaleString("id-ID");

export const normal = (teks) => String(teks).toLocaleLowerCase("id-ID").trim();

/* ---------- PAGINATION ---------- */
const aksiPagination = new Map();
const stateTabel = new WeakMap();

export function resetPaginationState() {
  aksiPagination.clear();
}

export function buatPagination(
  id,
  totalItem,
  halaman,
  pilih,
  perHalaman = PER_HALAMAN,
) {
  const wadah = document.querySelector(
    `.pagination[data-pagination="${id}"]`,
  );
  if (!wadah) return;

  const totalHalaman = Math.max(1, Math.ceil(totalItem / perHalaman));
  const aktif = Math.min(Math.max(1, halaman), totalHalaman);
  aksiPagination.set(id, pilih);

  if (totalHalaman <= 1) {
    wadah.innerHTML = "";
    wadah.hidden = true;
    return;
  }

  let html = `<button type="button" class="tombol-halaman" data-halaman="${aktif - 1}" aria-label="Halaman sebelumnya"${aktif === 1 ? " disabled" : ""}>&lsaquo;</button>`;
  for (let i = 1; i <= totalHalaman; i++) {
    html += `<button type="button" class="tombol-halaman${i === aktif ? " aktif" : ""}" data-halaman="${i}"${i === aktif ? ' aria-current="page"' : ""}>${i}</button>`;
  }
  html += `<button type="button" class="tombol-halaman" data-halaman="${aktif + 1}" aria-label="Halaman berikutnya"${aktif === totalHalaman ? " disabled" : ""}>&rsaquo;</button>`;

  wadah.innerHTML = html;
  wadah.hidden = false;
}

function stateHalaman(tabel) {
  if (!stateTabel.has(tabel)) {
    stateTabel.set(tabel, { halaman: 1, kata: "", status: "" });
  }
  return stateTabel.get(tabel);
}

export function perbaruiTabel(tabel, opsi = {}) {
  const tbody = tabel.querySelector("tbody");
  if (!tbody) return;

  const info = stateHalaman(tabel);
  if (opsi.reset) info.halaman = 1;
  if (opsi.kata !== undefined) info.kata = opsi.kata;
  if (opsi.status !== undefined) info.status = opsi.status;

  tbody.querySelector(".baris-kosong")?.remove();
  const baris = [...tbody.querySelectorAll("tr")];

  const cocok = baris.filter((tr) => {
    const cocokKata = normal(tr.textContent).includes(info.kata);
    const status = normal(tr.querySelector(".lencana")?.textContent || "");
    const cocokStatus =
      !info.status || info.status.startsWith("semua") || status === info.status;
    return cocokKata && cocokStatus;
  });

  const totalHalaman = Math.max(1, Math.ceil(cocok.length / PER_HALAMAN));
  info.halaman = Math.min(Math.max(1, info.halaman), totalHalaman);

  baris.forEach((tr) => (tr.style.display = "none"));
  cocok.forEach((tr, i) => {
    if (Math.floor(i / PER_HALAMAN) + 1 === info.halaman) {
      tr.style.display = "";
    }
  });

  if (!cocok.length) {
    const kolom = tabel.querySelectorAll("thead th").length || 1;
    tbody.insertAdjacentHTML(
      "beforeend",
      `<tr class="baris-kosong"><td colspan="${kolom}">Tidak ada data ditemukan.</td></tr>`,
    );
  }

  const id = tabel.dataset.tabelHalaman;
  if (id) {
    buatPagination(id, cocok.length, info.halaman, (halaman) => {
      info.halaman = halaman;
      perbaruiTabel(tabel);
    });
  }
}

function tabelSetelah(form) {
  let el = form.nextElementSibling;
  while (
    el &&
    !el.classList.contains("kb-tabel-wrap") &&
    !el.classList.contains("halaman-tabel-wrap")
  ) {
    el = el.nextElementSibling;
  }
  return el;
}

function saring(form) {
  const tabel = tabelSetelah(form)?.querySelector("table");
  if (!tabel) return;

  const kata = normal(form.querySelector(".kb-cari")?.value || "");
  const status = normal(form.querySelector(".kb-filter")?.value || "");
  perbaruiTabel(tabel, { reset: true, kata, status });
}

/* ---------- SCROLL SPY ---------- */
export function initScrollSpy(signal) {
  const tautanBagian = [
    ...document.querySelectorAll('.navbar-nav a[href^="#"]'),
  ]
    .map((tautan) => {
      const bagian = document.getElementById(tautan.hash.slice(1));
      return bagian && !bagian.matches("dialog") ? { tautan, bagian } : null;
    })
    .filter(Boolean);

  if (!tautanBagian.length) return;

  let abaikanGulir = false;
  let timerAbaikan;

  const aturAktif = (tautanAktif) => {
    tautanBagian.forEach(({ tautan }) => {
      const aktif = tautan === tautanAktif;
      tautan.classList.toggle("aktif", aktif);
      if (aktif) tautan.setAttribute("aria-current", "location");
      else tautan.removeAttribute("aria-current");
    });
  };

  const tautanTerdekat = () => {
    const batas =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      (document.querySelector(".navbar")?.offsetHeight || 0) + 32;
    let aktif = tautanBagian[0].tautan;

    tautanBagian.forEach(({ tautan, bagian }) => {
      if (bagian.getBoundingClientRect().top <= batas + 1) aktif = tautan;
    });

    if (
      document.documentElement.scrollHeight > window.innerHeight + 2 &&
      window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 2
    ) {
      aktif = tautanBagian[tautanBagian.length - 1].tautan;
    }
    return aktif;
  };

  const perbaruiAktif = () => {
    if (!abaikanGulir) aturAktif(tautanTerdekat());
  };

  tautanBagian.forEach(({ tautan }) => {
    tautan.addEventListener(
      "click",
      () => {
        aturAktif(tautan);
        abaikanGulir = true;
        clearTimeout(timerAbaikan);
        timerAbaikan = setTimeout(() => (abaikanGulir = false), 1500);

        const menuList = document.querySelector("#navbar-nav");
        const menuBtn = document.querySelector("#hamburger-menu");
        if (menuList?.classList.contains("active")) {
          menuList.classList.remove("active");
          menuBtn?.setAttribute("aria-expanded", "false");
        }
      },
      { signal },
    );
  });

  window.addEventListener("scroll", perbaruiAktif, { passive: true, signal });
  window.addEventListener(
    "scrollend",
    () => {
      if (!abaikanGulir) return;
      clearTimeout(timerAbaikan);
      abaikanGulir = false;
    },
    { signal },
  );

  const tautanHash = tautanBagian.find(
    ({ tautan }) => tautan.hash === location.hash,
  );
  if (tautanHash) aturAktif(tautanHash.tautan);
  else perbaruiAktif();
}

/* ---------- GLOBAL UI (sekali pasang) ---------- */
export function initGlobalUI() {
  if (initGlobalUI.done) return;
  initGlobalUI.done = true;

  document.addEventListener("click", (e) => {
    const tombol = e.target.closest(".pagination [data-halaman]");
    if (tombol && !tombol.disabled) {
      const wadah = tombol.closest(".pagination");
      const aksi = aksiPagination.get(wadah?.dataset.pagination);
      if (aksi) {
        e.preventDefault();
        aksi(Number(tombol.dataset.halaman));
      }
      return;
    }

    const menuBtn = e.target.closest("#hamburger-menu");
    if (menuBtn) {
      const menuList = document.querySelector("#navbar-nav");
      if (menuList) {
        const open = menuList.classList.toggle("active");
        menuBtn.setAttribute("aria-expanded", String(open));
      }
      return;
    }

    const tombolCetak = e.target.closest("button");
    if (tombolCetak && tombolCetak.textContent.trim() === "Cetak") {
      window.print();
    }
  });

  document.addEventListener("submit", (e) => {
    const form = e.target.closest(".kb-toolbar");
    if (!form) return;
    e.preventDefault();
    saring(form);
  });
}
