
(function () {
  var base = document.currentScript.src.replace(/search\.js.*$/, "");
  var input = document.getElementById("site-search"), list = document.getElementById("search-results");
  if (!input || !list) return;
  var index = null, shown = [], active = -1;
  var clean = function (s) { return s.toLowerCase().replace(/[^a-z0-9]+/g, ""); };
  function load(then) {
    if (index) return then();
    fetch(base + "search-index.json").then(function (r) { return r.json(); }).then(function (d) {
      index = d.map(function (e) { return {t: e[0], u: e[1], k: e[2], n: clean(e[0]), a: clean(e[3] || ""), w: (e[0] + " " + (e[3] || "")).toLowerCase().split(/[^a-z0-9]+/)}; });
      then();
    });
  }
  function score(e, q, words) {
    if (e.n === q) return 100;
    if (e.n.indexOf(q) === 0) return 80;
    if (e.n.indexOf(q) > -1) return 60;
    if (e.a.indexOf(q) > -1) return 40;
    var all = words.every(function (w) { return (e.n + e.a).indexOf(w) > -1; });
    return all ? 20 : 0;
  }
  function render() {
    var raw = input.value.trim();
    if (!raw) { list.hidden = true; return; }
    var q = clean(raw), words = raw.toLowerCase().split(/\s+/).map(clean).filter(Boolean);
    shown = index.map(function (e) { return [score(e, q, words), e]; }).filter(function (x) { return x[0] > 0; })
      .sort(function (a, b) { return b[0] - a[0] || a[1].t.length - b[1].t.length; }).slice(0, 8).map(function (x) { return x[1]; });
    active = shown.length ? 0 : -1;
    list.innerHTML = shown.length ? shown.map(function (e, i) {
      var s = document.createElement("span"); s.textContent = e.t;
      return '<li class="' + (i === 0 ? "active" : "") + '"><a href="' + base + e.u + '"><span>' + s.innerHTML + "</span><small>" + e.k + "</small></a></li>";
    }).join("") : '<li class="none">No results</li>';
    list.hidden = false;
  }
  function mark() { Array.prototype.forEach.call(list.children, function (li, i) { li.className = i === active ? "active" : ""; }); }
  input.addEventListener("input", function () { load(render); });
  input.addEventListener("focus", function () { load(function () {}); });
  input.addEventListener("keydown", function (ev) {
    if (ev.key === "ArrowDown" && shown.length) { active = (active + 1) % shown.length; mark(); ev.preventDefault(); }
    else if (ev.key === "ArrowUp" && shown.length) { active = (active - 1 + shown.length) % shown.length; mark(); ev.preventDefault(); }
    else if (ev.key === "Enter" && active > -1) { location.href = base + shown[active].u; }
    else if (ev.key === "Escape") { list.hidden = true; input.blur(); }
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") { ev.preventDefault(); input.focus(); }
  });
  document.addEventListener("click", function (ev) { if (!ev.target.closest(".search")) list.hidden = true; });
})();
