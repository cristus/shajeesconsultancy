(function () {
  var cfg = window.SITE || {};

  // Header shadow once the page scrolls
  var header = document.querySelector(".header");
  function onScroll() { if (header) header.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Full-screen mobile menu
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.querySelector(".nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open);
      toggle.textContent = open ? "Close" : "Menu";
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "Menu";
        document.body.style.overflow = "";
      });
    });
  }

  // Services dropdown (click/keyboard; hover handled in CSS)
  document.querySelectorAll(".nav-drop > button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var open = btn.parentElement.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  });
  document.addEventListener("click", function (e) {
    document.querySelectorAll(".nav-drop.open").forEach(function (d) {
      if (!d.contains(e.target)) d.classList.remove("open");
    });
  });

  // Service category filter
  var tabs = document.querySelectorAll(".cat-tabs button");
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) { t.classList.remove("active"); });
      tab.classList.add("active");
      var cat = tab.dataset.cat;
      document.querySelectorAll("[data-svc-cat]").forEach(function (row) {
        row.hidden = !(cat === "all" || row.dataset.svcCat === cat);
      });
    });
  });

  // Contact form → WhatsApp message (no server needed)
  var form = document.getElementById("enquiry");
  if (form) {
    var pre = new URLSearchParams(location.search).get("service");
    if (pre && form.service) form.service.value = pre;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var f = form.elements;
      var msg =
        "Hello Shajees Consultancy,\n\n" +
        "Name: " + f.name.value + "\n" +
        "Phone: " + f.phone.value + "\n" +
        (f.email.value ? "Email: " + f.email.value + "\n" : "") +
        "Service: " + f.service.value + "\n\n" +
        f.message.value;
      var url = "https://wa.me/" + cfg.whatsapp + "?text=" + encodeURIComponent(msg);
      // Pop-ups can be blocked, so always show a real link as well.
      var link = document.getElementById("enquiry-link");
      link.href = url;
      link.hidden = false;
      link.focus();
      try { window.open(url, "_blank", "noopener"); } catch (err) {}
    });
  }

  var y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();
})();
