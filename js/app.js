(function () {
  const STYLES = [
    { id: "default", code: "STY-01", name: "Default" },
    { id: "minimal", code: "STY-02", name: "Minimalist" },
    { id: "rounded", code: "STY-03", name: "Rounded" },
    { id: "straight", code: "STY-04", name: "Straight" },
    { id: "playful", code: "STY-05", name: "Playful" }
  ];

  function styleFromQueryOrStore() {
    var q = "";
    try { q = new URLSearchParams(location.search).get("style") || ""; } catch (e) {}
    if (q) {
      var hit = STYLES.find(function (s) {
        return s.id === q.toLowerCase() || s.code.toLowerCase() === q.toLowerCase();
      });
      if (hit) return hit.id;
    }
    try { return localStorage.getItem("koya-style") || "default"; } catch (e) { return "default"; }
  }

  function activeStyle() {
    return STYLES.find(function (s) { return s.id === document.documentElement.getAttribute("data-style"); }) || STYLES[0];
  }

  function applyStyle(id, persist) {
    var style = STYLES.find(function (s) { return s.id === id; }) || STYLES[0];
    document.documentElement.setAttribute("data-style", style.id);
    if (persist !== false) {
      try { localStorage.setItem("koya-style", style.id); } catch (e) {}
    }
    document.querySelectorAll("[data-set-style]").forEach(function (btn) {
      btn.classList.toggle("is-on", btn.getAttribute("data-set-style") === style.id);
    });
  }

  applyStyle(styleFromQueryOrStore(), false);

  const PAGES = [
    { id: "index", file: "index.html", label: "Catalog", prefix: "ALL", group: "Library" },
    { id: "builder", file: "pages/00-builder.html", label: "Build a site", prefix: "ZIP", group: "Library" },
    { id: "nav", file: "pages/01-navigation.html", label: "Navigation", prefix: "NAV", count: 10, group: "Structure" },
    { id: "heroes", file: "pages/02-heroes.html", label: "Heroes", prefix: "HER", count: 12, group: "Structure" },
    { id: "features", file: "pages/03-features.html", label: "Features", prefix: "FEA", count: 10, group: "Content" },
    { id: "content", file: "pages/04-content.html", label: "Content & about", prefix: "CON", count: 10, group: "Content" },
    { id: "social", file: "pages/05-social-proof.html", label: "Social proof", prefix: "SOC", count: 10, group: "Content" },
    { id: "pricing", file: "pages/06-pricing.html", label: "Pricing & FAQ", prefix: "PRC", count: 8, group: "Convert" },
    { id: "cta", file: "pages/07-cta.html", label: "Calls to action", prefix: "CTA", count: 8, group: "Convert" },
    { id: "forms", file: "pages/08-forms.html", label: "Forms & auth", prefix: "FRM", count: 10, group: "Convert" },
    { id: "sliders", file: "pages/16-sliders.html", label: "Sliders", prefix: "SLD", count: 10, group: "Showcase" },
    { id: "media", file: "pages/09-media.html", label: "Media & gallery", prefix: "MED", count: 8, group: "Showcase" },
    { id: "team", file: "pages/10-team.html", label: "Team", prefix: "TEM", count: 6, group: "Showcase" },
    { id: "blog", file: "pages/11-blog.html", label: "Blog & editorial", prefix: "BLG", count: 8, group: "Showcase" },
    { id: "shop", file: "pages/12-shop.html", label: "Commerce", prefix: "SHP", count: 8, group: "Showcase" },
    { id: "footers", file: "pages/13-footers.html", label: "Footers", prefix: "FTR", count: 8, group: "Structure" },
    { id: "utility", file: "pages/14-utility.html", label: "Utility", prefix: "UTL", count: 12, group: "System" },
    { id: "icons", file: "pages/15-icons.html", label: "Icon library", prefix: "ICO", count: 131, group: "System" },
    { id: "email", file: "pages/17-email.html", label: "Email templates", prefix: "EML", count: 8, group: "Campaigns" }
  ];

  const SECTIONS = [
    ["NAV-01", "Sticky logo + links + CTA", "nav"],
    ["NAV-02", "Transparent overlay nav", "nav"],
    ["NAV-03", "Centered logo, split links", "nav"],
    ["NAV-04", "Mega menu", "nav"],
    ["NAV-05", "Sidebar / app nav", "nav"],
    ["NAV-06", "Minimal hamburger", "nav"],
    ["NAV-07", "Utility bar + main nav", "nav"],
    ["NAV-08", "Underline / tab nav", "nav"],
    ["NAV-09", "Search-forward nav", "nav"],
    ["NAV-10", "Breadcrumb bar", "nav"],
    ["HER-01", "Full-bleed image overlay", "heroes"],
    ["HER-02", "Split image and copy", "heroes"],
    ["HER-03", "Centered typographic", "heroes"],
    ["HER-04", "Product screenshot", "heroes"],
    ["HER-05", "Video / play hero", "heroes"],
    ["HER-06", "Gradient mesh", "heroes"],
    ["HER-07", "Editorial magazine", "heroes"],
    ["HER-08", "App download", "heroes"],
    ["HER-09", "Search-first", "heroes"],
    ["HER-10", "Stats overlay", "heroes"],
    ["HER-11", "Carousel / slider", "heroes"],
    ["HER-12", "Minimal left-aligned", "heroes"],
    ["FEA-01", "Three-column icon cards", "features"],
    ["FEA-02", "2×2 bento", "features"],
    ["FEA-03", "Alternating image / text", "features"],
    ["FEA-04", "Icon list", "features"],
    ["FEA-05", "Numbered benefits", "features"],
    ["FEA-06", "Feature tabs", "features"],
    ["FEA-07", "Highlight comparison", "features"],
    ["FEA-08", "Large bento grid", "features"],
    ["FEA-09", "Horizontal scroll cards", "features"],
    ["FEA-10", "Six-up icon grid", "features"],
    ["CON-01", "About split", "content"],
    ["CON-02", "Mission statement", "content"],
    ["CON-03", "Longform article intro", "content"],
    ["CON-04", "Pull quote", "content"],
    ["CON-05", "Timeline / history", "content"],
    ["CON-06", "How it works — 3 steps", "content"],
    ["CON-07", "Process horizontal", "content"],
    ["CON-08", "Values grid", "content"],
    ["CON-09", "Image collage", "content"],
    ["CON-10", "Founder / bio", "content"],
    ["SOC-01", "Logo cloud", "social"],
    ["SOC-02", "Logo marquee", "social"],
    ["SOC-03", "Three-column testimonials", "social"],
    ["SOC-04", "Featured quote", "social"],
    ["SOC-05", "Review cards", "social"],
    ["SOC-06", "Stats row", "social"],
    ["SOC-07", "Stats with context", "social"],
    ["SOC-08", "Awards / press", "social"],
    ["SOC-09", "Case study cards", "social"],
    ["SOC-10", "Review score bar", "social"],
    ["PRC-01", "Three-tier cards", "pricing"],
    ["PRC-02", "Monthly / annual toggle", "pricing"],
    ["PRC-03", "Comparison table", "pricing"],
    ["PRC-04", "Simple two-column", "pricing"],
    ["PRC-05", "Usage-based", "pricing"],
    ["PRC-06", "FAQ accordion", "pricing"],
    ["PRC-07", "FAQ two-column", "pricing"],
    ["PRC-08", "Guarantee band", "pricing"],
    ["CTA-01", "Full-width band", "cta"],
    ["CTA-02", "Split with form", "cta"],
    ["CTA-03", "Centered card", "cta"],
    ["CTA-04", "Newsletter", "cta"],
    ["CTA-05", "App stores", "cta"],
    ["CTA-06", "Dark immersive", "cta"],
    ["CTA-07", "Slim banner", "cta"],
    ["CTA-08", "Contact strip", "cta"],
    ["FRM-01", "Contact two-column", "forms"],
    ["FRM-02", "Contact stacked", "forms"],
    ["FRM-03", "Login", "forms"],
    ["FRM-04", "Sign up", "forms"],
    ["FRM-05", "Newsletter inline", "forms"],
    ["FRM-06", "Multi-step visual", "forms"],
    ["FRM-07", "Booking", "forms"],
    ["FRM-08", "Search + filters", "forms"],
    ["FRM-09", "File upload", "forms"],
    ["FRM-10", "NPS / survey", "forms"],
    ["SLD-01", "Fade hero slider", "sliders"],
    ["SLD-02", "Peek card carousel", "sliders"],
    ["SLD-03", "Testimonial slider", "sliders"],
    ["SLD-04", "Product carousel", "sliders"],
    ["SLD-05", "Thumbnail gallery", "sliders"],
    ["SLD-06", "Coverflow", "sliders"],
    ["SLD-07", "Autoplay lookbook", "sliders"],
    ["SLD-08", "Split copy slider", "sliders"],
    ["SLD-09", "Vertical slider", "sliders"],
    ["SLD-10", "Progress + fraction", "sliders"],
    ["MED-01", "Photo grid", "media"],
    ["MED-02", "Masonry", "media"],
    ["MED-03", "Featured + thumbs", "media"],
    ["MED-04", "Video embed", "media"],
    ["MED-05", "Before / after", "media"],
    ["MED-06", "Portfolio cards", "media"],
    ["MED-07", "Project list", "media"],
    ["MED-08", "Instagram grid", "media"],
    ["TEM-01", "Four-up cards", "team"],
    ["TEM-02", "Three-up with bios", "team"],
    ["TEM-03", "Directory rows", "team"],
    ["TEM-04", "Featured leadership", "team"],
    ["TEM-05", "Hiring CTA", "team"],
    ["TEM-06", "Advisors", "team"],
    ["BLG-01", "Featured + grid", "blog"],
    ["BLG-02", "Magazine split", "blog"],
    ["BLG-03", "Card grid", "blog"],
    ["BLG-04", "Dated list", "blog"],
    ["BLG-05", "Category chips", "blog"],
    ["BLG-06", "Article header", "blog"],
    ["BLG-07", "Related posts", "blog"],
    ["BLG-08", "Author box", "blog"],
    ["SHP-01", "Product grid", "shop"],
    ["SHP-02", "Product detail", "shop"],
    ["SHP-03", "Cart lines", "shop"],
    ["SHP-04", "Category tiles", "shop"],
    ["SHP-05", "Promo banner", "shop"],
    ["SHP-06", "Featured collection", "shop"],
    ["SHP-07", "Product reviews", "shop"],
    ["SHP-08", "Empty cart", "shop"],
    ["FTR-01", "Mega four-column", "footers"],
    ["FTR-02", "Minimal centered", "footers"],
    ["FTR-03", "Split brand + links", "footers"],
    ["FTR-04", "Newsletter footer", "footers"],
    ["FTR-05", "Dense sitemap", "footers"],
    ["FTR-06", "Legal slim", "footers"],
    ["FTR-07", "App + social", "footers"],
    ["FTR-08", "Stacked studio", "footers"],
    ["UTL-01", "Announcement bar", "utility"],
    ["UTL-02", "Cookie banner", "utility"],
    ["UTL-03", "404", "utility"],
    ["UTL-04", "Coming soon", "utility"],
    ["UTL-05", "Empty state", "utility"],
    ["UTL-06", "Modal", "utility"],
    ["UTL-07", "Toast / alert", "utility"],
    ["UTL-08", "Pagination", "utility"],
    ["UTL-09", "Breadcrumbs", "utility"],
    ["UTL-10", "Skeleton loading", "utility"],
    ["UTL-11", "Cookie preferences", "utility"],
    ["UTL-12", "Age / access overlay", "utility"],
    ["EML-01", "Welcome", "email"],
    ["EML-02", "Newsletter", "email"],
    ["EML-03", "Promotional", "email"],
    ["EML-04", "Abandoned cart", "email"],
    ["EML-05", "Order confirmation", "email"],
    ["EML-06", "Product announcement", "email"],
    ["EML-07", "Re-engagement", "email"],
    ["EML-08", "Plain transactional", "email"]
  ].map(function (row) {
    return { code: row[0], name: row[1], page: row[2] };
  });

  window.KOYA = { PAGES: PAGES, SECTIONS: SECTIONS, STYLES: STYLES };

  const inPages = document.body.getAttribute("data-root") === "pages";
  const prefix = inPages ? "../" : "";

  function hrefFor(page) {
    if (page.id === "index") return prefix + "index.html";
    return prefix + page.file;
  }

  function toast(msg) {
    var el = document.querySelector(".toast");
    if (!el) {
      el = document.createElement("div");
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove("show"); }, 1600);
  }

  function copyText(text, msg) {
    function done() { toast(msg || "Copied " + text); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(function () {
        fallback();
      });
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
      done();
    }
  }

  function renderShell() {
    var current = document.body.getAttribute("data-page") || "index";
    var bar = document.getElementById("lib-bar");
    var side = document.getElementById("lib-side");
    if (!bar || !side) return;

    bar.innerHTML =
      '<div class="lib-bar-row">' +
      '<div class="lib-brand"><button class="btn btn--sm btn--ghost menu-btn" data-menu aria-label="Menu">' +
      koyaIcon("menu") + "</button>" +
      '<a href="' + prefix + 'index.html" class="row"><span class="lib-mark">K</span><span>KooyaFratelo Library</span></a></div>' +
      '<form class="lib-search" data-lib-search><span>' + koyaIcon("search") + '</span>' +
      '<input type="search" placeholder="Search NAV-01, STY-03, footer…" aria-label="Search sections"></form>' +
      '<div class="lib-actions">' +
      '<button class="btn btn--sm btn--ghost" data-copy-page>Copy page codes</button>' +
      '<a class="btn btn--sm btn--ghost" href="' + prefix + 'pages/15-icons.html">Icons</a>' +
      '<a class="btn btn--sm" href="' + prefix + 'pages/00-builder.html">Build</a>' +
      "</div></div>" +
      '<div class="lib-styles">' +
      STYLES.map(function (s) {
        return '<button type="button" class="style-chip" data-set-style="' + s.id + '"><code>' + s.code + "</code> " + s.name + "</button>";
      }).join("") +
      "</div>" +
      '<div class="lib-progress" id="lib-progress"></div>';

    applyStyle(document.documentElement.getAttribute("data-style") || "default", false);
    bar.querySelectorAll("[data-set-style]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyStyle(btn.getAttribute("data-set-style"), true);
        toast("Style " + activeStyle().code + " — " + activeStyle().name);
      });
    });

    var groups = [];
    PAGES.forEach(function (p) {
      if (groups.indexOf(p.group) === -1) groups.push(p.group);
    });
    side.innerHTML = groups.map(function (g) {
      var links = PAGES.filter(function (p) { return p.group === g; }).map(function (p) {
        var active = p.id === current ? " is-active" : "";
        var count = p.count ? '<span class="count">' + p.count + "</span>" : "";
        return '<a class="' + active.trim() + '" href="' + hrefFor(p) + '"><span>' + p.label + "</span>" + count + "</a>";
      }).join("");
      return '<div class="lib-group">' + g + "</div>" + links;
    }).join("");

    var menuBtn = bar.querySelector("[data-menu]");
    if (menuBtn) {
      menuBtn.addEventListener("click", function () {
        side.classList.toggle("open");
      });
    }

    var copyBtn = bar.querySelector("[data-copy-page]");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        var codes = Array.prototype.map.call(document.querySelectorAll(".spec-code"), function (n) {
          return n.textContent.trim();
        });
        if (!codes.length) {
          copyText(SECTIONS.map(function (s) { return s.code + " — " + s.name; }).join("\n"), "Copied full inventory");
          return;
        }
        copyText(activeStyle().code + ". " + codes.join(", "), "Copied " + codes.length + " codes + " + activeStyle().code);
      });
    }

    var form = bar.querySelector("[data-lib-search]");
    form.addEventListener("submit", function (e) { e.preventDefault(); goSearch(form.querySelector("input").value); });
    form.querySelector("input").addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        e.preventDefault();
        goSearch(this.value);
      }
    });
  }

  function goSearch(q) {
    q = (q || "").trim().toLowerCase();
    if (!q) return;
    var styleHit = STYLES.find(function (s) {
      return s.code.toLowerCase() === q || s.id === q || s.name.toLowerCase() === q;
    });
    if (styleHit) {
      applyStyle(styleHit.id, true);
      toast("Style " + styleHit.code);
      return;
    }
    var hit = SECTIONS.find(function (s) {
      return s.code.toLowerCase() === q || s.code.toLowerCase().replace("-", "") === q.replace("-", "");
    });
    if (hit) {
      var page = PAGES.find(function (p) { return p.id === hit.page; });
      location.href = hrefFor(page) + "#" + hit.code;
      return;
    }
    var pageHit = PAGES.find(function (p) {
      return p.label.toLowerCase().indexOf(q) !== -1 || p.prefix.toLowerCase() === q;
    });
    if (pageHit) {
      location.href = hrefFor(pageHit);
      return;
    }
    location.href = prefix + "index.html?q=" + encodeURIComponent(q);
  }

  function bindSpecs() {
    document.querySelectorAll(".spec").forEach(function (spec) {
      var code = spec.getAttribute("id") || spec.querySelector(".spec-code").textContent.trim();
      var name = spec.querySelector(".spec-name") ? spec.querySelector(".spec-name").textContent.trim() : "";
      spec.querySelectorAll(".spec-copy").forEach(function (btn) {
        if (btn.hasAttribute("data-copy-email")) return;
        btn.addEventListener("click", function () {
          copyText(code + " — " + name);
        });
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

  function progress() {
    var bar = document.getElementById("lib-progress");
    if (!bar) return;
    window.addEventListener("scroll", function () {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      bar.style.width = (max ? (h.scrollTop / max) * 100 : 0) + "%";
    }, { passive: true });
  }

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
        var target = btn.closest("[data-banner]") || btn.closest(".spec-canvas").querySelector("[data-banner]");
        if (target) target.style.display = "none";
      });
    });

    document.querySelectorAll("[data-nav-toggle]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var root = btn.closest(".spec-canvas") || btn.parentElement;
        var links = root.querySelector(".nav-links-mobile");
        if (links) links.hidden = !links.hidden;
      });
    });

    document.querySelectorAll(".nps button").forEach(function (btn) {
      btn.addEventListener("click", function () {
        btn.parentElement.querySelectorAll("button").forEach(function (b) { b.classList.remove("is-on"); });
        btn.classList.add("is-on");
      });
    });

    document.addEventListener("click", function (e) {
      var cell = e.target.closest(".icon-cell");
      if (!cell) return;
      var name = cell.getAttribute("data-icon");
      copyText('<svg class="ico"><use href="#i-' + name + '"></use></svg>', "Copied " + name);
    });
  }

  function renderCatalog() {
    var grid = document.getElementById("page-cards");
    if (grid) {
      grid.innerHTML = PAGES.filter(function (p) { return p.id !== "index"; }).map(function (p) {
        return (
          '<a class="page-card" href="' + hrefFor(p) + '" data-animate style="--d:.04s">' +
          '<div><div class="prefix">' + p.prefix + (p.count ? " · " + p.count : "") + "</div>" +
          "<h3 class=\"h3\" style=\"margin-top:8px\">" + p.label + "</h3></div>" +
          '<span class="tiny row">Open ' + koyaIcon("arrow-right") + "</span></a>"
        );
      }).join("");
    }

    var table = document.getElementById("inventory");
    if (table) {
      var q = new URLSearchParams(location.search).get("q") || "";
      var rows = SECTIONS.filter(function (s) {
        if (!q) return true;
        var blob = (s.code + " " + s.name + " " + s.page).toLowerCase();
        return blob.indexOf(q.toLowerCase()) !== -1;
      });
      var body = table.querySelector("tbody");
      body.innerHTML = rows.map(function (s) {
        var page = PAGES.find(function (p) { return p.id === s.page; });
        return (
          "<tr><td><code>" + s.code + "</code></td><td>" + s.name + "</td><td>" +
          '<a href="' + hrefFor(page) + "#" + s.code + '">' + page.label + "</a></td></tr>"
        );
      }).join("");
      var empty = document.getElementById("filter-empty");
      if (empty) empty.hidden = rows.length > 0;
      var searchInput = document.querySelector("[data-lib-search] input");
      if (q && searchInput) searchInput.value = q;
      var countEl = document.getElementById("inv-count");
      if (countEl) countEl.textContent = rows.length + " sections";
    }

    var brief = document.getElementById("sample-brief");
    if (brief) {
      brief.textContent =
        "Build 4 pages for a wellness studio using the KooyaFratelo Library.\n" +
        "Style: STY-03 Rounded\n" +
        "Nav: NAV-01\n" +
        "Footer: FTR-01\n" +
        "Home: SLD-01, SOC-01, FEA-01, CON-06, SLD-03, CTA-01\n" +
        "About: CON-01, CON-08, TEM-02, CON-05\n" +
        "Pricing: HER-12, PRC-02, PRC-06, CTA-03\n" +
        "Contact: FRM-01, SOC-06";
    }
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
        "hero-fade": {
          effect: "fade",
          fadeEffect: { crossFade: true },
          loop: true,
          speed: 850,
          autoplay: { delay: 4200, disableOnInteraction: false },
          pagination: true,
          navigation: true
        },
        cards: {
          slidesPerView: 1.15,
          spaceBetween: 16,
          loop: true,
          navigation: true,
          pagination: true,
          breakpoints: {
            720: { slidesPerView: 2.15, spaceBetween: 18 },
            1100: { slidesPerView: 3.1, spaceBetween: 20 }
          }
        },
        quotes: {
          effect: "fade",
          fadeEffect: { crossFade: true },
          loop: true,
          autoplay: { delay: 5200, disableOnInteraction: false },
          pagination: true,
          navigation: true
        },
        products: {
          slidesPerView: 1.2,
          spaceBetween: 16,
          navigation: true,
          breakpoints: {
            640: { slidesPerView: 2 },
            980: { slidesPerView: 3 },
            1200: { slidesPerView: 4 }
          }
        },
        coverflow: {
          effect: "coverflow",
          grabCursor: true,
          centeredSlides: true,
          slidesPerView: "auto",
          loop: true,
          navigation: true,
          coverflowEffect: { rotate: 10, stretch: 0, depth: 140, modifier: 1.35, slideShadows: false }
        },
        auto: {
          slidesPerView: 1,
          loop: true,
          speed: 900,
          autoplay: { delay: 2800, disableOnInteraction: false },
          pagination: true
        },
        split: {
          effect: "fade",
          fadeEffect: { crossFade: true },
          loop: true,
          navigation: true,
          pagination: { type: "fraction" }
        },
        vertical: {
          direction: "vertical",
          loop: true,
          pagination: true,
          mousewheel: true,
          autoplay: { delay: 3400, disableOnInteraction: false }
        },
        progress: {
          loop: true,
          autoplay: { delay: 4000, disableOnInteraction: false },
          pagination: { type: "progressbar" },
          navigation: true
        }
      };

      document.querySelectorAll("[data-swiper]").forEach(function (el) {
        if (el.swiper) return;
        var type = el.getAttribute("data-swiper");
        if (type === "thumbs") {
          var thumbsEl = document.querySelector(el.getAttribute("data-thumbs"));
          if (!thumbsEl) return;
          var thumbs = new window.Swiper(thumbsEl, {
            spaceBetween: 8,
            slidesPerView: 4,
            watchSlidesProgress: true,
            breakpoints: { 720: { slidesPerView: 5 } }
          });
          new window.Swiper(el, {
            spaceBetween: 0,
            navigation: {
              nextEl: el.querySelector(".swiper-button-next"),
              prevEl: el.querySelector(".swiper-button-prev")
            },
            thumbs: { swiper: thumbs }
          });
          return;
        }
        var opts = Object.assign({}, presets[type] || { navigation: true, pagination: true, loop: true });
        new window.Swiper(el, swiperNav(el, opts));
      });
    }).catch(function () {
      toast("Swiper failed to load");
    });
  }

  function renderIconPage() {
    var grid = document.getElementById("icon-grid");
    if (!grid || !window.KOYA_ICONS) return;
    grid.innerHTML = Object.keys(window.KOYA_ICONS).map(function (name) {
      return (
        '<button class="icon-cell" type="button" data-icon="' + name + '" title="Copy ' + name + '">' +
        koyaIcon(name) + "<small>" + name + "</small></button>"
      );
    }).join("");
    var n = document.getElementById("icon-count");
    if (n) n.textContent = Object.keys(window.KOYA_ICONS).length + " icons";
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.koyaInjectIcons) koyaInjectIcons();
    renderShell();
    renderCatalog();
    renderIconPage();
    bindSpecs();
    bindUI();
    initSwipers();
    animate();
    progress();
    if (location.hash) {
      var target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (target) target.scrollIntoView();
    }
  });
})();
