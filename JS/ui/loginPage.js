import { login } from "../logic/auth.js";

export function initLogin(root, { navigate, signal }) {
  const passwordInput = root.querySelector("#password");
  const toggleButton = root.querySelector("#togglePassword");
  const toggleIcon = root.querySelector("#toggleIcon");
  const form = root.querySelector("#loginForm");
  const pesanError = root.querySelector("#pesanError");

  if (!form || !passwordInput || !toggleButton) return;

  toggleButton.addEventListener(
    "click",
    () => {
      const sedangTersembunyi = passwordInput.type === "password";
      passwordInput.type = sedangTersembunyi ? "text" : "password";

      toggleIcon.classList.toggle("bi-eye", !sedangTersembunyi);
      toggleIcon.classList.toggle("bi-eye-slash", sedangTersembunyi);

      toggleButton.setAttribute(
        "aria-label",
        sedangTersembunyi ? "Sembunyikan password" : "Tampilkan password",
      );
    },
    { signal },
  );

  form.addEventListener(
    "submit",
    (e) => {
      e.preventDefault();

      const username = root.querySelector("#username").value.trim();
      const password = passwordInput.value;
      const hasil = login(username, password);

      if (!hasil.ok) {
        pesanError?.classList.remove("d-none");
        return;
      }

      pesanError?.classList.add("d-none");
      navigate(hasil.data.role === "owner" ? "#/owner" : "#/kasir");
    },
    { signal },
  );
}
