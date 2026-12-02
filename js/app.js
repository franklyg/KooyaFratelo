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
    { id: "index", file: "index.html", label: "Catalog", prefix: "ALL", group: "Library", library: "web" },
    { id: "builder", file: "pages/00-builder.html", label: "Build a site", prefix: "ZIP", group: "Library", library: "web" },
    { id: "nav", file: "pages/01-navigation.html", label: "Navigation", prefix: "NAV", count: 10, group: "Structure", library: "web" },
    { id: "heroes", file: "pages/02-heroes.html", label: "Heroes", prefix: "HER", count: 12, group: "Structure", library: "web" },
    { id: "features", file: "pages/03-features.html", label: "Features", prefix: "FEA", count: 10, group: "Content", library: "web" },
    { id: "content", file: "pages/04-content.html", label: "Content & about", prefix: "CON", count: 10, group: "Content", library: "web" },
    { id: "social", file: "pages/05-social-proof.html", label: "Social proof", prefix: "SOC", count: 10, group: "Content", library: "web" },
    { id: "pricing", file: "pages/06-pricing.html", label: "Pricing & FAQ", prefix: "PRC", count: 8, group: "Convert", library: "web" },
    { id: "cta", file: "pages/07-cta.html", label: "Calls to action", prefix: "CTA", count: 8, group: "Convert", library: "web" },
    { id: "forms", file: "pages/08-forms.html", label: "Forms & auth", prefix: "FRM", count: 10, group: "Convert", library: "web" },
    { id: "sliders", file: "pages/16-sliders.html", label: "Sliders", prefix: "SLD", count: 10, group: "Showcase", library: "web" },
    { id: "media", file: "pages/09-media.html", label: "Media & gallery", prefix: "MED", count: 8, group: "Showcase", library: "web" },
    { id: "team", file: "pages/10-team.html", label: "Team", prefix: "TEM", count: 6, group: "Showcase", library: "web" },
    { id: "blog", file: "pages/11-blog.html", label: "Blog & editorial", prefix: "BLG", count: 8, group: "Showcase", library: "web" },
    { id: "shop", file: "pages/12-shop.html", label: "Commerce", prefix: "SHP", count: 8, group: "Showcase", library: "web" },
    { id: "footers", file: "pages/13-footers.html", label: "Footers", prefix: "FTR", count: 8, group: "Structure", library: "web" },
    { id: "utility", file: "pages/14-utility.html", label: "Utility", prefix: "UTL", count: 12, group: "System", library: "web" },
    { id: "icons", file: "pages/15-icons.html", label: "Icon library", prefix: "ICO", count: 131, group: "System", library: "web" },
    { id: "email-index", file: "email.html", label: "Catalog", prefix: "ALL", group: "Library", library: "email" },
    { id: "email-builder", file: "pages/18-email-builder.html", label: "Build emails", prefix: "ZIP", group: "Library", library: "email" },
    { id: "ehd", file: "pages/20-email-headers.html", label: "Headers", prefix: "EHD", count: 6, group: "Structure", library: "email" },
    { id: "ehr", file: "pages/21-email-heroes.html", label: "Heroes", prefix: "EHR", count: 8, group: "Structure", library: "email" },
    { id: "ecn", file: "pages/22-email-content.html", label: "Content", prefix: "ECN", count: 6, group: "Content", library: "email" },
    { id: "epr", file: "pages/23-email-products.html", label: "Products", prefix: "EPR", count: 6, group: "Content", library: "email" },
    { id: "eso", file: "pages/24-email-social.html", label: "Social proof", prefix: "ESO", count: 4, group: "Content", library: "email" },
    { id: "ect", file: "pages/25-email-cta.html", label: "Calls to action", prefix: "ECT", count: 6, group: "Convert", library: "email" },
    { id: "eft", file: "pages/26-email-footers.html", label: "Footers", prefix: "EFT", count: 6, group: "Structure", library: "email" },
    { id: "etx", file: "pages/27-email-transactional.html", label: "Transactional", prefix: "ETX", count: 4, group: "Convert", library: "email" },
    { id: "eml", file: "pages/17-email.html", label: "Assembled emails", prefix: "EML", count: 8, group: "Templates", library: "email" }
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
    ["EHD-01", "Dark logo + view in browser", "ehd"],
    ["EHD-02", "Centered wordmark", "ehd"],
    ["EHD-03", "Logo + shop link", "ehd"],
    ["EHD-04", "Preheader strip", "ehd"],
    ["EHD-05", "Issue / date", "ehd"],
    ["EHD-06", "Minimal wordmark only", "ehd"],
    ["EHR-01", "Typographic welcome", "ehr"],
    ["EHR-02", "Full-bleed color + copy", "ehr"],
    ["EHR-03", "Centered promo", "ehr"],
    ["EHR-04", "Split image and copy", "ehr"],
    ["EHR-05", "Dark immersive", "ehr"],
    ["EHR-06", "Product on a field", "ehr"],
    ["EHR-07", "Editorial magazine", "ehr"],
    ["EHR-08", "Plain greeting", "ehr"],
    ["ECN-01", "Two paragraphs", "ecn"],
    ["ECN-02", "Three numbered notes", "ecn"],
    ["ECN-03", "Pull quote", "ecn"],
    ["ECN-04", "Two article teasers", "ecn"],
    ["ECN-05", "Captioned color field", "ecn"],
    ["ECN-06", "Kicker + rule", "ecn"],
    ["EPR-01", "Single product", "epr"],
    ["EPR-02", "Two-up products", "epr"],
    ["EPR-03", "Three-up products", "epr"],
    ["EPR-04", "Cart rows", "epr"],
    ["EPR-05", "Collection band", "epr"],
    ["EPR-06", "Price + stacked CTA", "epr"],
    ["ESO-01", "Single testimonial", "eso"],
    ["ESO-02", "Three short quotes", "eso"],
    ["ESO-03", "Review score bar", "eso"],
    ["ESO-04", "Press names", "eso"],
    ["ECT-01", "Single pill button", "ect"],
    ["ECT-02", "Centered button + note", "ect"],
    ["ECT-03", "Two buttons", "ect"],
    ["ECT-04", "Dark CTA band", "ect"],
    ["ECT-05", "Text link", "ect"],
    ["ECT-06", "App stores", "ect"],
    ["EFT-01", "Dark legal", "eft"],
    ["EFT-02", "Centered unsubscribe", "eft"],
    ["EFT-03", "Social + address", "eft"],
    ["EFT-04", "Light legal band", "eft"],
    ["EFT-05", "Slim one-liner", "eft"],
    ["EFT-06", "Brand + links", "eft"],
    ["ETX-01", "Order lines", "etx"],
    ["ETX-02", "Shipping notice", "etx"],
    ["ETX-03", "Password / security", "etx"],
    ["ETX-04", "Account update", "etx"],
    ["EML-01", "Welcome", "eml"],
    ["EML-02", "Newsletter", "eml"],
    ["EML-03", "Promotional", "eml"],
    ["EML-04", "Abandoned cart", "eml"],
    ["EML-05", "Order confirmation", "eml"],
    ["EML-06", "Product announcement", "eml"],
    ["EML-07", "Re-engagement", "eml"],
    ["EML-08", "Plain transactional", "eml"]
  ].map(function (row) {
    return { code: row[0], name: row[1], page: row[2] };
  });

  window.KOYA = { PAGES: PAGES, SECTIONS: SECTIONS, STYLES: STYLES };

  const inPages = document.body.getAttribute("data-root") === "pages";
  const prefix = inPages ? "../" : "";

  function currentLibrary() {
    var fromBody = document.body.getAttribute("data-library");
    if (fromBody) return fromBody;
    var page = PAGES.find(function (p) { return p.id === (document.body.getAttribute("data-page") || "index"); });
    return (page && page.library) || "web";
  }

  function libraryPages() {
    var lib = currentLibrary();
    return PAGES.filter(function (p) { return p.library === lib; });
  }

  function librarySections() {
    var ids = {};
    libraryPages().forEach(function (p) { ids[p.id] = true; });
    return SECTIONS.filter(function (s) { return ids[s.page]; });
  }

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
    var lib = currentLibrary();
    var home = lib === "email" ? prefix + "email.html" : prefix + "index.html";
    var build = lib === "email" ? prefix + "pages/18-email-builder.html" : prefix + "pages/00-builder.html";
    var searchPh = lib === "email" ? "Search EHD-01, EHR-03, footer…" : "Search NAV-01, STY-03, footer…";

    bar.innerHTML =
      '<div class="lib-bar-row">' +
      '<div class="lib-brand"><button class="btn btn--sm btn--ghost menu-btn" data-menu aria-label="Menu">' +
      koyaIcon("menu") + "</button>" +
      '<a href="' + home + '" class="row"><span class="lib-mark">K</span><span>KooyaFratelo</span></a></div>' +
      '<nav class="lib-mode" aria-label="Library">' +
      '<a class="' + (lib === "web" ? "is-on" : "") + '" href="' + prefix + 'index.html">Web</a>' +
      '<a class="' + (lib === "email" ? "is-on" : "") + '" href="' + prefix + 'email.html">Email</a>' +
      "</nav>" +
      '<form class="lib-search" data-lib-search><span>' + koyaIcon("search") + '</span>' +
      '<input type="search" placeholder="' + searchPh + '" aria-label="Search sections"></form>' +
      '<div class="lib-actions">' +
      '<button class="btn btn--sm btn--ghost" data-copy-page>Copy page codes</button>' +
      (lib === "web" ? '<a class="btn btn--sm btn--ghost" href="' + prefix + 'pages/15-icons.html">Icons</a>' : "") +
      '<a class="btn btn--sm" href="' + build + '">Build</a>' +
      "</div></div>" +
      (lib === "web"
        ? '<div class="lib-styles">' +
          STYLES.map(function (s) {
            return '<button type="button" class="style-chip" data-set-style="' + s.id + '"><code>' + s.code + "</code> " + s.name + "</button>";
          }).join("") +
          "</div>"
        : "") +
      '<div class="lib-progress" id="lib-progress"></div>';

    applyStyle(document.documentElement.getAttribute("data-style") || "default", false);
    bar.querySelectorAll("[data-set-style]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyStyle(btn.getAttribute("data-set-style"), true);
        toast("Style " + activeStyle().code + " — " + activeStyle().name);
      });
    });

    var scoped = libraryPages();
    var groups = [];
    scoped.forEach(function (p) {
      if (groups.indexOf(p.group) === -1) groups.push(p.group);
    });
    side.innerHTML = groups.map(function (g) {
      var links = scoped.filter(function (p) { return p.group === g; }).map(function (p) {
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
          var all = librarySections().map(function (s) { return s.code; });
          copyText(all.join("\n"), "Copied " + all.length + " codes");
          return;
        }
        copyText(codes.join(", "), "Copied " + codes.length + " codes");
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
    var hit = librarySections().concat(SECTIONS).find(function (s) {
      return s.code.toLowerCase() === q || s.code.toLowerCase().replace("-", "") === q.replace("-", "");
    });
    if (hit) {
      var page = PAGES.find(function (p) { return p.id === hit.page; });
      location.href = hrefFor(page) + "#" + hit.code;
      return;
    }
    var pageHit = libraryPages().concat(PAGES).find(function (p) {
      return p.label.toLowerCase().indexOf(q) !== -1 || p.prefix.toLowerCase() === q;
    });
    if (pageHit) {
      location.href = hrefFor(pageHit);
      return;
    }
    location.href = (currentLibrary() === "email" ? prefix + "email.html" : prefix + "index.html") + "?q=" + encodeURIComponent(q);
  }

  function bindSpecs() {
    document.querySelectorAll(".spec").forEach(function (spec) {
      var code = spec.getAttribute("id") || spec.querySelector(".spec-code").textContent.trim();
      spec.querySelectorAll(".spec-copy").forEach(function (btn) {
        if (btn.hasAttribute("data-copy-email")) return;
        btn.addEventListener("click", function () {
          copyText(code, "Copied " + code);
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
      grid.innerHTML = libraryPages().filter(function (p) {
        return p.id !== "index" && p.id !== "email-index";
      }).map(function (p) {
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
      var rows = librarySections().filter(function (s) {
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
      brief.textContent = currentLibrary() === "email"
        ? "Build 3 emails using the KooyaFratelo Email library.\n" +
          "Header: EHD-01\n" +
          "Footer: EFT-01\n" +
          "Welcome: EHR-01, ECN-01, ECT-01\n" +
          "Promo: EHR-03, EPR-02, ECT-02\n" +
          "Cart: EHR-08, EPR-04, ECT-01\n" +
          "Or use an assembled template: Welcome: EML-01"
        : "Build 4 pages for a wellness studio using the KooyaFratelo Web library.\n" +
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

  function warnFileProtocol() {
    if (location.protocol !== "file:") return;
    var bar = document.createElement("div");
    bar.className = "file-warn";
    bar.innerHTML = "<strong>Open this through the local server.</strong> Preview, copy, and zip need http://127.0.0.1:4173 — run <code>npm start</code> or <code>python3 -m http.server 4173</code>, then use that URL instead of this file.";
    document.body.insertBefore(bar, document.body.firstChild);
  }

  document.addEventListener("DOMContentLoaded", function () {
    warnFileProtocol();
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
