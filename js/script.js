document.addEventListener("DOMContentLoaded", () => {
  initProjectKickerBackLinks();
  initLightbox();
  initContactForm();
  initCarousel();
  initEmbedScrollLock();
});

function initProjectKickerBackLinks() {
  const kickers = Array.from(document.querySelectorAll(".project-kicker"));
  if (!kickers.length) return;

  const categoryRouteMap = {
    "creative coding": "../creative-coding.html",
    "web projects": "../web-projects.html",
    "electronic art": "../electronic-art.html",
    "experimental media": "../experimental-media.html",
    archive: "../archive.html",
  };

  kickers.forEach((kicker) => {
    if (kicker.querySelector("a")) return;

    const raw = kicker.textContent || "";
    const category = raw.trim().replace(/\s+/g, " ");
    if (!category) return;

    const href = categoryRouteMap[category.toLowerCase()];
    if (!href) return;

    const link = document.createElement("a");
    link.className = "project-kicker-link";
    link.href = href;
    link.textContent = `← ${category}`;

    kicker.textContent = "";
    kicker.appendChild(link);
  });
}

function initLightbox() {
  const images = Array.from(
    document.querySelectorAll(
      ".media-frame img, .media-row img, .process-item img",
    ),
  );

  if (!images.length) return;

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox-overlay";
  lightbox.innerHTML = `
    <span class="lightbox-close">&times;</span>
    <img src="" alt="">
  `;
  document.body.appendChild(lightbox);

  const lightboxImg = lightbox.querySelector("img");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  let currentIndex = 0;

  const setImage = (index) => {
    lightboxImg.src = images[index].src;
    lightboxImg.alt = images[index].alt || "";
  };

  const openLightbox = (index) => {
    currentIndex = index;
    setImage(currentIndex);
    lightbox.classList.add("active");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("active");
    document.body.style.overflow = "";
  };

  const showNext = () => {
    currentIndex = (currentIndex + 1) % images.length;
    setImage(currentIndex);
  };

  const showPrev = () => {
    currentIndex = (currentIndex - 1 + images.length) % images.length;
    setImage(currentIndex);
  };

  images.forEach((img, index) => {
    img.classList.add("lightbox-trigger");
    img.addEventListener("click", () => openLightbox(index));
  });

  closeBtn.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("active")) return;

    if (e.key === "Escape") closeLightbox();
    else if (e.key === "ArrowRight") showNext();
    else if (e.key === "ArrowLeft") showPrev();
  });
}

function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  if (!form || !status) return;

  const submitBtn = form.querySelector('button[type="submit"]');

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (submitBtn) submitBtn.disabled = true;

    try {
      const response = await fetch(form.action, {
        method: form.method,
        body: new FormData(form),
        headers: { Accept: "application/json" },
      });

      if (response.ok) {
        form.reset();
        status.textContent = "Thanks! Your message has been sent.";
        status.hidden = false;
        status.scrollIntoView({ behavior: "smooth", block: "nearest" });
      } else {
        status.textContent = "Something went wrong. Please try again.";
        status.hidden = false;
      }
    } catch (error) {
      status.textContent =
        "Network error. Please check your connection and try again.";
      status.hidden = false;
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}

function initCarousel() {
  const carousels = document.querySelectorAll("[data-carousel]");
  if (!carousels.length) return;

  carousels.forEach((carousel) => {
    const slides = Array.from(carousel.querySelectorAll(".carousel-slide"));
    const counter = carousel.querySelector("[data-carousel-counter]");
    const prevBtn = carousel.querySelector("[data-carousel-prev]");
    const nextBtn = carousel.querySelector("[data-carousel-next]");

    if (!slides.length || !prevBtn || !nextBtn) return;

    let current = Math.max(
      0,
      slides.findIndex((slide) => slide.classList.contains("active")),
    );
    if (!slides[current]) current = 0;

    const updateCounter = () => {
      if (counter) counter.textContent = `${current + 1} / ${slides.length}`;
    };

    const reloadSlideIframe = (slide) => {
      const iframe = slide.querySelector("iframe");
      if (iframe) iframe.src = iframe.src;
    };

    const goTo = (index) => {
      reloadSlideIframe(slides[current]);
      slides[current].classList.remove("active");
      current = (index + slides.length) % slides.length;
      slides[current].classList.add("active");
      updateCounter();
    };

    updateCounter();
    prevBtn.addEventListener("click", () => goTo(current - 1));
    nextBtn.addEventListener("click", () => goTo(current + 1));
  });
}

function initEmbedScrollLock() {
  const lockFrames = Array.from(
    document.querySelectorAll(".embed-frame[data-lock-scroll]"),
  );
  if (!lockFrames.length) return;

  let activeFrame = null;

  const setActiveFrame = (frame) => {
    activeFrame = frame;
  };

  lockFrames.forEach((frame) => {
    frame.addEventListener("mouseenter", () => setActiveFrame(frame));
    frame.addEventListener("mouseleave", () => setActiveFrame(null));
    frame.addEventListener("pointerdown", () => setActiveFrame(frame));
  });

  const scrollKeys = new Set([
    " ",
    "ArrowUp",
    "ArrowDown",
    "ArrowLeft",
    "ArrowRight",
    "PageUp",
    "PageDown",
    "Home",
    "End",
  ]);

  const shouldBlock = () => Boolean(activeFrame);

  document.addEventListener(
    "keydown",
    (e) => {
      if (!shouldBlock() || !scrollKeys.has(e.key)) return;
      e.preventDefault();
      e.stopPropagation();
    },
    { capture: true },
  );

  window.addEventListener(
    "wheel",
    (e) => {
      if (!shouldBlock()) return;
      e.preventDefault();
    },
    { passive: false },
  );

  window.addEventListener(
    "touchmove",
    (e) => {
      if (!shouldBlock()) return;
      e.preventDefault();
    },
    { passive: false },
  );
}
