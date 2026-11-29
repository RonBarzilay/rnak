(function () {
  "use strict";

  var buttons = document.querySelectorAll(".lang button");
  var nodes = document.querySelectorAll("[data-en][data-he]");
  var panels = document.querySelectorAll(".i18n[data-show]");

  var FORM_COPY = {
    en: {
      nameRequired: "Enter your full name.",
      nameInvalid: "Enter at least 2 letters. Letters, spaces, hyphens and apostrophes only.",
      emailRequired: "Enter your email address.",
      emailInvalid: "Enter a valid email address, for example name@example.com.",
      phoneRequired: "Enter your phone number.",
      phoneInvalid: "Enter a valid phone number, for example 0501234567 or +972501234567.",
      messageRequired: "Enter a message.",
      messageShort: "Enter at least 10 characters so we can help.",
      sending: "Sending…",
      sent: "Thanks! Your message was sent. We will get back to you by email.",
      failed: "We could not send your message. Please try again, or email rnakdesk@gmail.com.",
      offline: "You appear to be offline. Check your connection and try again."
    },
    he: {
      nameRequired: "נא למלא שם מלא.",
      nameInvalid: "נא להזין לפחות 2 אותיות. אותיות, רווחים, מקפים וגרשים בלבד.",
      emailRequired: "נא למלא כתובת אימייל.",
      emailInvalid: "נא להזין כתובת אימייל תקינה, לדוגמה \u2066name@example.com\u2069.",
      phoneRequired: "נא למלא מספר טלפון.",
      phoneInvalid: "נא להזין מספר טלפון תקין, לדוגמה \u20660501234567\u2069 או \u2066+972501234567\u2069.",
      messageRequired: "נא לכתוב הודעה.",
      messageShort: "נא לכתוב לפחות 10 תווים כדי שנוכל לעזור.",
      sending: "שולח…",
      sent: "תודה! ההודעה נשלחה. נחזור אליכם במייל.",
      failed: "לא הצלחנו לשלוח את ההודעה. נסו שוב, או כתבו אל \u2066rnakdesk@gmail.com\u2069.",
      offline: "נראה שאין חיבור לאינטרנט. בדקו את החיבור ונסו שוב."
    }
  };

  function currentLang() {
    return document.documentElement.lang === "he" ? "he" : "en";
  }

  function t(key) {
    return FORM_COPY[currentLang()][key] || FORM_COPY.en[key] || "";
  }

  function readLang() {
    try {
      var fromUrl = new URLSearchParams(window.location.search).get("lang");
      if (fromUrl === "he" || fromUrl === "en") return fromUrl;
      if (localStorage.getItem("rnak-lang") === "he") return "he";
    } catch (e) {}
    return document.documentElement.lang === "he" ? "he" : "en";
  }

  function persistUrl(lang) {
    try {
      var url = new URL(window.location.href);
      if (url.searchParams.get("lang") === lang) return;
      url.searchParams.set("lang", lang);
      history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {}
  }

  function syncLinks(lang) {
    document.querySelectorAll("a[href]").forEach(function (anchor) {
      var raw = anchor.getAttribute("href");
      if (!raw || /^(mailto:|https?:|tel:|#)/i.test(raw) || /\.pdf($|[?#])/i.test(raw)) return;
      try {
        var url = new URL(raw, document.baseURI);
        if (url.origin !== window.location.origin) return;
        url.searchParams.set("lang", lang);
        anchor.setAttribute("href", url.pathname + url.search + url.hash);
      } catch (e) {}
    });
  }

  function refreshFormCopy() {
    document.querySelectorAll("[data-copy]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-copy"));
    });
    document.querySelectorAll("[data-label-en][data-label-he]").forEach(function (el) {
      if (el.getAttribute("aria-busy") === "true") {
        el.textContent = t("sending");
      } else {
        el.textContent = el.getAttribute("data-label-" + currentLang());
      }
    });
  }

  function setLang(lang) {
    lang = lang === "he" ? "he" : "en";
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    document.body.dir = lang === "he" ? "rtl" : "ltr";
    var enTitle = document.body.getAttribute("data-title-en");
    var heTitle = document.body.getAttribute("data-title-he");
    if (enTitle && heTitle) {
      document.title = lang === "he" ? heTitle : enTitle;
    }
    buttons.forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === lang));
    });
    nodes.forEach(function (node) {
      node.innerHTML = node.getAttribute("data-" + lang);
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.getAttribute("data-show") !== lang;
    });
    try {
      localStorage.setItem("rnak-lang", lang);
    } catch (e) {}
    persistUrl(lang);
    syncLinks(lang);
    refreshFormCopy();
    refreshThemeCopy();
    document.documentElement.setAttribute("data-i18n-ready", "1");
    document.dispatchEvent(new Event("rnak:langchange"));
  }

  function readTheme() {
    try {
      if (localStorage.getItem("rnak-theme") === "dark") return "dark";
    } catch (e) {}
    return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
  }

  function refreshThemeCopy() {
    var toggle = document.querySelector("[data-theme-toggle]");
    if (!toggle) return;
    var dark = document.documentElement.getAttribute("data-theme") === "dark";
    var label = currentLang() === "he"
      ? (dark ? "מעבר למצב בהיר" : "מעבר למצב כהה")
      : (dark ? "Switch to light mode" : "Switch to dark mode");
    toggle.setAttribute("aria-pressed", String(dark));
    toggle.setAttribute("aria-label", label);
    var hidden = toggle.querySelector(".visually-hidden");
    if (hidden) hidden.textContent = label;
  }

  function setTheme(theme) {
    theme = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("rnak-theme", theme);
    } catch (e) {}
    refreshThemeCopy();
  }

  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  setLang(readLang());
  setTheme(readTheme());

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      setLang(button.getAttribute("data-lang"));
    });
  });

  document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      setTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });
  });

  function initHomeCarousel() {
    var root = document.querySelector("[data-carousel]");
    if (!root) return;

    var viewport = root.querySelector("[data-carousel-viewport]");
    var track = root.querySelector("[data-carousel-track]");
    var prevBtn = root.querySelector("[data-carousel-prev]");
    var nextBtn = root.querySelector("[data-carousel-next]");
    var dotsWrap = root.querySelector("[data-carousel-dots]");
    var slides = Array.prototype.slice.call(track.querySelectorAll("[data-carousel-slide]"));
    if (!viewport || !track || slides.length < 2) return;

    var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    var count = slides.length;
    var index = 0;
    var position = 1;
    var autoTimer = null;
    var resumeTimer = null;
    var settleTimer = null;
    var resizeTimer = null;
    var drag = null;
    var dragFrame = null;
    var EASE_MS = 600;
    var INTERVAL = 3800;

    var firstClone = slides[0].cloneNode(true);
    var lastClone = slides[count - 1].cloneNode(true);
    [firstClone, lastClone].forEach(function (clone) {
      clone.removeAttribute("data-carousel-slide");
      clone.classList.remove("is-active");
      clone.setAttribute("aria-hidden", "true");
      clone.classList.add("is-clone");
    });
    track.insertBefore(lastClone, slides[0]);
    track.appendChild(firstClone);

    function reduceMotion() {
      return motionQuery.matches;
    }

    function isRtl() {
      return document.documentElement.dir === "rtl";
    }

    function width() {
      return viewport.getBoundingClientRect().width || 1;
    }

    function axis() {
      return isRtl() ? 1 : -1;
    }

    function setTransform(pos, offsetPx, animate) {
      var offset = offsetPx || 0;
      var percent = axis() * pos * 100;
      var value = offset
        ? "translate3d(calc(" + percent + "% + " + offset + "px), 0, 0)"
        : "translate3d(" + percent + "%, 0, 0)";
      var useEase = Boolean(animate) && !reduceMotion();
      track.classList.toggle("is-instant", !useEase);
      track.style.transform = value;
    }

    function syncHeight() {
      var nodes = slides.concat([firstClone, lastClone]);
      nodes.forEach(function (slide) {
        slide.style.minHeight = "";
      });
      var max = 0;
      slides.forEach(function (slide) {
        max = Math.max(max, slide.offsetHeight);
      });
      if (!max) return;
      nodes.forEach(function (slide) {
        slide.style.minHeight = max + "px";
      });
    }

    function settleClones() {
      if (position !== 0 && position !== count + 1) return;
      position = position === 0 ? count : 1;
      setTransform(position, 0, false);
      void track.offsetWidth;
    }

    function syncUi() {
      slides.forEach(function (slide, i) {
        var active = i === index;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      if (!dotsWrap) return;
      Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
        var active = i === index;
        dot.classList.toggle("is-active", active);
        if (active) dot.setAttribute("aria-current", "true");
        else dot.removeAttribute("aria-current");
      });
    }

    function armSettle() {
      if (settleTimer) clearTimeout(settleTimer);
      settleTimer = setTimeout(function () {
        settleTimer = null;
        settleClones();
      }, EASE_MS + 50);
    }

    function goTo(next, animate) {
      if (position === 0 || position === count + 1) settleClones();
      if (next < 0) {
        position = 0;
        index = count - 1;
      } else if (next >= count) {
        position = count + 1;
        index = 0;
      } else {
        position = next + 1;
        index = next;
      }
      var shouldAnimate = Boolean(animate) && !reduceMotion();
      setTransform(position, 0, shouldAnimate);
      syncUi();
      if (shouldAnimate) armSettle();
      else settleClones();
    }

    track.addEventListener("transitionend", function (event) {
      if (event.target !== track || event.propertyName !== "transform") return;
      if (settleTimer) {
        clearTimeout(settleTimer);
        settleTimer = null;
      }
      settleClones();
    });

    function stopAuto() {
      if (autoTimer) {
        clearInterval(autoTimer);
        autoTimer = null;
      }
      if (resumeTimer) {
        clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    }

    function startAuto() {
      stopAuto();
      if (reduceMotion()) return;
      autoTimer = setInterval(function () {
        if (document.hidden || drag) return;
        goTo(index + 1, true);
      }, INTERVAL);
    }

    function bumpAuto() {
      stopAuto();
      if (reduceMotion()) return;
      resumeTimer = setTimeout(startAuto, INTERVAL);
    }

    function refreshCopy() {
      root.setAttribute("aria-label", currentLang() === "he" ? "תכונות" : "Features");
      if (!dotsWrap) return;
      Array.prototype.forEach.call(dotsWrap.children, function (dot, i) {
        var n = String(i + 1);
        dot.setAttribute("aria-label", currentLang() === "he" ? "תכונה " + n : "Feature " + n);
      });
      firstClone.innerHTML = slides[0].innerHTML;
      lastClone.innerHTML = slides[count - 1].innerHTML;
    }

    if (dotsWrap) {
      slides.forEach(function (_, i) {
        var dot = document.createElement("button");
        dot.type = "button";
        dot.className = "home-carousel-dot" + (i === 0 ? " is-active" : "");
        if (i === 0) dot.setAttribute("aria-current", "true");
        dotsWrap.appendChild(dot);
        dot.addEventListener("click", function () {
          goTo(i, true);
          bumpAuto();
        });
      });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        goTo(index - 1, true);
        bumpAuto();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        goTo(index + 1, true);
        bumpAuto();
      });
    }

    viewport.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      drag = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        axis: null
      };
    });

    viewport.addEventListener("pointermove", function (event) {
      if (!drag || event.pointerId !== drag.id) return;
      var dx = event.clientX - drag.startX;
      var dy = event.clientY - drag.startY;
      if (!drag.axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (drag.axis === "x") {
          try { viewport.setPointerCapture(event.pointerId); } catch (e) {}
          stopAuto();
          setTransform(position, 0, false);
          viewport.classList.add("is-dragging");
        }
      }
      if (drag.axis !== "x") return;
      drag.lastX = event.clientX;
      if (dragFrame) return;
      dragFrame = requestAnimationFrame(function () {
        dragFrame = null;
        if (!drag || drag.axis !== "x") return;
        setTransform(position, drag.lastX - drag.startX, false);
      });
    });

    function endDrag(event) {
      if (!drag || (event.pointerId && event.pointerId !== drag.id)) return;
      if (dragFrame) {
        cancelAnimationFrame(dragFrame);
        dragFrame = null;
      }
      var dx = drag.lastX - drag.startX;
      var wasSwipe = drag.axis === "x";
      viewport.classList.remove("is-dragging");
      try { viewport.releasePointerCapture(drag.id); } catch (e) {}
      drag = null;
      if (!wasSwipe) return;
      var threshold = Math.max(40, width() * 0.18);
      var rtl = isRtl();
      if (dx < -threshold) goTo(rtl ? index - 1 : index + 1, true);
      else if (dx > threshold) goTo(rtl ? index + 1 : index - 1, true);
      else goTo(index, true);
      bumpAuto();
    }

    viewport.addEventListener("pointerup", endDrag);
    viewport.addEventListener("pointercancel", endDrag);

    viewport.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goTo(isRtl() ? index + 1 : index - 1, true);
        bumpAuto();
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goTo(isRtl() ? index - 1 : index + 1, true);
        bumpAuto();
      }
    });
    viewport.setAttribute("tabindex", "0");

    root.addEventListener("mouseenter", stopAuto);
    root.addEventListener("mouseleave", function () {
      if (!root.contains(document.activeElement)) startAuto();
    });
    root.addEventListener("focusin", stopAuto);
    root.addEventListener("focusout", function (event) {
      if (!root.contains(event.relatedTarget)) startAuto();
    });

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stopAuto();
      else startAuto();
    });

    document.addEventListener("rnak:langchange", function () {
      refreshCopy();
      syncHeight();
      setTransform(position, 0, false);
    });

    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        syncHeight();
        setTransform(position, 0, false);
      }, 50);
    });

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", function () {
        setTransform(position, 0, false);
        if (reduceMotion()) stopAuto();
        else startAuto();
      });
    }

    refreshCopy();
    syncUi();
    syncHeight();
    setTransform(position, 0, false);
    startAuto();
  }

  initHomeCarousel();

  document.querySelectorAll(".faq-q").forEach(function (button) {
    button.addEventListener("click", function () {
      var item = button.closest(".faq-item");
      var willOpen = !item.classList.contains("is-open");
      document.querySelectorAll(".faq-item").forEach(function (other) {
        other.classList.remove("is-open");
        other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        button.setAttribute("aria-expanded", "true");
      }
    });
  });

  var form = document.querySelector(".contact-form");
  if (!form) return;

  var NAME_MAX = 60;
  var MESSAGE_MIN = 10;
  var MESSAGE_MAX = 1000;
  var LOCAL_PHONE_MAX = 10;
  var INTL_PHONE_MAX = 12;
  var SUBMIT_TIMEOUT_MS = 15000;

  var EMAIL_PATTERN = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}$/;
  var LOCAL_PHONE_PATTERN = /^0\d{8,9}$/;
  var INTL_PHONE_PATTERN = /^\+[1-9]\d{7,11}$/;

  function sanitizeName(value) {
    return value
      .replace(/[^\p{L}\p{M} '\u05F3\u2019-]/gu, "")
      .replace(/^[ '\u05F3\u2019-]+/u, "")
      .replace(/ {2,}/g, " ")
      .replace(/([-'\u05F3\u2019])[-'\u05F3\u2019]+/gu, "$1")
      .slice(0, NAME_MAX);
  }

  function sanitizeEmail(value) {
    var cleaned = value.replace(/[^A-Za-z0-9._%+@-]/g, "");
    var at = cleaned.indexOf("@");
    if (at !== -1) {
      cleaned = cleaned.slice(0, at + 1) + cleaned.slice(at + 1).replace(/@/g, "").replace(/[_%+]/g, "");
    }
    return cleaned.replace(/\.{2,}/g, ".").replace(/^\./, "").replace("@.", "@").slice(0, 254);
  }

  function sanitizePhone(value) {
    var hasPlus = value.trim().charAt(0) === "+";
    var digits = value.replace(/\D/g, "");
    if (hasPlus) return "+" + digits.slice(0, INTL_PHONE_MAX);
    return digits.slice(0, LOCAL_PHONE_MAX);
  }

  function sanitizeMessage(value) {
    return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, MESSAGE_MAX);
  }

  function validateName(value) {
    var trimmed = value.trim();
    if (!trimmed) return "nameRequired";
    if ((trimmed.match(/\p{L}/gu) || []).length < 2) return "nameInvalid";
    if (!/^[\p{L}\p{M}]([\p{L}\p{M} '\u05F3\u2019-]*[\p{L}\p{M}'\u05F3\u2019])?$/u.test(trimmed)) return "nameInvalid";
    return "";
  }

  function validateEmail(value) {
    var trimmed = value.trim();
    if (!trimmed) return "emailRequired";
    var local = trimmed.split("@")[0];
    if (!EMAIL_PATTERN.test(trimmed) || local.length > 64 || /^\.|\.$/.test(local) || /\.\./.test(trimmed)) {
      return "emailInvalid";
    }
    return "";
  }

  function validatePhone(value) {
    var trimmed = value.trim();
    if (!trimmed) return "phoneRequired";
    if (!LOCAL_PHONE_PATTERN.test(trimmed) && !INTL_PHONE_PATTERN.test(trimmed)) return "phoneInvalid";
    return "";
  }

  function validateMessage(value) {
    var trimmed = value.trim();
    if (!trimmed) return "messageRequired";
    if (trimmed.length < MESSAGE_MIN) return "messageShort";
    return "";
  }

  var FIELDS = {
    name: { sanitize: sanitizeName, validate: validateName, allowed: /^[\p{L}\p{M} '\u05F3\u2019-]$/u },
    email: { sanitize: sanitizeEmail, validate: validateEmail, allowed: /^[A-Za-z0-9._%+@-]$/ },
    phone: { sanitize: sanitizePhone, validate: validatePhone, allowed: /^[0-9+]$/ },
    message: { sanitize: sanitizeMessage, validate: validateMessage }
  };

  var FIELD_ORDER = ["name", "email", "phone", "message"];
  var submitButton = form.querySelector('button[type="submit"]');
  var status = form.querySelector(".contact-status");
  var counter = document.getElementById("contact-message-count");
  var endpoint = form.getAttribute("data-endpoint");

  form.noValidate = true;

  function setFieldError(input, key) {
    var field = input.closest(".field");
    var error = document.getElementById(input.id + "-error");
    if (!field || !error) return;
    field.classList.toggle("is-invalid", Boolean(key));
    if (key) {
      input.setAttribute("aria-invalid", "true");
      error.setAttribute("data-copy", key);
      error.textContent = t(key);
      error.hidden = false;
    } else {
      input.removeAttribute("aria-invalid");
      error.removeAttribute("data-copy");
      error.textContent = "";
      error.hidden = true;
    }
  }

  function setStatus(key, isError) {
    if (!status) return;
    if (!key) {
      status.hidden = true;
      status.textContent = "";
      status.removeAttribute("data-copy");
      status.classList.remove("is-error");
      return;
    }
    status.setAttribute("data-copy", key);
    status.textContent = t(key);
    status.classList.toggle("is-error", Boolean(isError));
    status.hidden = false;
  }

  function setBusy(busy) {
    if (!submitButton) return;
    submitButton.disabled = busy;
    if (busy) {
      submitButton.setAttribute("aria-busy", "true");
    } else {
      submitButton.removeAttribute("aria-busy");
    }
    refreshFormCopy();
  }

  function updateCounter() {
    if (!counter) return;
    var length = form.elements.message.value.length;
    counter.textContent = length + " / " + MESSAGE_MAX;
    counter.classList.toggle("is-near-limit", length >= MESSAGE_MAX * 0.9);
  }

  function applySanitizer(input, rules) {
    var value = input.value;
    var next = rules.sanitize(value);
    if (next === value) return;
    var caret = null;
    try {
      caret = input.selectionStart;
    } catch (e) {}
    input.value = next;
    if (caret === null) return;
    var position = Math.min(rules.sanitize(value.slice(0, caret)).length, next.length);
    try {
      input.setSelectionRange(position, position);
    } catch (e) {}
  }

  FIELD_ORDER.forEach(function (key) {
    var input = form.elements[key];
    var rules = FIELDS[key];
    if (!input || !rules) return;

    input.addEventListener("beforeinput", function (event) {
      if (!rules.allowed || event.isComposing) return;
      if (event.inputType !== "insertText" || typeof event.data !== "string") return;
      var chars = Array.from(event.data);
      if (!chars.every(function (char) { return rules.allowed.test(char); })) {
        event.preventDefault();
      }
    });

    input.addEventListener("input", function (event) {
      if (event.isComposing) return;
      applySanitizer(input, rules);
      if (key === "message") updateCounter();
      if (input.getAttribute("aria-invalid") === "true") {
        setFieldError(input, rules.validate(input.value));
      }
      setStatus(null);
    });

    input.addEventListener("compositionend", function () {
      applySanitizer(input, rules);
      if (key === "message") updateCounter();
    });

    input.addEventListener("blur", function () {
      if (key !== "message" && input.value !== input.value.trim()) {
        input.value = input.value.trim();
      }
      if (input.value) setFieldError(input, rules.validate(input.value));
    });
  });

  updateCounter();

  function collectValues() {
    var values = {};
    var firstInvalid = null;
    FIELD_ORDER.forEach(function (key) {
      var input = form.elements[key];
      var rules = FIELDS[key];
      input.value = rules.sanitize(input.value);
      if (key !== "message") input.value = input.value.trim();
      var error = rules.validate(input.value);
      setFieldError(input, error);
      if (error && !firstInvalid) firstInvalid = input;
      values[key] = input.value.trim();
    });
    return { values: values, firstInvalid: firstInvalid };
  }

  function postForm(payload) {
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, SUBMIT_TIMEOUT_MS) : null;
    return fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (data) {
          if (!response.ok || String(data.success) !== "true") {
            throw new Error(data.message || "Request failed with status " + response.status);
          }
          return data;
        });
      })
      .finally(function () {
        if (timer) clearTimeout(timer);
      });
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (submitButton && submitButton.disabled) return;
    setStatus(null);

    var result = collectValues();
    updateCounter();
    if (result.firstInvalid) {
      result.firstInvalid.focus();
      return;
    }

    if (form.elements._honey && form.elements._honey.value) {
      form.reset();
      updateCounter();
      setStatus("sent");
      return;
    }

    if (!endpoint) {
      setStatus("failed", true);
      return;
    }

    if (navigator.onLine === false) {
      setStatus("offline", true);
      return;
    }

    var values = result.values;
    var payload = {
      name: values.name,
      email: values.email,
      phone: values.phone,
      message: values.message,
      language: currentLang(),
      page: window.location.href,
      _replyto: values.email,
      _subject: "Rnak support request from " + values.name,
      _template: "table",
      _captcha: "false"
    };

    setBusy(true);
    postForm(payload)
      .then(function () {
        form.reset();
        FIELD_ORDER.forEach(function (key) {
          setFieldError(form.elements[key], null);
        });
        updateCounter();
        setStatus("sent");
      })
      .catch(function (error) {
        console.error("Contact form submission failed:", error);
        setStatus(navigator.onLine === false ? "offline" : "failed", true);
      })
      .finally(function () {
        setBusy(false);
      });
  });
})();
