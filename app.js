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
    window.addEventListener("load", () => window.setTimeout(finishPreloader, 1500), {
      once: true
    });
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
      header.classList.toggle("is-scrolled", top > 40);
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
      { threshold: 0.06, rootMargin: "0px 0px -3% 0px" }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("is-visible"));
  }

  // 4. Universal Viewport-Aware Stack Scroll Engine (All HTML Pages)
  const stackCards = Array.from(document.querySelectorAll(".stack-card"));
  let ticking = false;

  function getViewportHeight() {
    return (window.visualViewport && window.visualViewport.height) || window.innerHeight || 800;
  }

  function applyStickyTops() {
    if (!stackCards.length) return;
    if (prefersReduced) {
      stackCards.forEach((card) => {
        card.style.top = "";
        card.style.transform = "";
        card.style.setProperty("--stack-dim", "0");
      });
      return;
    }

    const vh = getViewportHeight();
    const headerH = header ? header.offsetHeight : 76;
    const isNarrow = window.innerWidth <= 980;
    const isShort = vh <= 680;
    const step = isShort ? 10 : isNarrow ? 12 : 16;

    stackCards.forEach((card, i) => {
      const baseTop = headerH + (isNarrow ? 12 : 16) + Math.min(i, 6) * step;
      const cardH = card.getBoundingClientRect().height || card.offsetHeight || 0;
      const bottomMargin = isNarrow ? 14 : 20;
      // If a card is taller than the viewport, allow it to scroll down so its bottom edge is reachable before sticking
      const maxTop = vh - cardH - bottomMargin;
      const computedTop = cardH + baseTop + bottomMargin > vh ? Math.min(baseTop, maxTop) : baseTop;
      card.style.top = `${Math.round(computedTop)}px`;
    });
  }

  function updateStackCards() {
    ticking = false;
    if (!stackCards.length || prefersReduced) return;

    const vh = getViewportHeight();
    for (let i = 0; i < stackCards.length - 1; i++) {
      const current = stackCards[i];
      const next = stackCards[i + 1];
      const nextRect = next.getBoundingClientRect();
      // Smoothly scale down & dim the underlying card as the next card slides upward over it
      const progress = Math.min(1, Math.max(0, (vh - nextRect.top) / (vh * 0.9)));
      const scale = 1 - progress * 0.058;
      const translateY = -progress * 10;
      const dim = progress * 0.24;
      current.style.transform = `translate3d(0, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      current.style.setProperty("--stack-dim", dim.toFixed(3));
    }
    const last = stackCards[stackCards.length - 1];
    last.style.transform = "translate3d(0, 0, 0) scale(1)";
    last.style.setProperty("--stack-dim", "0");
  }

  function refreshStack() {
    applyStickyTops();
    updateStackCards();
  }

  refreshStack();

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
  window.addEventListener("resize", refreshStack, { passive: true });
  window.addEventListener("orientationchange", () => window.setTimeout(refreshStack, 150), { passive: true });
  window.addEventListener("load", refreshStack, { once: true });

  if ("ResizeObserver" in window && stackCards.length) {
    const ro = new ResizeObserver(() => {
      window.requestAnimationFrame(refreshStack);
    });
    stackCards.forEach((card) => ro.observe(card));
  }

  // 5. Dynamic Island Notch Navigation (Desktop hover + Mobile tap + Escape/outside click)
  const notch = document.getElementById("dynamicNotch");
  const notchToggle = document.getElementById("notchToggle");

  function setNotch(open) {
    if (!notch || !notchToggle) return;
    notch.classList.toggle("is-open", open);
    notchToggle.setAttribute("aria-expanded", String(open));
  }

  if (notch && notchToggle) {
    notchToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setNotch(!notch.classList.contains("is-open"));
    });

    notch.addEventListener("mouseleave", () => {
      if (window.matchMedia && window.matchMedia("(hover: hover)").matches) {
        setNotch(false);
      }
    });

    document.addEventListener("click", (e) => {
      if (!notch.contains(e.target)) setNotch(false);
    });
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
      if (notch && notch.classList.contains("is-open")) setNotch(false);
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

  // 9. Footer Direct APK / App Download Button (Chrome URL + beforeinstallprompt)
  let deferredPrompt = null;
  const apkBtn = document.getElementById("apkDownloadBtn");

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
  });

  if (apkBtn) {
    apkBtn.addEventListener("click", (e) => {
      if (deferredPrompt) {
        e.preventDefault();
        deferredPrompt.prompt();
        deferredPrompt.userChoice
          .then(() => {
            deferredPrompt = null;
          })
          .catch(() => {});
      }
    });
  }

  // 10. Service Worker Registration
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }
})();
