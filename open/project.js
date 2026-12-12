// The repository-link page's header: the project's icon, name, author and
// description, read from its pyproject.toml as the app's project page shows
// them. Everything read here comes from strangers: it goes in as text, colours
// only as a known name or #RRGGBB, and images only from the repository itself.
var PyPromptHeader = (function () {
  // ProjectColor.swift: system colours, light and dark.
  var named = {
    red: ["#ff3b30", "#ff453a"], orange: ["#ff9500", "#ff9f0a"],
    yellow: ["#ffcc00", "#ffd60a"], green: ["#34c759", "#30d158"],
    mint: ["#00c7be", "#63e6e2"], teal: ["#30b0c7", "#40c8e0"],
    cyan: ["#32ade6", "#64d2ff"], blue: ["#007aff", "#0a84ff"],
    indigo: ["#5856d6", "#5e5ce6"], purple: ["#af52de", "#bf5af2"],
    pink: ["#ff2d55", "#ff375f"], brown: ["#a2845e", "#ac8e68"],
    gray: ["#8e8e93", "#8e8e93"], grey: ["#8e8e93", "#8e8e93"]
  };
  var palette = ["teal", "indigo", "green", "orange", "pink", "blue", "purple"];

  // SF Symbols may not be used on the web: the ones projects use most, as
  // look-alikes from Lucide (icons/, ISC). Any other symbol gets the letter tile.
  var symbols = {
    "app.dashed": "square-dashed", "app": "square-dashed", "app.grid": "layout-grid",
    "square.grid.2x2": "layout-grid", "shippingbox": "package", "cube": "box",
    "globe": "globe", "globe.americas": "globe", "globe.europe.africa": "globe",
    "chart.bar": "chart-column", "chart.line.uptrend.xyaxis": "chart-line",
    "chart.xyaxis.line": "chart-line", "chart.pie": "chart-pie",
    "gamecontroller": "gamepad-2", "atom": "atom", "function": "square-function",
    "sum": "sigma", "brain": "brain", "brain.head.profile": "brain", "cpu": "cpu",
    "terminal": "terminal", "apple.terminal": "terminal", "hammer": "hammer",
    "wrench": "wrench", "wrench.and.screwdriver": "wrench", "gearshape": "settings",
    "gear": "settings", "sparkles": "sparkles", "star": "star", "heart": "heart",
    "book": "book-open", "book.closed": "book", "text.book.closed": "book",
    "graduationcap": "graduation-cap", "photo": "image", "camera": "camera",
    "map": "map", "leaf": "leaf", "flame": "flame", "bolt": "zap", "sun.max": "sun",
    "moon": "moon", "moon.stars": "moon", "cloud": "cloud", "puzzlepiece": "puzzle",
    "paintpalette": "palette", "paintbrush": "paintbrush", "pencil": "pencil",
    "die.face.5": "dices", "dice": "dices", "flask": "flask-conical",
    "testtube.2": "flask-conical", "waveform": "audio-waveform",
    "doc.text": "file-text", "network": "network", "person": "user",
    "house": "house", "airplane.departure": "rocket", "ladybug": "bug",
    "ant": "bug", "lightbulb": "lightbulb", "trophy": "trophy",
    "cpu.fill": "cpu", "desktopcomputer": "terminal", "plusminus": "calculator",
    "x.squareroot": "calculator", "number": "calculator", "face.smiling": "bot",
    "sparkles.rectangle.stack": "sparkles"
  };
  // Variants draw the same look-alike: star.fill, play.circle.fill.
  var variants = { fill: true, circle: true, square: true, rectangle: true };

  function lucide(symbol) {
    var parts = symbol.split(".");
    while (parts.length) {
      var name = symbols[parts.join(".")];
      if (name) return name;
      if (!variants[parts[parts.length - 1]]) return null;
      parts.pop();
    }
    return null;
  }

  // Swift sums unicode scalars, so this iterates code points, not UTF-16 units.
  function fallbackColor(name) {
    var sum = 0;
    for (var ch of name) sum += ch.codePointAt(0);
    return palette[sum % palette.length];
  }

  // [light, dark] for a value the app accepts; null for anything else.
  function parseColor(value) {
    if (typeof value !== "string") return null;
    value = value.trim().toLowerCase();
    if (named[value]) return named[value];
    return /^#[0-9a-f]{6}$/.test(value) ? [value, value] : null;
  }

  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function hex(c) {
    return "#" + c.map(function (v) {
      return Math.round(v).toString(16).padStart(2, "0");
    }).join("");
  }
  function luminance(c) {
    var l = c.map(function (v) {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2];
  }
  function contrast(a, b) {
    var x = luminance(a), y = luminance(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  // The tint moved towards `toward` until text in it reads on `background`.
  function readable(tint, background, toward) {
    var c = rgb(tint), bg = rgb(background);
    for (var i = 0; i < 20 && contrast(c, bg) < 4.5; i++) {
      c = c.map(function (v, k) { return v + (toward[k] - v) * 0.12; });
    }
    return hex(c);
  }

  function setTint(pair) {
    var style = document.documentElement.style;
    var light = pair[0], dark = pair[1];
    style.setProperty("--tint-light", light);
    style.setProperty("--tint-dark", dark);
    // Text links: yellow, mint and cyan are too pale on white as they are.
    style.setProperty("--tint-text-light", readable(light, "#ffffff", [0, 0, 0]));
    style.setProperty("--tint-text-dark", readable(dark, "#000000", [255, 255, 255]));
    // Button labels: white, unless the tint is too light for it.
    style.setProperty("--on-tint-light", luminance(rgb(light)) > 0.45 ? "#1c1c1e" : "#ffffff");
    style.setProperty("--on-tint-dark", luminance(rgb(dark)) > 0.45 ? "#1c1c1e" : "#ffffff");
  }

  function clamp(text, max) {
    var chars = Array.from(text.replace(/\s+/g, " ").trim());
    return chars.length > max ? chars.slice(0, max - 1).join("").trimEnd() + "…" : chars.join("");
  }

  function text(value) {
    return typeof value === "string" ? value : "";
  }

  // --- A small TOML reader: tables, dotted keys, strings, arrays and inline
  // tables, which is all the six keys need. Other values are skipped as raw
  // text. A file it can't follow gives null and the page keeps its fallback.
  function parseToml(source) {
    var i = 0, n = source.length, root = {}, table = root;

    function fail() { throw new Error("toml"); }
    function skipSpace() {
      while (i < n && (source[i] === " " || source[i] === "\t")) i++;
    }
    function skipAll() {
      for (;;) {
        skipSpace();
        if (source[i] === "#") while (i < n && source[i] !== "\n") i++;
        else if (source[i] === "\n" || source[i] === "\r") i++;
        else return;
      }
    }
    function endOfLine() {
      skipSpace();
      if (source[i] === "#") while (i < n && source[i] !== "\n") i++;
      if (i < n && source[i] !== "\n" && source[i] !== "\r") fail();
    }
    function basicString() {
      var multi = source.startsWith('"""', i);
      i += multi ? 3 : 1;
      if (multi && source[i] === "\n") i++;
      var out = "";
      for (;;) {
        if (i >= n) fail();
        if (multi ? source.startsWith('"""', i) : source[i] === '"') {
          i += multi ? 3 : 1;
          return out;
        }
        var ch = source[i++];
        if (!multi && ch === "\n") fail();
        if (ch !== "\\") { out += ch; continue; }
        var e = source[i++];
        var simple = { b: "\b", t: "\t", n: "\n", f: "\f", r: "\r", '"': '"', "\\": "\\" };
        if (simple[e] !== undefined) out += simple[e];
        else if (e === "u" || e === "U") {
          var len = e === "u" ? 4 : 8, code = parseInt(source.substr(i, len), 16);
          if (isNaN(code) || code > 0x10ffff) fail();
          out += String.fromCodePoint(code);
          i += len;
        } else if (multi && /\s/.test(e)) {
          while (i < n && /\s/.test(source[i])) i++;
        } else fail();
      }
    }
    function literalString() {
      var multi = source.startsWith("'''", i);
      var close = multi ? "'''" : "'";
      i += close.length;
      if (multi && source[i] === "\n") i++;
      var end = source.indexOf(close, i);
      if (end < 0) fail();
      var out = source.slice(i, end);
      if (!multi && out.indexOf("\n") >= 0) fail();
      i = end + close.length;
      return out;
    }
    function key() {
      var parts = [];
      for (;;) {
        skipSpace();
        if (source[i] === '"') parts.push(basicString());
        else if (source[i] === "'") parts.push(literalString());
        else {
          var m = /^[A-Za-z0-9_-]+/.exec(source.slice(i, i + 200));
          if (!m) fail();
          parts.push(m[0]);
          i += m[0].length;
        }
        skipSpace();
        if (source[i] !== ".") return parts;
        i++;
      }
    }
    function descend(from, parts) {
      var t = from;
      for (var k = 0; k < parts.length; k++) {
        var next = t[parts[k]];
        if (Array.isArray(next)) next = next[next.length - 1];
        if (next === undefined) next = t[parts[k]] = {};
        if (typeof next !== "object" || next === null) fail();
        t = next;
      }
      return t;
    }
    function value() {
      skipSpace();
      var ch = source[i];
      if (ch === '"') return basicString();
      if (ch === "'") return literalString();
      if (ch === "[") {
        i++;
        var list = [];
        for (;;) {
          skipAll();
          if (source[i] === "]") { i++; return list; }
          list.push(value());
          skipAll();
          if (source[i] === ",") i++;
          else if (source[i] !== "]") fail();
        }
      }
      if (ch === "{") {
        i++;
        var inline = {};
        skipSpace();
        if (source[i] === "}") { i++; return inline; }
        for (;;) {
          var parts = key();
          if (source[i] !== "=") fail();
          i++;
          var t = descend(inline, parts.slice(0, -1));
          t[parts[parts.length - 1]] = value();
          skipSpace();
          if (source[i] === "}") { i++; return inline; }
          if (source[i] !== ",") fail();
          i++;
        }
      }
      // Numbers, booleans and dates: kept as their text, which nothing here reads.
      var m = /^[^\s,\]}#]+/.exec(source.slice(i, i + 100));
      if (!m) fail();
      i += m[0].length;
      return m[0];
    }

    for (;;) {
      skipAll();
      if (i >= n) return root;
      if (source[i] === "[") {
        var array = source[i + 1] === "[";
        i += array ? 2 : 1;
        var parts = key();
        if (source[i] !== "]" || (array && source[i + 1] !== "]")) fail();
        i += array ? 2 : 1;
        if (array) {
          var parent = descend(root, parts.slice(0, -1)), last = parts[parts.length - 1];
          if (!Array.isArray(parent[last])) parent[last] = [];
          table = {};
          parent[last].push(table);
        } else {
          table = descend(root, parts);
        }
      } else {
        var path = key();
        if (source[i] !== "=") fail();
        i++;
        var target = descend(table, path.slice(0, -1));
        target[path[path.length - 1]] = value();
      }
      endOfLine();
    }
  }

  // The six keys the app reads; missing ones are empty.
  function metadata(toml) {
    var data;
    try { data = parseToml(toml); } catch (e) { return null; }
    var project = data.project && typeof data.project === "object" ? data.project : {};
    var tool = data.tool && data.tool.pyprompt && typeof data.tool.pyprompt === "object"
      ? data.tool.pyprompt : {};
    var author = "";
    (Array.isArray(project.authors) ? project.authors : []).some(function (a) {
      author = a && typeof a === "object" ? text(a.name).trim() : "";
      return author !== "";
    });
    return {
      displayName: text(tool.name).trim(),
      projectName: text(project.name).trim(),
      description: text(project.description).trim(),
      author: author,
      color: text(tool.color),
      icon: text(tool.icon).trim()
    };
  }

  // An image inside the repository, by a relative path: no scheme, no leading
  // slash, no "..", and a format every browser shows (not HEIC).
  function imagePath(value) {
    if (!/\.(png|jpe?g)$/i.test(value)) return null;
    if (/[:\\?#]/.test(value) || value.charAt(0) === "/") return null;
    var parts = value.split("/").filter(function (p) { return p !== "" && p !== "."; });
    if (!parts.length || parts.some(function (p) { return p === ".."; })) return null;
    return parts.map(encodeURIComponent).join("/");
  }

  // --- The header on the page.
  var els = {};
  function el(id) { return els[id] || (els[id] = document.getElementById(id)); }

  function showLetter(name) {
    var tile = el("project-tile");
    tile.className = "tile tile-letter";
    el("project-tile-letter").textContent = (Array.from(name.trim())[0] || "?").toUpperCase();
    el("project-tile-image").hidden = true;
  }
  function showSymbol(file) {
    var tile = el("project-tile");
    tile.className = "tile tile-symbol";
    tile.style.setProperty("--symbol", "url('/open/icons/" + file + ".svg')");
    el("project-tile-image").hidden = true;
  }
  function showImage(url, name) {
    var img = el("project-tile-image");
    img.onload = function () {
      el("project-tile").className = "tile tile-image";
      img.hidden = false;
    };
    img.onerror = function () { showLetter(name); };
    img.src = url;
  }

  function render(project, meta) {
    var repoName = project.name;
    var name = clamp(meta && (meta.displayName || meta.projectName) || repoName, 60);
    el("project-name").textContent = name;
    document.title = name + " — PyPrompt";

    setTint(parseColor(meta && meta.color) || named[fallbackColor(repoName)]);

    var author = meta ? clamp(meta.author, 60) : "";
    el("project-author").textContent = author ? "by " + author : "";
    el("project-author").hidden = !author;
    var description = meta ? clamp(meta.description, 200) : "";
    el("project-description").textContent = description;
    el("project-description").hidden = !description;

    if (!meta) return showLetter(name);
    var icon = meta.icon || "app.dashed";
    var path = imagePath(icon);
    if (path) {
      showLetter(name);
      showImage(project.raw + path, name);
    } else {
      var file = /\.(heic|png|jpe?g)$/i.test(icon) ? null : lucide(icon);
      if (file) showSymbol(file); else showLetter(name);
    }
  }

  return {
    // The fallback at once, then the project's own, if its pyproject.toml can be read.
    show: function (project) {
      render(project, null);
      if (!project.raw || !window.fetch) return;
      var controller = window.AbortController ? new AbortController() : null;
      var timer = controller && setTimeout(function () { controller.abort(); }, 3000);
      fetch(project.raw + "pyproject.toml", {
        signal: controller ? controller.signal : undefined,
        credentials: "omit",
        referrerPolicy: "no-referrer"
      }).then(function (response) {
        if (!response.ok) throw new Error(response.status);
        return response.text();
      }).then(function (toml) {
        var meta = metadata(toml.slice(0, 100000));
        if (meta) render(project, meta);
      }).catch(function () {
        // Private, missing, slow or not TOML: the fallback stays.
      }).then(function () {
        if (timer) clearTimeout(timer);
      });
    },
    // For the tests in the browser console.
    _parseToml: parseToml, _metadata: metadata, _imagePath: imagePath,
    _fallbackColor: fallbackColor, _lucide: lucide
  };
})();
