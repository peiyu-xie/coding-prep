(function () {
  "use strict";

  var app = document.getElementById("app");
  var problems = [];
  var DIFF_ORDER = { Easy: 0, Medium: 1, Hard: 2 };
  var STATUS_LABEL = { solved: "Solved", review: "Needs review", todo: "To do" };
  // Section order on a problem page; anything else follows in file order.
  var SECTION_ORDER = ["question", "my answer", "line by line", "clean version", "complexity", "tips", "mistakes i made", "mistakes to avoid", "follow-ups"];

  // ---------- helpers ----------
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function md(text) {
    return window.marked ? marked.parse(text || "") : "<pre>" + esc(text) + "</pre>";
  }
  function store(key, value) {
    try {
      if (value === undefined) return localStorage.getItem(key);
      localStorage.setItem(key, value);
    } catch (e) { return null; }
  }
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  function unique(list) { return list.filter(function (v, i) { return list.indexOf(v) === i; }); }

  function chip(text, cls) { return '<span class="chip ' + (cls || "") + '">' + esc(text) + "</span>"; }
  function complexityChips(p) {
    var out = "";
    if (p.time) out += chip("Time " + p.time, "mono");
    if (p.space) out += chip("Space " + p.space, "mono");
    return out;
  }

  // ---------- theme ----------
  function currentTheme() {
    var t = document.documentElement.getAttribute("data-theme");
    if (t) return t;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncHljsTheme() {
    var dark = currentTheme() === "dark";
    document.getElementById("hljs-dark").disabled = !dark;
    document.getElementById("hljs-light").disabled = dark;
  }
  document.getElementById("theme-toggle").addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store("theme", next);
    syncHljsTheme();
  });
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", syncHljsTheme);
  }
  syncHljsTheme();

  // ---------- list view ----------
  var filters = { q: "", topic: "", difficulty: "", status: "", sort: "number" };
  try {
    var saved = JSON.parse(sessionStorage.getItem("filters") || "null");
    if (saved) filters = Object.assign(filters, saved);
  } catch (e) {}

  function saveFilters() {
    try { sessionStorage.setItem("filters", JSON.stringify(filters)); } catch (e) {}
  }

  function matches(p) {
    if (filters.topic && p.topic !== filters.topic) return false;
    if (filters.difficulty && p.difficulty !== filters.difficulty) return false;
    if (filters.status && p.status !== filters.status) return false;
    if (filters.q) {
      var hay = [p.title, p.topic, p.source, (p.tags || []).join(" "), "q" + p.number]
        .concat(p.sections.map(function (s) { return s.body; }))
        .join(" ").toLowerCase();
      var words = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
      for (var i = 0; i < words.length; i++) if (hay.indexOf(words[i]) < 0) return false;
    }
    return true;
  }

  function sorted(list) {
    var by = {
      number: function (a, b) { return a.number - b.number; },
      recent: function (a, b) { return (b.date || "").localeCompare(a.date || "") || b.number - a.number; },
      difficulty: function (a, b) { return DIFF_ORDER[a.difficulty] - DIFF_ORDER[b.difficulty] || a.number - b.number; },
      title: function (a, b) { return a.title.localeCompare(b.title); }
    }[filters.sort] || function (a, b) { return a.number - b.number; };
    return list.slice().sort(by);
  }

  function rowHtml(p) {
    return '<li><a class="prow" href="#/p/' + esc(p.id) + '">' +
      '<span class="dot ' + esc(p.status) + '" title="' + esc(STATUS_LABEL[p.status]) + '"></span>' +
      '<span class="ptitle"><span class="pnum">Q' + p.number + ".</span>" + esc(p.title) + "</span>" +
      '<span class="pdate">' + esc(p.date || "") + "</span>" +
      '<span class="pmeta">' + chip(p.difficulty, p.difficulty) + chip(p.topic) +
      (p.source ? chip(p.source) : "") + complexityChips(p) + "</span>" +
      "</a></li>";
  }

  function renderListRows() {
    var shown = sorted(problems.filter(matches));
    document.getElementById("plist").innerHTML = shown.length
      ? shown.map(rowHtml).join("")
      : '<li class="empty">No problems match these filters.</li>';
    document.getElementById("count").textContent = shown.length + " of " + problems.length + " shown";
  }

  function option(value, label, selected) {
    return '<option value="' + esc(value) + '"' + (selected ? " selected" : "") + ">" + esc(label) + "</option>";
  }

  function renderList() {
    document.title = "Coding Prep Log";
    var solved = problems.filter(function (p) { return p.status === "solved"; }).length;
    var review = problems.filter(function (p) { return p.status === "review"; }).length;
    var topics = unique(problems.map(function (p) { return p.topic; })).sort();
    var last = problems.map(function (p) { return p.date || ""; }).sort().pop() || "—";

    app.innerHTML =
      '<section class="hero"><h1>Coding Prep Log</h1>' +
      "<p>Every practice question I've worked through: the question, my answer, tips, complexity and follow-ups.</p></section>" +
      '<div class="stats">' +
      '<div class="stat"><div class="num">' + problems.length + '</div><div class="lbl">Logged</div></div>' +
      '<div class="stat"><div class="num">' + solved + '</div><div class="lbl">Solved</div></div>' +
      '<div class="stat"><div class="num">' + review + '</div><div class="lbl">Need review</div></div>' +
      '<div class="stat"><div class="num" style="font-size:16px;padding-top:5px">' + esc(last) + '</div><div class="lbl">Last solved</div></div>' +
      "</div>" +
      '<div class="filters" role="search">' +
      '<input id="f-q" type="search" placeholder="Search title, topic, code…  ( / )" aria-label="Search" value="' + esc(filters.q) + '">' +
      '<select id="f-topic" aria-label="Topic">' + option("", "All topics", !filters.topic) +
      topics.map(function (t) { return option(t, t, filters.topic === t); }).join("") + "</select>" +
      '<select id="f-difficulty" aria-label="Difficulty">' + option("", "Any difficulty", !filters.difficulty) +
      ["Easy", "Medium", "Hard"].map(function (d) { return option(d, d, filters.difficulty === d); }).join("") + "</select>" +
      '<select id="f-status" aria-label="Status">' + option("", "Any status", !filters.status) +
      ["solved", "review", "todo"].map(function (s) { return option(s, STATUS_LABEL[s], filters.status === s); }).join("") + "</select>" +
      '<select id="f-sort" aria-label="Sort">' +
      option("number", "Sort: number", filters.sort === "number") +
      option("recent", "Sort: most recent", filters.sort === "recent") +
      option("difficulty", "Sort: difficulty", filters.sort === "difficulty") +
      option("title", "Sort: title", filters.sort === "title") + "</select>" +
      '<span id="count" class="count"></span>' +
      "</div>" +
      '<ul id="plist" class="plist"></ul>';

    [["f-q", "q", "input"], ["f-topic", "topic", "change"], ["f-difficulty", "difficulty", "change"],
     ["f-status", "status", "change"], ["f-sort", "sort", "change"]].forEach(function (f) {
      document.getElementById(f[0]).addEventListener(f[2], function (e) {
        filters[f[1]] = e.target.value;
        saveFilters();
        renderListRows();
      });
    });
    renderListRows();
  }

  // ---------- topics view ----------
  function renderTopics() {
    document.title = "Topics · Coding Prep Log";
    var topics = unique(problems.map(function (p) { return p.topic; })).sort();
    app.innerHTML = '<section class="hero"><h1>Topics</h1><p>Questions grouped by pattern.</p></section>' +
      '<div class="topic-grid">' + topics.map(function (t) {
        var items = problems.filter(function (p) { return p.topic === t; });
        var done = items.filter(function (p) { return p.status === "solved"; }).length;
        return '<a class="topic-card" href="#/topic/' + slug(t) + '"><div class="tname">' + esc(t) +
          '</div><div class="tcount">' + items.length + " logged · " + done + " solved</div></a>";
      }).join("") + "</div>";
  }

  function openTopic(s) {
    var t = unique(problems.map(function (p) { return p.topic; })).filter(function (x) { return slug(x) === s; })[0];
    filters = { q: "", topic: t || "", difficulty: "", status: "", sort: "number" };
    saveFilters();
    location.hash = "#/";
  }

  // ---------- detail view ----------
  function sectionClass(title) {
    var k = title.toLowerCase();
    if (k.indexOf("tip") === 0) return "tips";
    if (k.indexOf("mistake") === 0) return "mistakes";
    if (k.indexOf("follow") === 0) return "followups";
    return "";
  }

  // "Follow-ups" bodies use "### question" + answer paragraphs; show each as a collapsible.
  function followupsHtml(body) {
    var parts = body.split(/^###\s+/m);
    var intro = parts.shift().trim();
    if (!parts.length) return md(body);
    return (intro ? md(intro) : "") + parts.map(function (part) {
      var nl = part.indexOf("\n");
      var q = nl < 0 ? part : part.slice(0, nl);
      var a = nl < 0 ? "" : part.slice(nl + 1);
      var summary = window.marked ? marked.parseInline(q.trim()) : esc(q.trim());
      return '<details class="followup"><summary>' + summary + "</summary><div>" + md(a) + "</div></details>";
    }).join("");
  }

  function renderDetail(id) {
    var idx = -1;
    var ordered = problems.slice().sort(function (a, b) { return a.number - b.number; });
    for (var i = 0; i < ordered.length; i++) if (ordered[i].id === id) idx = i;
    if (idx < 0) {
      app.innerHTML = '<p class="crumbs"><a href="#/">Problems</a></p><p>Problem not found.</p>';
      return;
    }
    var p = ordered[idx];
    document.title = "Q" + p.number + ". " + p.title + " · Coding Prep Log";

    var secs = p.sections.slice().sort(function (a, b) {
      var ia = SECTION_ORDER.indexOf(a.title.toLowerCase()), ib = SECTION_ORDER.indexOf(b.title.toLowerCase());
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
    });

    var prev = ordered[idx - 1], next = ordered[idx + 1];
    app.innerHTML =
      '<p class="crumbs"><a href="#/">Problems</a> / Q' + p.number + "</p>" +
      '<h1 class="detail-title">Q' + p.number + ". " + esc(p.title) + "</h1>" +
      '<div class="detail-meta">' + chip(p.difficulty, p.difficulty) + chip(p.topic) +
      (p.source ? chip(p.source) : "") + chip(STATUS_LABEL[p.status], "status-" + p.status) +
      complexityChips(p) + (p.date ? chip(p.date) : "") +
      (p.tags || []).map(function (t) { return chip("#" + t); }).join("") + "</div>" +
      secs.map(function (s) {
        var cls = sectionClass(s.title);
        var body = cls === "followups" ? followupsHtml(s.body) : md(s.body);
        return '<section class="section ' + cls + '"><h2>' + esc(s.title) + "</h2>" + body + "</section>";
      }).join("") +
      '<nav class="pager">' +
      (prev ? '<a href="#/p/' + esc(prev.id) + '">← Q' + prev.number + ". " + esc(prev.title) + "</a>" : "<span></span>") +
      (next ? '<a href="#/p/' + esc(next.id) + '">Q' + next.number + ". " + esc(next.title) + " →</a>" : "<span></span>") +
      "</nav>";

    decorateCode();
    window.scrollTo(0, 0);
  }

  // Syntax highlighting + copy buttons for every code block in the view.
  function decorateCode() {
    app.querySelectorAll("pre code").forEach(function (block) {
      if (window.hljs) hljs.highlightElement(block);
      var btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.type = "button";
      btn.textContent = "Copy";
      btn.addEventListener("click", function () {
        var done = function () { btn.textContent = "Copied"; setTimeout(function () { btn.textContent = "Copy"; }, 1200); };
        if (navigator.clipboard) navigator.clipboard.writeText(block.innerText).then(done, function () {});
      });
      block.parentNode.appendChild(btn);
    });
  }

  // ---------- reference notes (notes/<slug>.md) ----------
  var NOTES = {
    "data-structures": "Python Data Structures",
    "functions": "Common Python Functions",
    "classes": "Python Classes"
  };
  var noteCache = {};

  function renderNote(name, anchor) {
    if (!NOTES[name]) {
      app.innerHTML = '<p class="crumbs"><a href="#/">Problems</a></p><p>Page not found.</p>';
      return;
    }
    document.title = NOTES[name] + " · Coding Prep Log";
    var show = function (text) {
      // "# Title", an intro, then one card per "## " section.
      var parts = text.split(/^## /m);
      var head = parts.shift();
      var title = (head.match(/^# (.+)$/m) || [, NOTES[name]])[1];
      var intro = head.replace(/^# .+$/m, "").trim();
      var secs = parts.map(function (part) {
        var nl = part.indexOf("\n");
        var h = (nl < 0 ? part : part.slice(0, nl)).trim();
        return { title: h, id: slug(h), body: nl < 0 ? "" : part.slice(nl + 1) };
      });
      var others = Object.keys(NOTES).filter(function (k) { return k !== name; });
      app.innerHTML =
        '<p class="crumbs"><a href="#/">Problems</a> / Reference</p>' +
        '<h1 class="detail-title">' + esc(title) + "</h1>" +
        (intro ? '<div class="note-intro">' + md(intro) + "</div>" : "") +
        '<nav class="toc" aria-label="On this page">' + secs.map(function (s) {
          return '<a href="#/notes/' + name + "/" + s.id + '">' + esc(s.title) + "</a>";
        }).join("") + "</nav>" +
        secs.map(function (s) {
          return '<section class="section note" id="sec-' + s.id + '"><h2>' + esc(s.title) + "</h2>" + md(s.body) + "</section>";
        }).join("") +
        '<nav class="pager" aria-label="Other reference pages">' + others.map(function (k) {
          return '<a href="#/notes/' + k + '">' + esc(NOTES[k]) + ' →</a>';
        }).join("") + '</nav>';
      decorateCode();
      var target = anchor && document.getElementById("sec-" + anchor);
      if (target) target.scrollIntoView(); else window.scrollTo(0, 0);
    };
    if (noteCache[name]) return show(noteCache[name]);
    app.innerHTML = '<p class="muted">Loading…</p>';
    fetch("notes/" + name + ".md", { cache: "no-cache" })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); })
      .then(function (text) { noteCache[name] = text; show(text); })
      .catch(function (err) { app.innerHTML = "<p>Could not load this page (" + esc(err.message) + ").</p>"; });
  }

  // ---------- router ----------
  function route() {
    var h = location.hash.replace(/^#\/?/, "");
    if (h.indexOf("p/") === 0) return renderDetail(decodeURIComponent(h.slice(2)));
    if (h === "topics") return renderTopics();
    if (h.indexOf("notes/") === 0) {
      var bits = h.slice(6).split("/");
      return renderNote(bits[0], bits[1]);
    }
    if (h.indexOf("topic/") === 0) return openTopic(h.slice(6));
    renderList();
  }

  document.addEventListener("keydown", function (e) {
    if (e.key === "/" && !/^(INPUT|SELECT|TEXTAREA)$/.test(document.activeElement.tagName)) {
      var box = document.getElementById("f-q");
      if (box) { e.preventDefault(); box.focus(); }
    }
  });

  fetch("data/problems.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (data) {
      problems = data;
      window.addEventListener("hashchange", route);
      route();
    })
    .catch(function (err) {
      app.innerHTML = '<p>Could not load <code>data/problems.json</code> (' + esc(err.message) +
        "). Run <code>python build.py</code>, and open the site through a web server, not as a file.</p>";
    });
})();
