document.addEventListener("DOMContentLoaded", () => {
  // Année dynamique
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });

  // Ombre header au scroll
  const header = document.getElementById("header");
  if (header) {
    window.addEventListener("scroll", () => {
      header.classList.toggle("scrolled", window.scrollY > 10);
    });
  }

  // Menu mobile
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

  // Simulateur indicatif de délai & prise en charge (Accueil)
  const estSelect = document.getElementById("estType");
  const estIns = document.getElementById("estInsurance");
  if (estSelect && estIns) {
    const MAP = {
      rayure: { delay: "1 à 2 jours", loan: "Possible selon planning", docs: ["Carte grise", "Constat si sinistre"] },
      choc: { delay: "2 à 5 jours", loan: "Véhicule de courtoisie disponible", docs: ["Carte grise", "Constat amiable", "N° sinistre assurance"] },
      vitrage: { delay: "24 à 48 heures", loan: "Non nécessaire en général", docs: ["Carte grise", "Carte verte / assurance bris de glace"] },
      mecanique: { delay: "Demi-journée à 2 jours", loan: "Sur demande selon intervention", docs: ["Carte grise", "Carnet d'entretien si disponible"] },
    };
    const updateEst = () => {
      const info = MAP[estSelect.value] || MAP.choc;
      document.getElementById("estDelay").textContent = info.delay;
      const list = document.getElementById("estList");
      list.innerHTML = "";
      const items = [
        `Prêt de véhicule : ${info.loan}`,
        estIns.value === "oui"
          ? "Accompagnement complet démarches assurance"
          : "Devis clair et transparent avant tous travaux",
        `À prévoir : ${info.docs.join(", ")}`,
      ];
      items.forEach((txt) => {
        const li = document.createElement("li");
        li.textContent = txt;
        list.appendChild(li);
      });
      const cta = document.getElementById("estCta");
      if (cta) cta.href = `devis.html?type=${encodeURIComponent(estSelect.value)}&assurance=${encodeURIComponent(estIns.value)}`;
    };
    estSelect.addEventListener("change", updateEst);
    estIns.addEventListener("change", updateEst);
    updateEst();
  }

  // Tunnel de devis en 3 étapes (devis.html)
  const form = document.getElementById("quoteForm");
  if (form) {
    const steps = document.querySelectorAll(".form-step");
    const pills = document.querySelectorAll("[data-step-indicator]");
    const errEl = document.getElementById("formError");
    const successEl = document.getElementById("formSuccess");

    // Pré-remplissage depuis URL (?type=...&assurance=...)
    const params = new URLSearchParams(window.location.search);
    const needEl = document.getElementById("need");
    const insEl = document.getElementById("insurance");
    if (params.get("type") && needEl) {
      const mapUrl = {
        rayure: "Peinture / rayure / pare-chocs",
        choc: "Réparation carrosserie / choc / sinistre",
        vitrage: "Pare-brise / vitrage / optiques",
        mecanique: "Mécanique générale / révision / freins",
      };
      if (mapUrl[params.get("type")]) needEl.value = mapUrl[params.get("type")];
    }
    if (params.get("assurance") === "oui" && insEl) {
      insEl.value = "Oui — sinistre déclaré à l'assurance";
    }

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

    // Aperçu local des photos ajoutées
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
        errEl.textContent = "Merci d'accepter l'utilisation de vos données pour traiter votre devis.";
        errEl.hidden = false;
        return;
      }

      const data = new FormData(form);
      const rows = [
        ["Intervention", data.get("need")],
        ["Assurance", data.get("insurance")],
        ["Véhicule de prêt", data.get("loanCar")],
        ["Véhicule", [data.get("brandModel"), data.get("year")].filter(Boolean).join(" · ") || "Non précisé"],
        ["Immatriculation", data.get("plate") || "Non précisée"],
        ["Photos jointes (aperçu)", photoNames.length ? photoNames.join(", ") : "Aucune"],
        ["Contact", `${fullName} · ${phone} · ${email}`],
        data.get("details") ? ["Détails", data.get("details")] : null,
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

      // Fallback mailto réel vers cdldeslacs@sfr.fr
      const mailBody = rows.map(([k, v]) => `${k} : ${v}`).join("\n");
      const mailBtn = document.getElementById("mailtoFallback");
      if (mailBtn) {
        mailBtn.href = `mailto:cdldeslacs@sfr.fr?subject=${encodeURIComponent("Demande de devis — " + data.get("need"))}&body=${encodeURIComponent(mailBody)}`;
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
