(function () {
  const WHATSAPP_NUMBER = "918200149858";
  const prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 1. DS Monogram Logo Reveal Preloader (Home Page)
  const preloader = document.getElementById("preloader");
  function finishPreloader() {
    if (preloader && !preloader.classList.contains("is-done")) {
      preloader.classList.add("is-done");
    }
    document.body.classList.remove("is-preloading");
    document.body.classList.add("hero-ready");
  }

  if (preloader && !prefersReduced) {
    window.setTimeout(finishPreloader, 1850);
    window.addEventListener(
      "load",
      () => window.setTimeout(finishPreloader, 1500),
      { once: true }
    );
    window.addEventListener(
      "pageshow",
      (event) => {
        if (event.persisted) finishPreloader();
      }
    );
    window.setTimeout(finishPreloader, 5000);
  } else {
    finishPreloader();
  }

  // 2. Scroll Progress Indicator + Solid Header on Scroll
  const progressBar = document.getElementById("scrollProgress");
  const header = document.querySelector(".site-header");

  function updateScrollChrome() {
    const top = window.scrollY || document.documentElement.scrollTop || 0;
    const height =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if (progressBar) {
      progressBar.style.width = (height > 0 ? (top / height) * 100 : 0) + "%";
    }
    if (header) {
      header.classList.toggle("is-scrolled", top > 48);
    }
  }

  updateScrollChrome();

  // 3. Scroll-to-Reveal Observer
  const revealItems = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window && !prefersReduced) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          obs.unobserve(entry.target);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // 4. Universal Viewport-Aware Stack Scroll Engine (All HTML Pages)
  const stackCards = Array.from(document.querySelectorAll(".stack-card"));
  let ticking = false;

  function applyStickyTops() {
    if (!stackCards.length || prefersReduced) return;
    const vh = window.innerHeight || 800;
    const isNarrow = window.innerWidth <= 980;
    stackCards.forEach((card, i) => {
      const headerOffset = isNarrow ? 84 : 88;
      const baseTop = isNarrow ? headerOffset : 88 + Math.min(i, 6) * 12;
      const fitsInViewport = card.offsetHeight <= vh - headerOffset - 24;

      const computedTop = fitsInViewport
        ? Math.min(baseTop, vh - card.offsetHeight - 20)
        : headerOffset;
      card.style.top = `${Math.max(headerOffset, computedTop)}px`;
    });
  }

  function updateStackCards() {
    ticking = false;
    if (!stackCards.length || prefersReduced) return;

    const vh = window.innerHeight || 800;
    const projectsPage = document.body.classList.contains("projects-page");

    for (let i = 0; i < stackCards.length - 1; i++) {
      const current = stackCards[i];
      const next = stackCards[i + 1];
      const nextRect = next.getBoundingClientRect();
      const stickyTop = parseFloat(next.style.top) || (vh * 0.12);
      const travel = Math.max(1, vh - stickyTop);
      const progress = Math.min(1, Math.max(0, (vh - nextRect.top) / travel));
      const scale = projectsPage ? 1 - progress * 0.055 : 1 - progress * 0.065;
      const lift = projectsPage ? progress * 10 : 0;
      const dim = projectsPage ? progress * 0.18 : progress * 0.24;
      current.style.transform = `translateY(${-lift.toFixed(2)}px) scale(${scale.toFixed(4)})`;
      current.style.setProperty("--stack-dim", dim.toFixed(3));
      current.style.zIndex = String(i + 1);
    }
    const last = stackCards[stackCards.length - 1];
    last.style.transform = "scale(1)";
    last.style.setProperty("--stack-dim", "0");
    last.style.zIndex = String(stackCards.length);
  }

  applyStickyTops();
  updateStackCards();

  window.addEventListener(
    "scroll",
    () => {
      updateScrollChrome();
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(updateStackCards);
      }
    },
    { passive: true }
  );
  window.addEventListener(
    "resize",
    () => {
      applyStickyTops();
      updateStackCards();
    },
    { passive: true }
  );
  window.addEventListener(
    "load",
    () => {
      applyStickyTops();
      updateStackCards();
    },
    { once: true }
  );

  // 5. Mobile Navigation Drawer
  const menuBtn = document.getElementById("menuBtn");
  const drawer = document.getElementById("mobileDrawer");
  const backdrop = document.getElementById("drawerBackdrop");
  const closeBtn = document.getElementById("drawerClose");

  function setDrawer(open) {
    if (!menuBtn || !drawer || !backdrop) return;
    drawer.classList.toggle("open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    backdrop.classList.toggle("hidden", !open);
    menuBtn.setAttribute("aria-expanded", String(open));
    if (open && closeBtn) closeBtn.focus();
    else if (!open) menuBtn.focus({ preventScroll: true });
  }

  if (menuBtn && drawer && backdrop) {
    menuBtn.addEventListener("click", () => setDrawer(!drawer.classList.contains("open")));
    if (closeBtn) closeBtn.addEventListener("click", () => setDrawer(false));
    backdrop.addEventListener("click", () => setDrawer(false));
  }

  // 6. Interactive 3D Flip Cards (about.html)
  document.querySelectorAll(".flip-card").forEach((card) => {
    card.addEventListener("click", () => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
    });
  });

  // 7. Certificate Lightbox Modal (certificates.html)
  const certModal = document.getElementById("certLightboxModal");
  const certModalImg = document.getElementById("certModalImg");
  const certModalCaption = document.getElementById("certModalCaption");
  const certModalClose = document.getElementById("certModalClose");
  let lastTrigger = null;

  function openCertModal(src, caption, trigger) {
    if (!certModal || !certModalImg || !certModalCaption) return;
    lastTrigger = trigger || null;
    certModalImg.src = src;
    certModalImg.alt = caption;
    certModalCaption.textContent = caption;
    certModal.classList.remove("hidden");
    if (certModalClose) certModalClose.focus();
  }

  function closeCertModal() {
    if (!certModal) return;
    certModal.classList.add("hidden");
    if (lastTrigger) lastTrigger.focus({ preventScroll: true });
  }

  document.querySelectorAll("[data-cert-src]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openCertModal(
        btn.getAttribute("data-cert-src") || "",
        btn.getAttribute("data-cert-caption") || "Certificate preview",
        btn
      );
    });
  });

  if (certModalClose) certModalClose.addEventListener("click", closeCertModal);
  if (certModal) {
    certModal.addEventListener("click", (e) => {
      if (e.target === certModal) closeCertModal();
    });
  }

  // Global Escape Key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (certModal && !certModal.classList.contains("hidden")) closeCertModal();
      if (drawer && drawer.classList.contains("open")) setDrawer(false);
    }
  });

  // 8. WhatsApp Contact Composer (contact.html)
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");

  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("senderName").value.trim();
      const topic = document.getElementById("senderTopic").value;
      const message = document.getElementById("senderMessage").value.trim();
      const formatted = `Hi Dhairya,\n\nName: ${name}\nTopic: ${topic}\nMessage: ${message}`;
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(formatted)}`,
        "_blank",
        "noopener,noreferrer"
      );
      formStatus.textContent = "Opening WhatsApp with your drafted message.";
      formStatus.classList.remove("hidden");
    });
  }

  // 9. Service Worker Registration
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }
})();
