(function () {
  "use strict";

  // Business WhatsApp number with country code, no + or spaces.
  var WHATSAPP_NUMBER = "919335056196";

  var header = document.querySelector(".site-header");
  var hamburger = document.getElementById("hamburger");
  var navLinks = document.getElementById("navLinks");
  var links = Array.prototype.slice.call(navLinks.querySelectorAll('a[href^="#"]'));

  /* ---------- Header state on scroll ---------- */
  function onScroll() {
    header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  function setMenu(open) {
    navLinks.classList.toggle("open", open);
    hamburger.setAttribute("aria-expanded", String(open));
    hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
  }
  hamburger.addEventListener("click", function () {
    setMenu(!navLinks.classList.contains("open"));
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && navLinks.classList.contains("open")) {
      setMenu(false);
      hamburger.focus();
    }
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1140 && navLinks.classList.contains("open")) setMenu(false);
  });

  /* ---------- Active menu item while scrolling ---------- */
  var sectionIds = ["home", "about", "rooms", "facilities", "gallery", "contact", "location"];
  var sections = sectionIds
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  function setActive(id) {
    links.forEach(function (a) {
      var match = a.getAttribute("href") === "#" + id;
      a.classList.toggle("active", match);
      if (match) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    });
  }

  function updateActive() {
    var probe = window.innerHeight * 0.35;
    var current = sections[0].id;
    sections.forEach(function (s) {
      if (s.getBoundingClientRect().top <= probe) current = s.id;
    });
    // At the very bottom, highlight the last section.
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
      current = sections[sections.length - 1].id;
    }
    setActive(current);
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { updateActive(); ticking = false; });
  }, { passive: true });
  updateActive();

  /* ---------- Scroll reveal ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Floating WhatsApp: show label briefly on load (desktop) ---------- */
  var wa = document.querySelector(".float-whatsapp");
  if (wa) {
    setTimeout(function () { wa.classList.add("peek"); }, 2200);
    setTimeout(function () { wa.classList.remove("peek"); }, 7000);
  }

  /* ---------- Room buttons pre-select the enquiry form ---------- */
  var propertySelect = document.getElementById("property");
  document.querySelectorAll("[data-choice]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      propertySelect.value = btn.dataset.choice;
      propertySelect.closest(".field").classList.remove("invalid");
    });
  });

  /* ---------- Enquiry form → WhatsApp ---------- */
  var form = document.getElementById("enquiryForm");
  var errorBox = document.getElementById("formError");

  form.addEventListener("input", function (e) {
    var field = e.target.closest(".field");
    if (field) field.classList.remove("invalid");
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = new FormData(form);
    var name = (d.get("name") || "").trim();
    var phone = (d.get("phone") || "").trim();
    var property = d.get("property") || "";
    var missing = [];

    [["name", name, "your name"], ["phone", phone, "your phone number"], ["property", property, "the space you're interested in"]]
      .forEach(function (item) {
        var el = form.elements[item[0]];
        var bad = !item[1] || (item[0] === "phone" && !/^[+\d][\d\s-]{6,}$/.test(item[1]));
        el.closest(".field").classList.toggle("invalid", bad);
        if (bad) missing.push(item[2]);
      });

    if (missing.length) {
      errorBox.textContent = "Please add " + missing.join(", ") + ".";
      errorBox.hidden = false;
      form.querySelector(".field.invalid input, .field.invalid select").focus();
      return;
    }
    errorBox.hidden = true;

    var msg = [
      "Gaytri Mint Stay enquiry",
      "Name: " + name,
      "Phone: " + phone,
      "Interested in: " + property,
      "Move-in date: " + (d.get("date") || "Not specified"),
      "Duration: " + ((d.get("duration") || "").trim() || "Not specified"),
      "Message: " + ((d.get("message") || "").trim() || "None")
    ].join("\n");

    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });
})();
