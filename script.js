document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".header");
  const nav = document.querySelector(".nav");
  const menuToggle = document.getElementById("menuToggle");

  /* ========== КУРСОР ========== */
  (function initCursor() {
    const dot = document.getElementById("cursorDot");
    const ring = document.getElementById("cursorRing");
    if (!dot || !ring) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) {
      dot.style.display = "none";
      ring.style.display = "none";
      return;
    }

    document.body.classList.add("has-custom-cursor");

    const interactiveSelector = "a, button, .magnetic-btn, .timeline-item--clickable, .review-star, input, textarea, select, .review-arrow, .slider-button, .badge-card, .technology-card";

    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      dot.style.transform = transform;
      ring.style.transform = transform;
    });

    document.addEventListener("pointerover", (e) => {
      if (e.target.closest(interactiveSelector)) ring.classList.add("is-active");
    });

    document.addEventListener("pointerout", (e) => {
      if (e.target.closest(interactiveSelector)) ring.classList.remove("is-active");
    });

    document.addEventListener("mousedown", () => ring.classList.add("is-down"));
    document.addEventListener("mouseup", () => ring.classList.remove("is-down"));
  })();

  /* ========== МАГНИТНЫЕ КНОПКИ ========== */
  (function initMagneticButtons() {
    const buttons = document.querySelectorAll(".magnetic-btn, .form-submit, .contact-mail-btn, .review-submit, .btn-primary");
    buttons.forEach((btn) => {
      if (!btn) return;
      btn.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const rect = btn.getBoundingClientRect();
        const x = (event.clientX - rect.left - rect.width / 2) * 0.08;
        const y = (event.clientY - rect.top - rect.height / 2) * 0.08;
        btn.style.setProperty("--button-x", `${x}px`);
        btn.style.setProperty("--button-y", `${y}px`);
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.setProperty("--button-x", "0px");
        btn.style.setProperty("--button-y", "0px");
      });
    });
  })();

  /* ========== НАВИГАЦИЯ ========== */
  function getHeaderHeight() {
    return header ? header.offsetHeight : 0;
  }

  function scrollToSection(target) {
    if (!target) return;
    const targetPosition = target.getBoundingClientRect().top + window.scrollY - getHeaderHeight() - 10;
    window.scrollTo({ top: Math.max(0, targetPosition), behavior: "smooth" });
  }

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href === "#") return;
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      event.preventDefault();
      scrollToSection(target);

      if (nav) {
        nav.querySelectorAll("a").forEach(a => a.classList.remove("active"));
        link.classList.add("active");
      }
    });
  });

  /* ========== МОБИЛЬНОЕ МЕНЮ ========== */
  if (menuToggle && nav) {
    menuToggle.addEventListener("click", () => {
      nav.classList.toggle("open");
      menuToggle.classList.toggle("active");
      menuToggle.setAttribute("aria-expanded", nav.classList.contains("open"));
    });

    document.querySelectorAll(".nav a").forEach(link => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ========== АКТИВНЫЙ РАЗДЕЛ ========== */
  const navLinks = nav ? [...nav.querySelectorAll('a[href^="#"]')] : [];
  const sections = navLinks
    .map(link => document.getElementById(link.getAttribute("href").slice(1)))
    .filter(Boolean);

  function updateActiveNav() {
    if (!sections.length) return;

    const scrollPos = window.scrollY + getHeaderHeight() + 120;
    let currentSection = sections[0];

    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentSection = section;
      }
    }

    if ((window.innerHeight + window.scrollY) >= document.body.offsetHeight - 80) {
      currentSection = sections[sections.length - 1];
    }

    navLinks.forEach(link => {
      const isActive = link.getAttribute("href") === `#${currentSection.id}`;
      link.classList.toggle("active", isActive);
    });
  }

  window.addEventListener("scroll", updateActiveNav, { passive: true });
  window.addEventListener("resize", updateActiveNav);
  updateActiveNav();

  /* ========== REVEAL ========== */
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry, index) => {
        if (entry.isIntersecting) {
          setTimeout(() => entry.target.classList.add("visible"), index * 70);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add("visible"));
  }

  /* ========== 3D TILT ТЕХНОЛОГИИ ========== */
  document.querySelectorAll(".technology-card").forEach(card => {
    card.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -8;
      const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 8;
      card.style.setProperty("--tilt-x", `${rotateX}deg`);
      card.style.setProperty("--tilt-y", `${rotateY}deg`);
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--tilt-x", "0deg");
      card.style.setProperty("--tilt-y", "0deg");
    });
  });

  /* ========== ПАРАЛЛАКС ФОРМ ========== */
  const shapes = document.querySelectorAll(".shape");
  window.addEventListener("pointermove", (e) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 2;
    const y = (e.clientY / window.innerHeight - 0.5) * 2;
    shapes.forEach((shape, i) => {
      const speed = (i + 1) * 5;
      shape.style.transform = `translate(${x * speed}px, ${y * speed}px)`;
    });
  }, { passive: true });

  /* ========== МОДАЛКА ФОТО ========== */
  const modal = document.getElementById("photoModal");
  const modalImage = document.getElementById("modalImage");
  const closeButton = document.getElementById("photoModalClose");
  const overlay = modal ? modal.querySelector(".photo-modal__overlay") : null;
  let previousOverflow = "";

  function openPhoto(path) {
    if (!modal || !modalImage || !path) return;
    modalImage.src = path;
    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
    previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }

  function closePhoto() {
    if (!modal || !modalImage || !modal.classList.contains("active")) return;
    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = previousOverflow;
    setTimeout(() => {
      if (!modal.classList.contains("active")) modalImage.src = "";
    }, 350);
  }

  document.querySelectorAll(".timeline-item[data-photo], .chapter-photo-btn").forEach((item) => {
    item.addEventListener("click", (e) => {
      e.preventDefault();
      const photo = item.dataset.photo || item.getAttribute("data-photo");
      if (photo) openPhoto(photo);
    });
  });

  if (closeButton) closeButton.addEventListener("click", closePhoto);
  if (overlay) overlay.addEventListener("click", closePhoto);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closePhoto();
  });

  /* ========== СЛАЙДЕР ========== */
  const slider = document.getElementById("comparisonSlider");
  const wireframeLayer = document.getElementById("wireframeLayer");
  const sliderHandle = document.getElementById("sliderHandle");

  if (slider && wireframeLayer && sliderHandle) {
    let isDragging = false;

    const updateSlider = (clientX) => {
      const rect = slider.getBoundingClientRect();
      let percentage = ((clientX - rect.left) / rect.width) * 100;
      percentage = Math.max(2, Math.min(98, percentage));
      wireframeLayer.style.width = `${percentage}%`;
      sliderHandle.style.left = `${percentage}%`;
    };

    slider.addEventListener("mousedown", (e) => {
      isDragging = true;
      updateSlider(e.clientX);
      e.preventDefault();
    });

    window.addEventListener("mousemove", (e) => {
      if (isDragging) updateSlider(e.clientX);
    });

    window.addEventListener("mouseup", () => isDragging = false);

    slider.addEventListener("touchstart", (e) => {
      isDragging = true;
      updateSlider(e.touches[0].clientX);
    }, { passive: true });

    window.addEventListener("touchmove", (e) => {
      if (isDragging) {
        updateSlider(e.touches[0].clientX);
        e.preventDefault();
      }
    }, { passive: false });

    window.addEventListener("touchend", () => isDragging = false);

    wireframeLayer.style.width = "50%";
    sliderHandle.style.left = "50%";
  }

  /* ========== 3D БЕЙДЖ ========== */
  const badgeCard = document.getElementById("badgeCard");
  if (badgeCard) {
    let rotateX = 4, rotateY = -12, targetX = 4, targetY = -12;
    let isDragging = false, isIdle = true, idleTimer = null;
    let lastPointerX = 0, lastPointerY = 0, velocityX = 0, velocityY = 0, rafId = null;

    function applyTransform() {
      badgeCard.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    }

    function startIdle() {
      if (isIdle) return;
      isIdle = true;
      badgeCard.classList.add("is-idle");
      badgeCard.style.transform = "";
    }

    function stopIdle() {
      if (!isIdle) return;
      isIdle = false;
      badgeCard.classList.remove("is-idle");
      targetX = rotateX;
      targetY = rotateY;
      applyTransform();
    }

    function scheduleIdle() {
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        if (!isDragging) startIdle();
      }, 2500);
    }

    badgeCard.classList.add("is-idle");

    badgeCard.addEventListener("pointerdown", (e) => {
      isDragging = true;
      stopIdle();
      clearTimeout(idleTimer);
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
      velocityX = 0;
      velocityY = 0;
      badgeCard.setPointerCapture(e.pointerId);
      badgeCard.style.transition = "none";
    });

    badgeCard.addEventListener("pointermove", (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastPointerX;
      const dy = e.clientY - lastPointerY;
      velocityY = dx * 0.6;
      velocityX = -dy * 0.4;
      targetY += velocityY;
      targetX += velocityX;
      targetX = Math.max(-60, Math.min(60, targetX));
      rotateX = targetX;
      rotateY = targetY;
      applyTransform();
      lastPointerX = e.clientX;
      lastPointerY = e.clientY;
    });

    function endDrag() {
      if (!isDragging) return;
      isDragging = false;
      badgeCard.style.transition = "transform 0.15s ease-out";

      function inertia() {
        if (isDragging) return;
        if (Math.abs(velocityX) < 0.05 && Math.abs(velocityY) < 0.05) {
          scheduleIdle();
          return;
        }
        velocityX *= 0.92;
        velocityY *= 0.92;
        targetX += velocityX;
        targetY += velocityY;
        targetX = Math.max(-60, Math.min(60, targetX));
        rotateX = targetX;
        rotateY = targetY;
        applyTransform();
        rafId = requestAnimationFrame(inertia);
      }
      cancelAnimationFrame(rafId);
      inertia();
    }

    badgeCard.addEventListener("pointerup", endDrag);
    badgeCard.addEventListener("pointercancel", endDrag);
    badgeCard.addEventListener("lostpointercapture", endDrag);

    badgeCard.addEventListener("dblclick", () => {
      cancelAnimationFrame(rafId);
      isDragging = false;
      targetX = 4;
      targetY = -12;
      rotateX = 4;
      rotateY = -12;
      badgeCard.style.transition = "transform 0.8s cubic-bezier(0.16, 1, 0.3, 1)";
      applyTransform();
      setTimeout(() => {
        badgeCard.style.transition = "";
        startIdle();
      }, 800);
    });

    badgeCard.addEventListener("pointerenter", () => { if (!isDragging) stopIdle(); });
    badgeCard.addEventListener("pointerleave", () => { if (!isDragging) scheduleIdle(); });
  }

  /* ========== ФОРМА КОНТАКТОВ ========== */
  const contactFormCard = document.querySelector(".contact-form-section");
  const contactForm = document.getElementById("contact-form");
  const submitButton = contactForm ? contactForm.querySelector(".form-submit") : null;
  const formStatus = document.getElementById("form-status");
  const FORM_ID = "qyl7i06v791";

  if (contactFormCard) {
    contactFormCard.addEventListener("pointermove", (e) => {
      const rect = contactFormCard.getBoundingClientRect();
      contactFormCard.style.setProperty("--mouse-x", `${e.clientX - rect.left}px`);
      contactFormCard.style.setProperty("--mouse-y", `${e.clientY - rect.top}px`);
    });
  }

  if (contactForm && submitButton && formStatus) {
    const buttonText = submitButton.querySelector("span:first-child");
    const originalButtonText = buttonText ? buttonText.textContent : "Отправить сообщение";

    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      if (typeof Forminit === "undefined") {
        formStatus.textContent = "Не удалось загрузить сервис отправки.";
        formStatus.className = "form-status is-error";
        return;
      }

      submitButton.disabled = true;
      if (buttonText) buttonText.textContent = "Отправляем...";
      formStatus.textContent = "Сообщение отправляется...";
      formStatus.className = "form-status is-loading";

      try {
        const forminit = new Forminit();
        const formData = new FormData(contactForm);
        const { error } = await forminit.submit(FORM_ID, formData);
        if (error) throw new Error(error.message || "Ошибка отправки");

        formStatus.innerHTML = `
          <span class="success-icon">✓</span>
          <span class="success-title">Сообщение отправлено!</span>
          <span class="success-text">Спасибо, я скоро отвечу.</span>
        `;
        formStatus.className = "form-status is-success";
        contactForm.reset();
        if (buttonText) buttonText.textContent = "Отправлено";
        submitButton.classList.add("is-success");

        showWowToast("Сообщение отправлено!", "Я скоро свяжусь с тобой ✳");
        launchElegantSuccess();
      } catch (err) {
        formStatus.textContent = err.message || "Что-то пошло не так";
        formStatus.className = "form-status is-error";
        submitButton.disabled = false;
        if (buttonText) buttonText.textContent = originalButtonText;
      }
    });
  }

  /* ========== ОТЗЫВЫ ========== */
  const SUPABASE_URL = "https://hyvftlliayjgvcbkjdyc.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_8bLmBsS95ZgteW_jxPhlNQ_iaYlm5oM";

  let supabaseClient = null;
  if (window.supabase && SUPABASE_ANON_KEY && !SUPABASE_ANON_KEY.includes("PASTE")) {
    supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }

  const reviewsTrack = document.getElementById("reviewsTrack");
  const reviewPrev = document.getElementById("reviewPrev");
  const reviewNext = document.getElementById("reviewNext");
  const reviewsDots = document.getElementById("reviewsDots");
  const reviewsNote = document.getElementById("reviewsNote");
  const reviewForm = document.getElementById("reviewForm");
  const reviewName = document.getElementById("reviewName");
  const reviewText = document.getElementById("reviewText");
  const reviewSubmit = document.getElementById("reviewSubmit");
  const reviewFormStatus = document.getElementById("reviewFormStatus");
  const reviewStarsWrap = document.getElementById("reviewStars");
  const reviewRatingValue = document.getElementById("reviewRatingValue");

  let reviewItems = [];
  let currentReview = 0;
  let selectedRating = 5;

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  function getVisibleReviews() {
    if (window.innerWidth <= 650) return 1;
    if (window.innerWidth <= 1000) return 2;
    return 3;
  }

  function starsHtml(rating) {
    const r = Math.max(1, Math.min(5, Number(rating) || 5));
    let html = "";
    for (let i = 1; i <= 5; i++) {
      html += `<span class="review-card-star${i <= r ? " is-active" : ""}">★</span>`;
    }
    return html;
  }

  function reviewCardHtml(review, index) {
    const name = escapeHtml(review.name || "Гость");
    const text = escapeHtml(review.text || "");
    const rating = Number(review.rating) || 5;
    const initial = (name.trim().charAt(0) || "Г").toUpperCase();
    const num = String(index + 1).padStart(2, "0");

    return `
      <article class="review-card">
        <span class="review-quote">“</span>
        <span class="review-number">REV-${num}</span>
        <div class="review-card-stars">${starsHtml(rating)}</div>
        <div class="review-empty"><p>${text}</p></div>
        <div class="review-author">
          <div class="review-avatar">${initial}</div>
          <div>
            <strong>${name}</strong>
            <span>гость сайта</span>
          </div>
        </div>
      </article>`;
  }

  function placeholderCardHtml() {
    return `
      <article class="review-card">
        <span class="review-quote">“</span>
        <span class="review-number">REV-??</span>
        <div class="review-empty">
          <div class="review-empty-icon">✦</div>
          <h3>Пока пусто</h3>
          <p>Стань первым, кто оставит отзыв.</p>
        </div>
        <div class="review-author">
          <div class="review-avatar">?</div>
          <div><strong>Ты?</strong><span>первый гость</span></div>
        </div>
      </article>`;
  }

  function buildDots() {
    if (!reviewsDots || !reviewsTrack) return;
    const visible = getVisibleReviews();
    const count = reviewsTrack.querySelectorAll(".review-card").length;
    const pages = Math.max(1, Math.ceil(count / visible));
    reviewsDots.innerHTML = "";

    for (let i = 0; i < pages; i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "review-dot";
      dot.addEventListener("click", () => {
        currentReview = i;
        updateReviews();
      });
      reviewsDots.appendChild(dot);
    }
  }

  function updateReviews() {
    if (!reviewsTrack) return;
    const cards = [...reviewsTrack.querySelectorAll(".review-card")];
    if (!cards.length) return;

    const visible = getVisibleReviews();
    const totalPages = Math.max(1, Math.ceil(cards.length / visible));
    currentReview = Math.max(0, Math.min(currentReview, totalPages - 1));

    const cardWidth = cards[0].getBoundingClientRect().width;
    const gap = parseFloat(getComputedStyle(reviewsTrack).gap) || 0;
    const offset = currentReview * visible * (cardWidth + gap);
    reviewsTrack.style.transform = `translateX(-${offset}px)`;

    if (reviewPrev) reviewPrev.disabled = currentReview === 0;
    if (reviewNext) reviewNext.disabled = currentReview === totalPages - 1;

    if (reviewsDots) {
      [...reviewsDots.children].forEach((dot, i) => {
        dot.classList.toggle("active", i === currentReview);
      });
    }
  }

  function renderReviews() {
    if (!reviewsTrack) return;
    reviewsTrack.innerHTML = reviewItems.length
      ? reviewItems.map((r, i) => reviewCardHtml(r, i)).join("")
      : placeholderCardHtml() + placeholderCardHtml() + placeholderCardHtml();
    buildDots();
    updateReviews();
  }

  async function loadReviews() {
    if (!reviewsTrack) return;
    if (!supabaseClient) {
      if (reviewsNote) reviewsNote.textContent = "Отзывы пока не подключены.";
      renderReviews();
      return;
    }

    const { data, error } = await supabaseClient
      .from("reviews")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      if (reviewsNote) reviewsNote.textContent = "Не удалось загрузить отзывы.";
      renderReviews();
      return;
    }

    reviewItems = (data || []).map(r => ({
      id: r.id,
      name: r.name || "Гость",
      text: r.text || "",
      rating: Number(r.rating) || 5
    }));

    renderReviews();
    if (reviewsNote) {
      reviewsNote.textContent = reviewItems.length
        ? `Всего отзывов: ${reviewItems.length}`
        : "Отзывов пока нет — стань первым!";
    }
  }

  function setReviewFormStatus(message, type) {
    if (!reviewFormStatus) return;
    reviewFormStatus.textContent = message;
    reviewFormStatus.className = `review-form-status${type ? ` is-${type}` : ""}`;
  }

  function initRatingStars() {
    if (!reviewStarsWrap || !reviewRatingValue) return;
    const stars = [...reviewStarsWrap.querySelectorAll(".review-star")];

    function setRating(value) {
      selectedRating = Number(value);
      reviewRatingValue.value = String(selectedRating);
      stars.forEach(star => {
        star.classList.toggle("is-active", Number(star.dataset.value) <= selectedRating);
      });
    }

    setRating(selectedRating);

    stars.forEach(star => {
      star.addEventListener("click", () => setRating(Number(star.dataset.value)));
      star.addEventListener("mouseenter", () => {
        const val = Number(star.dataset.value);
        stars.forEach(s => s.classList.toggle("is-hover", Number(s.dataset.value) <= val));
      });
    });

    reviewStarsWrap.addEventListener("mouseleave", () => {
      stars.forEach(s => s.classList.remove("is-hover"));
    });
  }

  initRatingStars();

  async function handleReviewSubmit(e) {
    e.preventDefault();
    if (!supabaseClient) {
      setReviewFormStatus("Отзывы не подключены.", "error");
      return;
    }

    const name = reviewName?.value.trim() || "";
    const text = reviewText?.value.trim() || "";
    const rating = Number(reviewRatingValue?.value || selectedRating) || 5;

    if (name.length < 2 || text.length < 3) {
      setReviewFormStatus("Заполни имя и текст отзыва.", "error");
      return;
    }

    if (reviewSubmit) {
      reviewSubmit.disabled = true;
      const label = reviewSubmit.querySelector("span:first-child");
      if (label) label.textContent = "Отправляем...";
    }

    setReviewFormStatus("Публикуем отзыв...", "");

    const { error } = await supabaseClient.from("reviews").insert({ name, text, rating });

    if (reviewSubmit) {
      reviewSubmit.disabled = false;
      const label = reviewSubmit.querySelector("span:first-child");
      if (label) label.textContent = "Оставить отзыв";
    }

    if (error) {
      setReviewFormStatus("Не получилось опубликовать.", "error");
      return;
    }

    await loadReviews();
    currentReview = 0;
    updateReviews();

    if (reviewForm) reviewForm.reset();
    selectedRating = 5;
    if (reviewRatingValue) reviewRatingValue.value = "5";
    initRatingStars();

    setReviewFormStatus("Спасибо! Твой отзыв уже на сайте ✳", "success");
    showWowToast("Отзыв опубликован!", "Твой голос теперь на сайте ✳");
    launchElegantSuccess();
  }

  if (reviewsTrack) {
    if (reviewPrev) reviewPrev.addEventListener("click", () => { currentReview--; updateReviews(); });
    if (reviewNext) reviewNext.addEventListener("click", () => { currentReview++; updateReviews(); });
    window.addEventListener("resize", () => { buildDots(); updateReviews(); });
    if (reviewForm) reviewForm.addEventListener("submit", handleReviewSubmit);
    renderReviews();
    loadReviews();
  }

  /* ========== ТОСТ + УСПЕХ ========== */
  const wowToast = document.getElementById("wowToast");
  const wowToastTitle = document.getElementById("wowToastTitle");
  const wowToastText = document.getElementById("wowToastText");
  let toastTimer = null;

  function showWowToast(title, text) {
    if (!wowToast) return;
    if (wowToastTitle) wowToastTitle.textContent = title;
    if (wowToastText) wowToastText.textContent = text;
    wowToast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => wowToast.classList.remove("is-visible"), 3600);
  }

  function launchElegantSuccess() {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;

    for (let i = 0; i < 3; i++) {
      const ring = document.createElement("div");
      ring.className = "success-ring";
      ring.style.cssText = `left:${centerX}px;top:${centerY}px;width:20px;height:20px;`;
      document.body.appendChild(ring);

      ring.animate([
        { transform: "translate(-50%, -50%) scale(0)", opacity: 0.7 },
        { transform: "translate(-50%, -50%) scale(16)", opacity: 0 }
      ], {
        duration: 1300 + i * 180,
        delay: i * 100,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards"
      }).onfinish = () => ring.remove();
    }

    const symbols = ["✳", "✦", "·", "○", "✧"];
    const colors = ["#ffffff", "#e0e0e0", "#a0a0a0", "#4ade80"];

    for (let i = 0; i < 24; i++) {
      const el = document.createElement("span");
      el.textContent = symbols[Math.floor(Math.random() * symbols.length)];
      el.style.cssText = `
        position:fixed; left:${centerX}px; top:${centerY}px;
        font-size:${11 + Math.random() * 14}px;
        color:${colors[Math.floor(Math.random() * colors.length)]};
        pointer-events:none; z-index:9999; transform:translate(-50%,-50%);
      `;
      document.body.appendChild(el);

      const angle = (Math.PI * 2 * i) / 24 + Math.random() * 0.4;
      const dist = 100 + Math.random() * 180;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist;

      el.animate([
        { transform: "translate(-50%, -50%) scale(0.2)", opacity: 1 },
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1)`, opacity: 0.9, offset: 0.6 },
        { transform: `translate(calc(-50% + ${dx*1.2}px), calc(-50% + ${dy*1.3 + 60}px)) scale(0.5)`, opacity: 0 }
      ], {
        duration: 1100 + Math.random() * 500,
        easing: "cubic-bezier(0.16, 1, 0.3, 1)",
        fill: "forwards"
      }).onfinish = () => el.remove();
    }
  }
});