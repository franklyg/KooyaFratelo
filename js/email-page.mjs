import { emailDocument } from "./koya-core.mjs";

function canvasFor(btn) {
  const spec = btn.closest(".spec");
  if (!spec) return null;
  const canvas = spec.querySelector(".spec-canvas");
  const code = spec.id;
  const name = spec.querySelector(".spec-name");
  const preheader = spec.getAttribute("data-preheader") || "";
  return {
    inner: canvas ? canvas.innerHTML : "",
    title: name ? name.textContent.trim() : code,
    preheader,
    code
  };
}

function toast(msg) {
  if (window.KOYA && false) return;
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

document.addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy-email]");
  if (!btn) return;
  const platform = btn.getAttribute("data-copy-email");
  const spec = canvasFor(btn);
  if (!spec) return;
  const html = emailDocument({
    title: spec.title,
    preheader: spec.preheader,
    inner: spec.inner,
    platform
  });
  try {
    await navigator.clipboard.writeText(html);
    toast("Copied " + spec.code + " for " + platform);
  } catch (err) {
    const ta = document.createElement("textarea");
    ta.value = html;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    toast("Copied " + spec.code + " for " + platform);
  }
  const bar = btn.closest(".spec-bar");
  if (bar) {
    bar.querySelectorAll("[data-copy-email]").forEach((b) => b.classList.remove("is-on"));
    btn.classList.add("is-on");
  }
});
