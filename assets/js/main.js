/* ===== Cavida Cafe — main.js (vanilla) ===== */
(function () {
  "use strict";

  /* ---- Preloader: always hide, hard fallback ---- */
  var preloader = document.getElementById("preloader");
  function hidePreloader() {
    if (!preloader) return;
    preloader.style.opacity = "0";
    setTimeout(function () { preloader.style.display = "none"; }, 500);
  }
  window.addEventListener("load", hidePreloader);
  setTimeout(hidePreloader, 1200);

  /* ---- Sticky header shrink ---- */
  var header = document.getElementById("site-header");
  window.addEventListener("scroll", function () {
    if (header) header.classList.toggle("scrolled", window.scrollY > 40);
  }, { passive: true });

  /* ---- Mobile full-screen menu ---- */
  var burger = document.getElementById("burger");
  var menu = document.getElementById("mobile-menu");
  var menuClose = document.getElementById("menu-close");

  function openMenu() {
    if (!menu) return;
    menu.classList.add("open");
    if (burger) burger.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeMenu() {
    if (!menu) return;
    menu.classList.remove("open");
    if (burger) burger.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }
  if (burger) burger.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (menu) {
    menu.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", closeMenu);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeMenu(); closeLightbox(); }
  });

  /* ---- Scroll reveal with fallback ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
    // Safety: reveal everything after 1.6s no matter what
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add("visible"); });
    }, 1600);
  } else {
    reveals.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---- Lightbox ---- */
  var lightbox = document.getElementById("lightbox");
  var lbImg = document.getElementById("lb-img");
  var lbClose = lightbox ? lightbox.querySelector(".lb-close") : null;
  function closeLightbox() {
    if (lightbox) lightbox.classList.remove("open");
    document.body.style.overflow = "";
  }
  document.querySelectorAll(".g-item img").forEach(function (img) {
    img.addEventListener("click", function () {
      if (!lightbox || !lbImg) return;
      lbImg.src = img.getAttribute("data-full") || img.src;
      lbImg.alt = img.alt;
      lightbox.classList.add("open");
      document.body.style.overflow = "hidden";
    });
  });
  if (lbClose) lbClose.addEventListener("click", closeLightbox);
  if (lightbox) lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox) closeLightbox();
  });

  /* ---- Toast ---- */
  var toast = document.getElementById("toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("show"); }, 4000);
  }

  /* ---- Order form -> WhatsApp + localStorage ---- */
  var form = document.getElementById("order-form");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = (document.getElementById("name").value || "").trim();
      var phone = (document.getElementById("phone").value || "").trim();
      var service = (document.getElementById("service").value || "").trim();
      var notes = (document.getElementById("notes").value || "").trim();

      if (!name || !phone || !service) {
        showToast("الرجاء تعبئة الاسم والجوال ونوع الطلب.");
        return;
      }

      // Save demo copy locally
      try {
        var store = JSON.parse(localStorage.getItem("cavida_orders") || "[]");
        store.push({ name: name, phone: phone, service: service, notes: notes, at: new Date().toISOString() });
        localStorage.setItem("cavida_orders", JSON.stringify(store));
      } catch (err) { /* ignore */ }

      var msg =
        "السلام عليكم، طلب جديد من موقع كافيدا كوفي ☕\n" +
        "الاسم: " + name + "\n" +
        "الجوال: " + phone + "\n" +
        "الطلب: " + service +
        (notes ? "\nملاحظات: " + notes : "");

      var url = "https://wa.me/966563917626?text=" + encodeURIComponent(msg);
      showToast("تم تجهيز طلبك ✅ يتم تحويلك إلى واتساب…");
      setTimeout(function () { window.open(url, "_blank"); }, 700);
      form.reset();
    });
  }
})();
