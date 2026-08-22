/* =========================================================
   STUDIO FIT — script.js
   JS puro, sem dependências. Responsável por:
   1. Header com sombra/blur ao rolar a página
   2. Menu mobile (abrir/fechar + fechar ao clicar num link)
   3. Marcar o link de navegação ativo conforme a seção visível
   4. Animação de "fade-in ao rolar" via IntersectionObserver
   5. Validação simples do formulário de contato (front-end only)
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  setFooterYear();
  initHeaderScroll();
  initMobileMenu();
  initScrollSpy();
  initRevealOnScroll();
  initContactForm();
});

/* ---------- Ano do rodapé ---------- */
function setFooterYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
}

/* ---------- Header muda de estilo ao rolar ---------- */
function initHeaderScroll() {
  const header = document.getElementById("header");
  if (!header) return;

  const toggleScrolled = () => {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  };

  toggleScrolled();
  window.addEventListener("scroll", toggleScrolled, { passive: true });
}

/* ---------- Menu mobile ---------- */
function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("nav");
  if (!toggle || !nav) return;

  const closeMenu = () => {
    nav.classList.remove("is-open");
    toggle.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = nav.classList.toggle("is-open");
    toggle.classList.toggle("is-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Fecha o menu ao clicar em qualquer link de navegação (mobile)
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });
}

/* ---------- Destaca o link ativo do menu conforme a seção visível ---------- */
function initScrollSpy() {
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav__link");
  if (!sections.length || !navLinks.length) return;

  const linkFor = (id) =>
    document.querySelector(`.nav__link[href="#${id}"]`);

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((link) => link.classList.remove("is-active"));
        const activeLink = linkFor(entry.target.id);
        if (activeLink) activeLink.classList.add("is-active");
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach((section) => observer.observe(section));
}

/* ---------- Fade-in ao rolar a página ---------- */
function initRevealOnScroll() {
  const revealEls = document.querySelectorAll(".reveal");
  if (!revealEls.length) return;

  // Navegadores sem suporte: mostra tudo direto, sem animação
  if (!("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
  );

  revealEls.forEach((el) => observer.observe(el));
}

/* ---------- Formulário de contato (validação front-end) ---------- */
function initContactForm() {
  const form = document.getElementById("contactForm");
  const feedback = document.getElementById("formFeedback");
  if (!form || !feedback) return;

  const fields = {
    name: {
      el: form.elements.name,
      validate: (value) => value.trim().length >= 2,
      message: "Digite seu nome.",
    },
    email: {
      el: form.elements.email,
      validate: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()),
      message: "Digite um e-mail válido.",
    },
    message: {
      el: form.elements.message,
      validate: (value) => value.trim().length >= 10,
      message: "Conte um pouco mais (mín. 10 caracteres).",
    },
  };

  const showError = (name, message) => {
    const group = fields[name].el.closest(".form__group");
    const errorEl = form.querySelector(`[data-error-for="${name}"]`);
    if (group) group.classList.toggle("has-error", Boolean(message));
    if (errorEl) errorEl.textContent = message || "";
  };

  // Valida ao sair do campo, para feedback imediato
  Object.entries(fields).forEach(([name, field]) => {
    field.el.addEventListener("blur", () => {
      const valid = field.validate(field.el.value);
      showError(name, valid ? "" : field.message);
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    let isFormValid = true;
    Object.entries(fields).forEach(([name, field]) => {
      const valid = field.validate(field.el.value);
      showError(name, valid ? "" : field.message);
      if (!valid) isFormValid = false;
    });

    if (!isFormValid) {
      feedback.textContent = "Revise os campos destacados acima.";
      feedback.style.color = "#ff6b6b";
      return;
    }

    // Sem backend: só simula o envio para fins de portfólio
    feedback.style.color = "";
    feedback.textContent = "Mensagem enviada! Em breve entro em contato. 💪";
    form.reset();

    setTimeout(() => {
      feedback.textContent = "";
    }, 5000);
  });
}
