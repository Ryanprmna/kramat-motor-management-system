import { getSession, subscribe } from "./store.js";
import { initLogin } from "./ui/loginPage.js";
import { initKasir } from "./ui/kasirPage.js";
import { initOwner } from "./ui/ownerPage.js";
import { initScrollSpy, resetPaginationState } from "./ui/shared.js";

const VIEWS = {
  login: "views/login.html",
  kasir: "views/kasir.html",
  owner: "views/owner.html",
};

const INIT = {
  login: initLogin,
  kasir: initKasir,
  owner: initOwner,
};

const cache = new Map();
let current = { route: null, controller: null, refresh: null };
let started = false;

export function navigate(hash) {
  if (location.hash === hash) {
    render();
    return;
  }
  location.hash = hash;
}

async function loadView(route) {
  if (!cache.has(route)) {
    const response = await fetch(VIEWS[route], { cache: "no-store" });
    if (!response.ok) {
      throw new Error(
        `Gagal memuat ${VIEWS[route]} (HTTP ${response.status}).`,
      );
    }
    cache.set(route, await response.text());
  }
  return cache.get(route);
}

function aturCss(route) {
  document.querySelectorAll("link[data-view]").forEach((link) => {
    const view = link.dataset.view;
    const aktif =
      route === "login" ? view === "login" : view === "app" || view === route;
    link.disabled = !aktif;
  });
}

function ruteDefault() {
  const session = getSession();
  if (!session) return "login";
  return session.role === "owner" ? "owner" : "kasir";
}

function tampilkanError(error) {
  const app = document.getElementById("app");
  if (!app) return;
  app.innerHTML = `
    <main style="padding:2rem;font-family:sans-serif">
      <h1>Data gagal dimuat</h1>
      <p>Pastikan aplikasi dibuka lewat server lokal (misalnya VS Code Live Server atau <code>python -m http.server 5500</code>), bukan klik dua kali <code>index.html</code>.</p>
      <p>Detail: ${error.message}</p>
    </main>`;
}

export async function render() {
  const hash = location.hash || "";

  if (hash && !hash.startsWith("#/")) return;

  let route = hash.startsWith("#/") ? hash.slice(2) : "";
  if (!VIEWS[route]) route = ruteDefault();

  const session = getSession();
  if (route === "kasir" && (!session || session.role !== "kasir")) {
    navigate("#/login");
    return;
  }
  if (route === "owner" && (!session || session.role !== "owner")) {
    navigate("#/login");
    return;
  }
  if (route === "login" && session) {
    navigate(session.role === "owner" ? "#/owner" : "#/kasir");
    return;
  }

  try {
    const html = await loadView(route);

    current.controller?.abort();
    const controller = new AbortController();
    const app = document.getElementById("app");

    document
      .querySelectorAll("dialog.popup[open]")
      .forEach((dialog) => dialog.close());

    app.innerHTML = html;
    aturCss(route);
    resetPaginationState();
    initScrollSpy(controller.signal);

    current = { route, controller, refresh: null };
    const refresh = INIT[route]?.(app, {
      signal: controller.signal,
      navigate,
    });
    current.refresh = typeof refresh === "function" ? refresh : null;

    window.scrollTo(0, 0);
  } catch (error) {
    console.error("Gagal memuat aplikasi:", error);
    tampilkanError(error);
  }
}

export function start() {
  if (started) return;
  started = true;

  subscribe(() => current.refresh?.());
  window.addEventListener("hashchange", render);

  if (!location.hash.startsWith("#/")) {
    history.replaceState(null, "", "#/" + ruteDefault());
  }

  render();
}
