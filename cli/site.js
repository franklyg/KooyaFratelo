(function () {
  function bindUI() {
    document.querySelectorAll("[data-tabs]").forEach(function (root) {
      var tabs = root.querySelectorAll(".tab");
      var panels = root.querySelectorAll("[data-panel]");
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () {
          tabs.forEach(function (t) { t.classList.remove("is-on"); });
          panels.forEach(function (p) { p.hidden = true; });
          tab.classList.add("is-on");
          if (panels[i]) panels[i].hidden = false;
        });
      });
    });

    document.querySelectorAll(".acc-item button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var item = btn.parentElement;
        var open = item.classList.contains("open");
        item.parentElement.querySelectorAll(".acc-item").forEach(function (el) { el.classList.remove("open"); });
        if (!open) item.classList.add("open");
      });
    });

    document.querySelectorAll("[data-toggle]").forEach(function (root) {
      root.querySelectorAll("button").forEach(function (btn) {
        btn.addEventListener("click", function () {
          root.querySelectorAll("button").forEach(function (b) { b.classList.remove("is-on"); });
          btn.classList.add("is-on");
          var monthly = btn.getAttribute("data-mode") === "mo";
          root.parentElement.querySelectorAll("[data-price]").forEach(function (el) {
            el.textContent = monthly ? el.getAttribute("data-mo") : el.getAttribute("data-yr");
          });
        });
      });
    });

    document.querySelectorAll("[data-dismiss]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.closest("[data-banner]");
        if (target) target.style.display = "none";
      });
    });

    document.querySelectorAll("[data-nav-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var root = btn.closest("nav") || btn.closest("[data-code]") || btn.parentElement;
        var links = root.parentElement && root.parentElement.querySelector(".nav-links-mobile");
        if (!links) links = document.querySelector(".nav-links-mobile");
        if (links) links.hidden = !links.hidden;
      });
    });

    document.querySelectorAll(".nps button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.parentElement.querySelectorAll("button").forEach(function (b) { b.classList.remove("is-on"); });
        btn.classList.add("is-on");
      });
    });
  }

  function animate() {
    var nodes = document.querySelectorAll("[data-animate]");
    if (!nodes.length) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    nodes.forEach(function (n) { io.observe(n); });
  }

  function loadSwiper() {
    if (!document.querySelector("[data-swiper]")) return Promise.resolve(false);
    if (window.Swiper) return Promise.resolve(true);
    return new Promise(function (resolve, reject) {
      var link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css";
      document.head.appendChild(link);
      var script = document.createElement("script");
      script.src = "https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js";
      script.onload = function () { resolve(true); };
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  function swiperNav(el, opts) {
    if (opts.pagination === true) {
      opts.pagination = { el: el.querySelector(".swiper-pagination"), clickable: true };
    } else if (opts.pagination && opts.pagination.type && !opts.pagination.el) {
      opts.pagination.el = el.querySelector(".swiper-pagination");
    }
    if (opts.navigation === true) {
      opts.navigation = {
        nextEl: el.querySelector(".swiper-button-next"),
        prevEl: el.querySelector(".swiper-button-prev")
      };
    }
    return opts;
  }

  function initSwipers() {
    loadSwiper().then(function (ok) {
      if (!ok || !window.Swiper) return;
      var presets = {
        "hero-fade": { effect: "fade", fadeEffect: { crossFade: true }, loop: true, speed: 850, autoplay: { delay: 4200, disableOnInteraction: false }, pagination: true, navigation: true },
        cards: { slidesPerView: 1.15, spaceBetween: 16, loop: true, navigation: true, pagination: true, breakpoints: { 720: { slidesPerView: 2.15, spaceBetween: 18 }, 1100: { slidesPerView: 3.1, spaceBetween: 20 } } },
        quotes: { effect: "fade", fadeEffect: { crossFade: true }, loop: true, autoplay: { delay: 5200, disableOnInteraction: false }, pagination: true, navigation: true },
        products: { slidesPerView: 1.2, spaceBetween: 16, navigation: true, breakpoints: { 640: { slidesPerView: 2 }, 980: { slidesPerView: 3 }, 1200: { slidesPerView: 4 } } },
        coverflow: { effect: "coverflow", grabCursor: true, centeredSlides: true, slidesPerView: "auto", loop: true, navigation: true, coverflowEffect: { rotate: 10, stretch: 0, depth: 140, modifier: 1.35, slideShadows: false } },
        auto: { slidesPerView: 1, loop: true, speed: 900, autoplay: { delay: 2800, disableOnInteraction: false }, pagination: true },
        split: { effect: "fade", fadeEffect: { crossFade: true }, loop: true, navigation: true, pagination: { type: "fraction" } },
        vertical: { direction: "vertical", loop: true, pagination: true, mousewheel: true, autoplay: { delay: 3400, disableOnInteraction: false } },
        progress: { loop: true, autoplay: { delay: 4000, disableOnInteraction: false }, pagination: { type: "progressbar" }, navigation: true }
      };
      document.querySelectorAll("[data-swiper]").forEach(function (el) {
        if (el.swiper) return;
        var type = el.getAttribute("data-swiper");
        if (type === "thumbs") {
          var thumbsEl = document.querySelector(el.getAttribute("data-thumbs"));
          if (!thumbsEl) return;
          var thumbs = new window.Swiper(thumbsEl, { spaceBetween: 8, slidesPerView: 4, watchSlidesProgress: true, breakpoints: { 720: { slidesPerView: 5 } } });
          new window.Swiper(el, {
            spaceBetween: 0,
            navigation: { nextEl: el.querySelector(".swiper-button-next"), prevEl: el.querySelector(".swiper-button-prev") },
            thumbs: { swiper: thumbs }
          });
          return;
        }
        var opts = Object.assign({}, presets[type] || { navigation: true, pagination: true, loop: true });
        new window.Swiper(el, swiperNav(el, opts));
      });
    });
  }

  function boot() {
    if (window.koyaInjectIcons) koyaInjectIcons();
    bindUI();
    initSwipers();
    animate();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
