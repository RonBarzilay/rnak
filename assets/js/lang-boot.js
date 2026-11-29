(function () {
  var lang = "en";
  var theme = "light";
  try {
    var fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (fromUrl === "he" || fromUrl === "en") {
      lang = fromUrl;
      localStorage.setItem("rnak-lang", lang);
    } else if (localStorage.getItem("rnak-lang") === "he") {
      lang = "he";
    }
    if (localStorage.getItem("rnak-theme") === "dark") theme = "dark";
  } catch (e) {}
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
  document.documentElement.setAttribute("data-theme", theme);
})();
