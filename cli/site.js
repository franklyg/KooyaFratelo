(function () {
  function bindUI() {
    document.addEventListener("click", function (e) {
      var tab = e.target.closest("[data-tabs] .tab");
      if (tab) {
        var tabsRoot = tab.closest("[data-tabs]");
        var tabs = tabsRoot.querySelectorAll(".tab");
        var panels = tabsRoot.querySelectorAll("[data-panel]");
        var i = Array.prototype.indexOf.call(tabs, tab);
        tabs.forEach(function (t) { t.classList.remove("is-on"); });
        panels.forEach(function (p) { p.hidden = true; });
        tab.classList.add("is-on");
        if (panels[i]) panels[i].hidden = false;
        return;
      }

      var accBtn = e.target.closest(".acc-item > button");
      if (accBtn) {
        var item = accBtn.parentElement;
        var open = item.classList.contains("open");
        item.parentElement.querySelectorAll(".acc-item").forEach(function (el) { el.classList.remove("open"); });
        if (!open) item.classList.add("open");
        return;
      }

      var toggleBtn = e.target.closest("[data-toggle] button");
      if (toggleBtn) {
        var toggleRoot = toggleBtn.closest("[data-toggle]");
        toggleRoot.querySelectorAll("button").forEach(function (b) { b.classList.remove("is-on"); });
        toggleBtn.classList.add("is-on");
        var monthly = toggleBtn.getAttribute("data-mode") === "mo";
        var priceRoot = toggleRoot.parentElement;
        if (priceRoot) {
          priceRoot.querySelectorAll("[data-price]").forEach(function (el) {
            el.textContent = monthly ? el.getAttribute("data-mo") : el.getAttribute("data-yr");
          });
        }
        return;
      }

      var dismiss = e.target.closest("[data-dismiss]");
      if (dismiss) {
        var banner = dismiss.closest("[data-banner]");
        if (banner) banner.style.display = "none";
        return;
      }

      var navToggle = e.target.closest("[data-nav-toggle]");
      if (navToggle) {
        var navRoot = navToggle.closest("[data-code]") || navToggle.closest("nav") || navToggle.parentElement;
        var links = navRoot.querySelector(".nav-links-mobile");
        if (!links && navRoot.parentElement) links = navRoot.parentElement.querySelector(".nav-links-mobile");
        if (!links) links = document.querySelector(".nav-links-mobile");
        if (links) {
          links.hidden = !links.hidden;
          navToggle.setAttribute("aria-expanded", links.hidden ? "false" : "true");
        }
        return;
      }

      var npsBtn = e.target.closest(".nps button");
      if (npsBtn) {
        npsBtn.type = "button";
        npsBtn.parentElement.querySelectorAll("button").forEach(function (b) { b.classList.remove("is-on"); });
        npsBtn.classList.add("is-on");
        return;
      }

      var chip = e.target.closest(".chip");
      if (chip) {
        var group = chip.parentElement;
        var exclusive = false;
        group.querySelectorAll(".chip").forEach(function (c) {
          if (c.textContent.trim() === "All") exclusive = true;
        });
        if (exclusive) {
          group.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("is-on"); });
          chip.classList.add("is-on");
        } else {
          chip.classList.toggle("is-on");
        }
        return;
      }

      var swatch = e.target.closest(".swatch");
      if (swatch) {
        swatch.parentElement.querySelectorAll(".swatch").forEach(function (s) { s.classList.remove("is-on"); });
        swatch.classList.add("is-on");
        return;
      }

      var play = e.target.closest(".play-btn");
      if (play) {
        play.classList.toggle("is-on");
        play.setAttribute("aria-pressed", play.classList.contains("is-on") ? "true" : "false");
        return;
      }

      var switchBtn = e.target.closest("[data-switch]");
      if (switchBtn) {
        var turningOn = switchBtn.textContent.trim() === "Off";
        switchBtn.textContent = turningOn ? "On" : "Off";
        switchBtn.classList.toggle("btn--ghost", !turningOn);
        return;
      }

      var pagerItem = e.target.closest(".pager a, .pager span");
      if (pagerItem) {
        e.preventDefault();
        var label = pagerItem.textContent.trim();
        if (/^\d+$/.test(label)) {
          pagerItem.parentElement.querySelectorAll("a, span").forEach(function (el) {
            if (/^\d+$/.test(el.textContent.trim())) el.classList.remove("on");
          });
          pagerItem.classList.add("on");
        }
        return;
      }

      var megaTrigger = e.target.closest("[data-mega-trigger]");
      if (megaTrigger) {
        e.preventDefault();
        var mega = megaTrigger.closest(".nav-mega");
        if (mega) mega.classList.toggle("is-open");
        return;
      }

      if (!e.target.closest(".nav-mega")) {
        document.querySelectorAll(".nav-mega.is-open").forEach(function (el) { el.classList.remove("is-open"); });
      }

      var hashLink = e.target.closest('a[href="#"]');
      if (hashLink) e.preventDefault();
    });

    document.addEventListener("submit", function (e) {
      e.preventDefault();
    });
  }

  function reveal(el) {
    el.classList.add("is-in");
  }

  function inView(el) {
    var r = el.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight || 0;
    return r.bottom > 24 && r.top < vh - 24;
  }

  function animate() {
    var nodes = Array.prototype.slice.call(document.querySelectorAll("[data-animate]"));
    if (!nodes.length) return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach(reveal);
      return;
    }
    function check() {
      nodes.forEach(function (n) {
        if (!n.classList.contains("is-in") && inView(n)) reveal(n);
      });
    }
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          reveal(entry.target);
          io.unobserve(entry.target);
        });
      }, { threshold: 0.05, rootMargin: "0px 0px -4% 0px" });
      nodes.forEach(function (n) { io.observe(n); });
    }
    check();
    setTimeout(check, 60);
    setTimeout(check, 240);
    window.addEventListener("scroll", check, { passive: true });
    document.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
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
