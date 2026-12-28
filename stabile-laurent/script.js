document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  const header = document.getElementById("header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 10);
    });
  }

  const menuToggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    nav.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  const form = document.getElementById("quoteForm");
  if (form) {
    const steps = document.querySelectorAll(".form-step");
    const pills = document.querySelectorAll("[data-step-indicator]");
    const errEl = document.getElementById("formError");
    const successEl = document.getElementById("formSuccess");

    const goToStep = (n) => {
      steps.forEach((s) => s.classList.toggle("active", Number(s.dataset.step) === n));
      pills.forEach((p) => {
        const k = Number(p.dataset.stepIndicator);
        p.classList.toggle("active", k === n);
        p.classList.toggle("done", k < n);
      });
      errEl.hidden = true;
      window.scrollTo({ top: form.closest(".funnel-card").offsetTop - 90, behavior: "smooth" });
    };

    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => goToStep(Number(btn.dataset.goto)));
    });

    const photoInput = document.getElementById("photos");
    const photoPreview = document.getElementById("photoPreview");
    let photoNames = [];
    if (photoInput && photoPreview) {
      photoInput.addEventListener("change", () => {
        photoPreview.innerHTML = "";
        const files = Array.from(photoInput.files).slice(0, 4);
        photoNames = files.map((f) => f.name);
        files.forEach((file) => {
          if (!file.type.startsWith("image/")) return;
          const img = document.createElement("img");
          img.src = URL.createObjectURL(file);
          img.alt = file.name;
          photoPreview.appendChild(img);
        });
      });
    }

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const fullName = document.getElementById("fullName").value.trim();
      const phone = document.getElementById("phone").value.trim();
      const email = document.getElementById("email").value.trim();
      const consent = document.getElementById("rgpdConsent").checked;

      if (!fullName || !phone || !email) {
        errEl.textContent = "Merci de renseigner votre nom, téléphone et email.";
        errEl.hidden = false;
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errEl.textContent = "Merci de saisir une adresse email valide.";
        errEl.hidden = false;
        return;
      }
      if (!consent) {
        errEl.textContent = "Merci d'accepter l'utilisation de vos données pour traiter votre demande.";
        errEl.hidden = false;
        return;
      }

      const data = new FormData(form);
      const rows = [
        ["Demande", data.get("need")],
        [document.getElementById("optALabel")?.textContent || "Profil", data.get("optA")],
        [document.getElementById("optBLabel")?.textContent || "Préférence", data.get("optB")],
        ["Date / créneau", data.get("eventDate") || "Non précisée"],
        photoNames.length ? ["Photos (aperçu)", photoNames.join(", ")] : null,
        ["Contact", `${fullName} · ${phone} · ${email}`],
        data.get("details") ? ["Précisions", data.get("details")] : null,
      ].filter(Boolean);

      document.getElementById("confirmName").textContent = fullName;
      const box = document.getElementById("summaryBox");
      box.innerHTML = "";
      rows.forEach(([k, v]) => {
        const div = document.createElement("div");
        const strong = document.createElement("strong");
        strong.textContent = `${k} : `;
        div.appendChild(strong);
        div.appendChild(document.createTextNode(v));
        box.appendChild(div);
      });

      const mailBtn = document.getElementById("mailtoFallback");
      if (mailBtn && mailBtn.dataset.to) {
        const body = rows.map(([k, v]) => `${k} : ${v}`).join("\n");
        mailBtn.href = `mailto:${mailBtn.dataset.to}?subject=${encodeURIComponent("Demande — " + data.get("need"))}&body=${encodeURIComponent(body)}`;
      }

      form.hidden = true;
      successEl.hidden = false;
    });

    document.getElementById("resetFormBtn")?.addEventListener("click", () => {
      form.reset();
      if (photoPreview) photoPreview.innerHTML = "";
      photoNames = [];
      form.hidden = false;
      successEl.hidden = true;
      goToStep(1);
    });
  }
});
