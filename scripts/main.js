/**
 * Main interactive logic for the Stripe-inspired coding portfolio.
 * Zero external runtime dependencies. Reads window.PORTFOLIO_DATA safely.
 */
(function () {
  "use strict";

  var REDUCED_MOTION = Boolean(
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );

  var lastFocusedElement = null;
  var toastTimer = 0;
  var projectShotState = {};

  /* --------------------------------------------------------------------------
   * Utilities
   * ------------------------------------------------------------------------ */

  function escapeHtml(value) {
    if (value === null || value === undefined) {
      return "";
    }
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeUrl(url) {
    if (!url || typeof url !== "string") {
      return "#";
    }
    var trimmed = url.trim();
    if (!trimmed) {
      return "#";
    }
    if (
      trimmed === "#" ||
      trimmed.indexOf("#") === 0 ||
      trimmed.indexOf("https://") === 0 ||
      trimmed.indexOf("http://") === 0 ||
      trimmed.indexOf("mailto:") === 0 ||
      trimmed.indexOf("./") === 0 ||
      (trimmed.indexOf("/") === 0 && trimmed.indexOf("//") !== 0)
    ) {
      return trimmed;
    }
    // Allow safe bare relative paths (e.g. "assets/projects/warp/01.png")
    // Reject protocol-relative ("//"), backslashes, or any scheme ("javascript:", "data:", etc.)
    if (
      trimmed.indexOf("//") !== 0 &&
      trimmed.indexOf("\\") === -1 &&
      trimmed.indexOf(":") === -1 &&
      !/[\u0000-\u001F]/.test(trimmed) &&
      trimmed.split("/").indexOf("..") === -1
    ) {
      return trimmed;
    }
    return "#";
  }

  function hasExternalUrl(url) {
    if (!url || typeof url !== "string") {
      return false;
    }
    var trimmed = url.trim();
    return (
      trimmed.length > 0 &&
      trimmed !== "#" &&
      (trimmed.indexOf("https://") === 0 ||
        trimmed.indexOf("http://") === 0 ||
        trimmed.indexOf("./") === 0 ||
        trimmed.indexOf("/") === 0)
    );
  }

  function normalizeScreenshots(project) {
    var raw = project && Array.isArray(project.screenshots) ? project.screenshots : [];
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var item = raw[i];
      if (!item) {
        continue;
      }
      if (typeof item === "string") {
        out.push({
          src: safeUrl(item),
          alt: (project.title || "Project") + " screenshot " + (i + 1),
          caption: (project.title || "Project") + " — View " + (i + 1)
        });
      } else if (typeof item === "object") {
        var srcVal = item.src || item.url || "";
        if (!srcVal) {
          continue;
        }
        out.push({
          src: safeUrl(srcVal),
          alt: item.alt || item.caption || (project.title || "Project") + " screenshot " + (i + 1),
          caption: item.caption || item.alt || ""
        });
      }
    }
    return out;
  }

  function getActiveShotIndex(projectId, count) {
    if (!count || count <= 0) {
      return 0;
    }
    var raw = projectShotState[projectId];
    var idx = typeof raw === "number" && !isNaN(raw) ? raw : 0;
    return ((idx % count) + count) % count;
  }

  function arrowSvg() {
    return (
      '<svg class="arrow" viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">' +
      '<path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"></path>' +
      "</svg>"
    );
  }

  function chevronLeftSvg() {
    return (
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">' +
      '<path d="M10 3.5L5.5 8l4.5 4.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>' +
      "</svg>"
    );
  }

  function chevronRightSvg() {
    return (
      '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">' +
      '<path d="M6 3.5L10.5 8 6 12.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path>' +
      "</svg>"
    );
  }

  function flipIconSvg() {
    return (
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">' +
      '<path d="M13 8a5 5 0 0 1-8.5 3.54L3 10" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path>' +
      '<path d="M3 8a5 5 0 0 1 8.5-3.54L13 6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path>' +
      '<path d="M13 3.2V6h-2.8M3 12.8V10h2.8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path>' +
      "</svg>"
    );
  }

  function externalLinkSvg() {
    return (
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" aria-hidden="true">' +
      '<path d="M6.5 3.5H3.5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V9.5M9.5 2.5h4v4M13.5 2.5L7 9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path>' +
      "</svg>"
    );
  }

  function activityIconSvg(name) {
    var icons = {
      trophy:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>' +
        '<path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>' +
        '<path d="M4 22h16"></path>' +
        '<path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"></path>' +
        '<path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"></path>' +
        '<path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"></path>' +
        "</svg>",
      code:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<polyline points="16 18 22 12 16 6"></polyline>' +
        '<polyline points="8 6 2 12 8 18"></polyline>' +
        "</svg>",
      users:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>' +
        '<circle cx="9" cy="7" r="4"></circle>' +
        '<path d="M22 21v-2a4 4 0 0 0-3-3.87"></path>' +
        '<path d="M16 3.13a4 4 0 0 1 0 7.75"></path>' +
        "</svg>",
      globe:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="10"></circle>' +
        '<path d="M2 12h20"></path>' +
        '<path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>' +
        "</svg>",
      heart:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path>' +
        "</svg>",
      award:
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<circle cx="12" cy="8" r="6"></circle>' +
        '<path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"></path>' +
        "</svg>"
    };
    return icons[name] || icons.code;
  }

  /* --------------------------------------------------------------------------
   * Syntax Highlighter for Hero Code Card (Safe, escaped before wrapping)
   * ------------------------------------------------------------------------ */

  function highlightCode(rawCode, filename) {
    var code = String(rawCode || "");
    var ext = "";
    if (filename && filename.indexOf(".") !== -1) {
      ext = filename.split(".").pop().toLowerCase();
    }

    var lines = code.split("\n");
    return lines
      .map(function (line) {
        if (ext === "sh" || ext === "bash") {
          return highlightShellLine(line);
        }
        if (ext === "json") {
          return highlightJsonLine(line);
        }
        return highlightTsLine(line);
      })
      .join("\n");
  }

  function highlightShellLine(line) {
    var trimmed = line.trim();
    if (trimmed.indexOf("#") === 0) {
      return '<span class="tok-cm">' + escapeHtml(line) + "</span>";
    }
    var out = escapeHtml(line);
    if (trimmed.indexOf("$") === 0) {
      out = out.replace(/^(\s*)(\$)(\s)/, '$1<span class="tok-fn">$2</span>$3');
      out = out.replace(
        /(<span class="tok-fn">\$<\/span>\s+)([a-zA-Z0-9_-]+)/,
        '$1<span class="tok-kw">$2</span>'
      );
      out = out.replace(/(\s)(--?[a-zA-Z0-9-]+)/g, '$1<span class="tok-prop">$2</span>');
      return out;
    }
    out = out.replace(/^(\d{2})(\s+)(\S+)/, '<span class="tok-num">$1</span>$2<span class="tok-fn">$3</span>');
    out = out.replace(/(·)/g, '<span class="tok-punct">$1</span>');
    return out;
  }

  function highlightJsonLine(line) {
    var out = escapeHtml(line);
    out = out.replace(/(&quot;[^&]+?&quot;)(\s*:)/g, '<span class="tok-prop">$1</span>$2');
    out = out.replace(
      /(:\s*|\[|,\s*)(&quot;[^&]*?&quot;)/g,
      '$1<span class="tok-str">$2</span>'
    );
    out = out.replace(/(:\s*)(\d+(?:\.\d+)?)/g, '$1<span class="tok-num">$2</span>');
    out = out.replace(/(:\s*)(true|false|null)\b/g, '$1<span class="tok-bool">$2</span>');
    return out;
  }

  function highlightTsLine(line) {
    var trimmed = line.trim();
    if (trimmed.indexOf("//") === 0) {
      return '<span class="tok-cm">' + escapeHtml(line) + "</span>";
    }
    var re =
      /(\/\/.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`)|\b(true|false|null)\b|\b(const|let|var|export|import|from|type|interface|return|async|await|new)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_][A-Za-z0-9_]*)(?=\s*:)/g;
    var result = "";
    var lastIndex = 0;
    var match;

    while ((match = re.exec(line)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(line.slice(lastIndex, match.index));
      }
      if (match[1]) {
        result += '<span class="tok-cm">' + escapeHtml(match[1]) + "</span>";
      } else if (match[2]) {
        result += '<span class="tok-str">' + escapeHtml(match[2]) + "</span>";
      } else if (match[3]) {
        result += '<span class="tok-bool">' + escapeHtml(match[3]) + "</span>";
      } else if (match[4]) {
        result += '<span class="tok-kw">' + escapeHtml(match[4]) + "</span>";
      } else if (match[5]) {
        result += '<span class="tok-num">' + escapeHtml(match[5]) + "</span>";
      } else if (match[6]) {
        result += '<span class="tok-prop">' + escapeHtml(match[6]) + "</span>";
      }
      lastIndex = re.lastIndex;
    }
    if (lastIndex < line.length) {
      result += escapeHtml(line.slice(lastIndex));
    }
    return result;
  }

  /* --------------------------------------------------------------------------
   * Hero Rendering
   * ------------------------------------------------------------------------ */

  function renderHero(profile) {
    if (!profile) {
      return;
    }

    var nameDisplay = profile.name || "Portfolio";

    document.title = nameDisplay + " — Software Engineering Portfolio";

    var titleEl = document.getElementById("hero-title");
    if (titleEl && profile.headline) {
      titleEl.textContent = profile.headline;
    }

    var subtitleEl = document.getElementById("hero-subtitle");
    if (subtitleEl && profile.subheadline) {
      subtitleEl.textContent = profile.subheadline;
    }

    var githubUrl = profile.social && hasExternalUrl(profile.social.github)
      ? safeUrl(profile.social.github)
      : "";

    var heroGithubBtn = document.getElementById("hero-github-btn");
    if (heroGithubBtn && githubUrl) {
      heroGithubBtn.setAttribute("href", githubUrl);
    }

    // Interactive Code Card with Tabs
    var tabsEl = document.getElementById("code-tabs");
    var contentEl = document.getElementById("code-content");
    var snippets = Array.isArray(profile.codeSnippets) ? profile.codeSnippets : [];

    if (tabsEl && contentEl && snippets.length) {
      var activeIndex = 0;

      function linkifyHandleInHtml(html, handle, url) {
        if (!html || !handle || !url) {
          return html;
        }
        var escapedHandle = escapeHtml(handle);
        var anchor =
          '<a class="code-link" href="' +
          escapeHtml(url) +
          '" target="_blank" rel="noopener noreferrer">' +
          escapedHandle +
          "</a>";
        // Split on HTML tags so replacement only affects visible text nodes
        var parts = html.split(/(<[^>]+>)/);
        for (var i = 0; i < parts.length; i += 2) {
          if (parts[i].indexOf(escapedHandle) !== -1) {
            parts[i] = parts[i].split(escapedHandle).join(anchor);
          }
        }
        return parts.join("");
      }

      function renderActiveSnippet(idx) {
        activeIndex = idx;
        var snip = snippets[idx];
        var highlighted = highlightCode(snip.code, snip.filename || snip.label);
        contentEl.innerHTML = linkifyHandleInHtml(highlighted, profile.handle, githubUrl);

        var buttons = tabsEl.querySelectorAll(".code-tab");
        for (var i = 0; i < buttons.length; i++) {
          var isSelected = i === idx;
          buttons[i].classList.toggle("is-active", isSelected);
          buttons[i].setAttribute("aria-selected", isSelected ? "true" : "false");
          buttons[i].setAttribute("tabindex", isSelected ? "0" : "-1");
        }
      }

      tabsEl.innerHTML = snippets
        .map(function (snip, idx) {
          return (
            '<button type="button" class="code-tab' +
            (idx === 0 ? " is-active" : "") +
            '" role="tab" aria-selected="' +
            (idx === 0 ? "true" : "false") +
            '" tabindex="' +
            (idx === 0 ? "0" : "-1") +
            '" data-index="' +
            idx +
            '">' +
            escapeHtml(snip.label || snip.filename || "snippet") +
            "</button>"
          );
        })
        .join("");

      tabsEl.addEventListener("click", function (event) {
        var btn = event.target.closest(".code-tab");
        if (!btn) {
          return;
        }
        var idx = Number(btn.getAttribute("data-index"));
        if (!isNaN(idx) && snippets[idx]) {
          renderActiveSnippet(idx);
        }
      });

      tabsEl.addEventListener("keydown", function (event) {
        if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") {
          return;
        }
        event.preventDefault();
        var delta = event.key === "ArrowRight" ? 1 : -1;
        var next = (activeIndex + delta + snippets.length) % snippets.length;
        renderActiveSnippet(next);
        var nextBtn = tabsEl.querySelector('[data-index="' + next + '"]');
        if (nextBtn) {
          nextBtn.focus();
        }
      });

      renderActiveSnippet(0);
    }
  }

  /* --------------------------------------------------------------------------
   * Fallback Mini-Mockup Builder (used only if a project has no screenshots)
   * ------------------------------------------------------------------------ */

  function buildFallbackMockup(project) {
    var title = project.title || "Project Preview";
    var status = project.status || "Active";
    return (
      '<div class="mockup-window">' +
      '<div class="mockup-chrome">' +
      '<span class="mockup-dots" aria-hidden="true"><span></span><span></span><span></span></span>' +
      "<span>" +
      escapeHtml(title) +
      "</span>" +
      "<span>" +
      escapeHtml(status) +
      "</span>" +
      "</div>" +
      '<div class="mockup-body">' +
      '<div class="project-summary">' +
      escapeHtml(project.tagline || project.summary || "") +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  /* --------------------------------------------------------------------------
   * 3D Flippable Project Cards + Multi-Screenshot Gallery
   * ------------------------------------------------------------------------ */

  function buildExternalLinksHtml(project) {
    var links = project.links || {};
    var hasGithub = hasExternalUrl(links.github);
    var hasLive = hasExternalUrl(links.live);
    var out = "";

    if (hasGithub) {
      out +=
        '<a href="' +
        escapeHtml(safeUrl(links.github)) +
        '" class="project-link project-link--muted" target="_blank" rel="noopener noreferrer" aria-label="' +
        escapeHtml(project.title) +
        ' source code on GitHub">Code ' +
        externalLinkSvg() +
        "</a>";
    }
    if (hasLive) {
      out +=
        '<a href="' +
        escapeHtml(safeUrl(links.live)) +
        '" class="project-link project-link--muted" target="_blank" rel="noopener noreferrer" aria-label="' +
        escapeHtml(project.title) +
        ' live demo">Live ' +
        externalLinkSvg() +
        "</a>";
    }
    return out;
  }

  function renderFrontShotFrame(project, shots, activeIdx) {
    if (!shots.length) {
      return (
        '<div class="project-shot-frame">' +
        buildFallbackMockup(project) +
        "</div>"
      );
    }

    var current = shots[activeIdx];
    var multi = shots.length > 1;
    var dotsHtml = multi
      ? '<div class="project-shot-dots" role="group" aria-label="' +
        escapeHtml(project.title) +
        ' screenshots">' +
        shots
          .map(function (s, idx) {
            var active = idx === activeIdx;
            return (
              '<button type="button" class="project-shot-dot' +
              (active ? " is-active" : "") +
              '" data-shot-target="' +
              idx +
              '" aria-label="Show screenshot ' +
              (idx + 1) +
              " of " +
              shots.length +
              '" aria-pressed="' +
              (active ? "true" : "false") +
              '"></button>'
            );
          })
          .join("") +
        "</div>"
      : "";

    var navHtml = multi
      ? '<div class="project-shot-nav">' +
        '<button type="button" class="project-shot-btn" data-shot-step="-1" aria-label="Previous screenshot of ' +
        escapeHtml(project.title) +
        '">' +
        chevronLeftSvg() +
        "</button>" +
        '<button type="button" class="project-shot-btn" data-shot-step="1" aria-label="Next screenshot of ' +
        escapeHtml(project.title) +
        '">' +
        chevronRightSvg() +
        "</button>" +
        "</div>"
      : "";

    return (
      '<div class="project-shot-frame">' +
      '<img class="project-shot-img" src="' +
      escapeHtml(current.src) +
      '" alt="' +
      escapeHtml(current.alt) +
      '" loading="lazy" decoding="async">' +
      navHtml +
      dotsHtml +
      '<span class="project-shot-counter tabular-nums">' +
      (activeIdx + 1) +
      " / " +
      shots.length +
      "</span>" +
      "</div>"
    );
  }

  function renderBackGallery(project, shots, activeIdx) {
    if (!shots.length) {
      return (
        '<div class="back-gallery">' +
        '<div class="back-gallery-stage">' +
        buildFallbackMockup(project) +
        "</div>" +
        "</div>"
      );
    }

    var current = shots[activeIdx];
    var multi = shots.length > 1;

    var navHtml = multi
      ? '<div class="project-shot-nav">' +
        '<button type="button" class="project-shot-btn" data-shot-step="-1" aria-label="Previous screenshot of ' +
        escapeHtml(project.title) +
        '">' +
        chevronLeftSvg() +
        "</button>" +
        '<button type="button" class="project-shot-btn" data-shot-step="1" aria-label="Next screenshot of ' +
        escapeHtml(project.title) +
        '">' +
        chevronRightSvg() +
        "</button>" +
        "</div>"
      : "";

    var thumbsHtml = multi
      ? '<div class="back-thumbs">' +
        shots
          .map(function (shot, idx) {
            var active = idx === activeIdx;
            return (
              '<button type="button" class="back-thumb' +
              (active ? " is-active" : "") +
              '" data-shot-target="' +
              idx +
              '" aria-label="View screenshot ' +
              (idx + 1) +
              ": " +
              escapeHtml(shot.caption || shot.alt) +
              '" aria-pressed="' +
              (active ? "true" : "false") +
              '">' +
              '<img src="' +
              escapeHtml(shot.src) +
              '" alt="" loading="lazy" decoding="async">' +
              "</button>"
            );
          })
          .join("") +
        "</div>"
      : "";

    return (
      '<div class="back-gallery">' +
      '<div class="back-gallery-stage">' +
      '<img class="back-gallery-img" src="' +
      escapeHtml(current.src) +
      '" alt="' +
      escapeHtml(current.alt) +
      '" loading="lazy" decoding="async" data-action="details" role="button" tabindex="0" aria-label="Expand screenshot for ' +
      escapeHtml(project.title) +
      '">' +
      navHtml +
      "</div>" +
      '<p class="back-gallery-caption">' +
      escapeHtml(current.caption || current.alt) +
      "</p>" +
      thumbsHtml +
      "</div>"
    );
  }

  function renderProjects(projects) {
    var gridEl = document.getElementById("projects-grid");
    if (!gridEl || !Array.isArray(projects)) {
      return;
    }

    gridEl.innerHTML = projects
      .map(function (project) {
        var accent = project.accentColor || "#635BFF";
        var shots = normalizeScreenshots(project);
        var activeIdx = getActiveShotIndex(project.id, shots.length);
        var metrics = Array.isArray(project.metrics) ? project.metrics.slice(0, 2) : [];
        var tech = Array.isArray(project.tech) ? project.tech : [];
        var highlights = Array.isArray(project.highlights) ? project.highlights.slice(0, 3) : [];
        var externalLinksHtml = buildExternalLinksHtml(project);

        var metricsHtml = metrics
          .map(function (m) {
            return (
              "<div>" +
              '<div class="project-metric-value tabular-nums">' +
              escapeHtml(m.value) +
              "</div>" +
              '<div class="project-metric-label">' +
              escapeHtml(m.label) +
              "</div>" +
              "</div>"
            );
          })
          .join("");

        var tagsHtml = tech
          .slice(0, 6)
          .map(function (t) {
            return '<span class="tag">' + escapeHtml(t) + "</span>";
          })
          .join("");

        var highlightsHtml = highlights
          .map(function (h) {
            return "<li>" + escapeHtml(h) + "</li>";
          })
          .join("");

        return (
          '<article class="project-card reveal" data-project-id="' +
          escapeHtml(project.id) +
          '" data-shot-index="' +
          activeIdx +
          '" style="--accent:' +
          escapeHtml(accent) +
          '">' +
          '<div class="project-flipper">' +
          /* Front Face */
          '<div class="project-face project-face--front" aria-hidden="false">' +
          renderFrontShotFrame(project, shots, activeIdx) +
          '<div class="project-body">' +
          '<div class="project-meta">' +
          '<span class="project-number tabular-nums">' +
          escapeHtml(project.number || "") +
          " · " +
          escapeHtml(project.year || "") +
          "</span>" +
          '<span class="badge">' +
          escapeHtml(project.category || "Project") +
          "</span>" +
          "</div>" +
          '<h3 class="project-title">' +
          escapeHtml(project.title) +
          "</h3>" +
          '<p class="project-tagline">' +
          escapeHtml(project.tagline || "") +
          "</p>" +
          '<p class="project-summary">' +
          escapeHtml(project.summary || "") +
          "</p>" +
          (metricsHtml ? '<div class="project-metrics">' + metricsHtml + "</div>" : "") +
          '<div class="project-tags">' +
          tagsHtml +
          "</div>" +
          "</div>" +
          '<div class="project-footer">' +
          '<button type="button" class="btn btn-secondary btn-sm project-flip-btn" data-action="flip">' +
          "<span>Flip card</span>" +
          flipIconSvg() +
          "</button>" +
          '<div class="project-links">' +
          '<button type="button" class="btn btn-ghost btn-sm project-link" data-action="details">' +
          "<span>Details</span>" +
          arrowSvg() +
          "</button>" +
          externalLinksHtml +
          "</div>" +
          "</div>" +
          "</div>" +
          /* Back Face */
          '<div class="project-face project-face--back" aria-hidden="true" inert>' +
          '<div class="back-header">' +
          '<div class="project-meta">' +
          '<span class="project-number tabular-nums">' +
          escapeHtml(project.number || "") +
          "</span>" +
          '<span class="back-title">' +
          escapeHtml(project.title) +
          "</span>" +
          "</div>" +
          '<button type="button" class="btn btn-dark btn-sm project-flip-btn" data-action="flip" aria-label="Flip ' +
          escapeHtml(project.title) +
          ' card back">' +
          chevronLeftSvg() +
          "<span>Back</span>" +
          "</button>" +
          "</div>" +
          renderBackGallery(project, shots, activeIdx) +
          '<div class="back-body">' +
          '<p class="back-label">Engineering highlights</p>' +
          '<ul class="back-highlights">' +
          highlightsHtml +
          "</ul>" +
          "</div>" +
          '<div class="project-footer">' +
          '<button type="button" class="btn btn-dark btn-sm project-flip-btn" data-action="flip">' +
          chevronLeftSvg() +
          "<span>Flip back</span>" +
          "</button>" +
          '<div class="project-links">' +
          '<button type="button" class="btn btn-ghost btn-sm project-link" data-action="details">' +
          "<span>Full details</span>" +
          arrowSvg() +
          "</button>" +
          externalLinksHtml +
          "</div>" +
          "</div>" +
          "</div>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");

    observeReveals(gridEl);
  }

  function updateCardScreenshot(card, project, nextIdx) {
    var shots = normalizeScreenshots(project);
    if (!shots.length || !card) {
      return 0;
    }
    var idx = ((nextIdx % shots.length) + shots.length) % shots.length;
    projectShotState[project.id] = idx;
    card.setAttribute("data-shot-index", String(idx));

    var current = shots[idx];

    // Front image, counter & dots
    var frontImg = card.querySelector(".project-shot-img");
    if (frontImg) {
      frontImg.setAttribute("src", current.src);
      frontImg.setAttribute("alt", current.alt);
    }
    var counter = card.querySelector(".project-shot-counter");
    if (counter) {
      counter.textContent = idx + 1 + " / " + shots.length;
    }
    var dots = card.querySelectorAll(".project-shot-dot");
    for (var i = 0; i < dots.length; i++) {
      var dotActive = i === idx;
      dots[i].classList.toggle("is-active", dotActive);
      dots[i].setAttribute("aria-pressed", dotActive ? "true" : "false");
    }

    // Back gallery image, caption & thumbs
    var backImg = card.querySelector(".back-gallery-img");
    if (backImg) {
      backImg.setAttribute("src", current.src);
      backImg.setAttribute("alt", current.alt);
    }
    var caption = card.querySelector(".back-gallery-caption");
    if (caption) {
      caption.textContent = current.caption || current.alt;
    }
    var thumbs = card.querySelectorAll(".back-thumb");
    for (var j = 0; j < thumbs.length; j++) {
      var thumbActive = j === idx;
      thumbs[j].classList.toggle("is-active", thumbActive);
      thumbs[j].setAttribute("aria-pressed", thumbActive ? "true" : "false");
    }

    return idx;
  }

  function setFaceAccessibility(card, flipped) {
    var front = card.querySelector(".project-face--front");
    var back = card.querySelector(".project-face--back");
    if (front) {
      front.setAttribute("aria-hidden", flipped ? "true" : "false");
      if (flipped) {
        front.setAttribute("inert", "");
        front.inert = true;
      } else {
        front.removeAttribute("inert");
        front.inert = false;
      }
    }
    if (back) {
      back.setAttribute("aria-hidden", flipped ? "false" : "true");
      if (flipped) {
        back.removeAttribute("inert");
        back.inert = false;
      } else {
        back.setAttribute("inert", "");
        back.inert = true;
      }
    }
  }

  function toggleCardFlip(card) {
    var willFlip = !card.classList.contains("is-flipped");
    card.classList.toggle("is-flipped", willFlip);
    setFaceAccessibility(card, willFlip);

    var targetFace = card.querySelector(
      willFlip ? ".project-face--back" : ".project-face--front"
    );
    var focusBtn = targetFace ? targetFace.querySelector(".project-flip-btn") : null;
    if (focusBtn && typeof focusBtn.focus === "function") {
      try {
        focusBtn.focus({ preventScroll: true });
      } catch (err) {
        focusBtn.focus();
      }
    }
  }

  function setupProjectInteractions(projects) {
    var gridEl = document.getElementById("projects-grid");
    var backdrop = document.getElementById("project-modal");
    var dialog = document.getElementById("project-modal-dialog");
    var closeBtn = document.getElementById("modal-close-btn");
    var modalContent = document.getElementById("modal-content");

    var activeModalProject = null;
    var activeModalShotIdx = 0;

    if (!gridEl || !Array.isArray(projects)) {
      return;
    }

    function findProject(id) {
      for (var i = 0; i < projects.length; i++) {
        if (String(projects[i].id) === String(id)) {
          return projects[i];
        }
      }
      return null;
    }

    function findCard(id) {
      var cards = gridEl.querySelectorAll(".project-card");
      for (var i = 0; i < cards.length; i++) {
        if (cards[i].getAttribute("data-project-id") === String(id)) {
          return cards[i];
        }
      }
      return null;
    }

    function buildModalGalleryHtml(project, shots, activeIdx) {
      if (!shots.length) {
        return '<div class="modal-mockup">' + buildFallbackMockup(project) + "</div>";
      }

      var current = shots[activeIdx];
      var multi = shots.length > 1;

      var navHtml = multi
        ? '<div class="project-shot-nav">' +
          '<button type="button" class="project-shot-btn" data-modal-shot-step="-1" aria-label="Previous screenshot">' +
          chevronLeftSvg() +
          "</button>" +
          '<button type="button" class="project-shot-btn" data-modal-shot-step="1" aria-label="Next screenshot">' +
          chevronRightSvg() +
          "</button>" +
          "</div>"
        : "";

      var thumbsHtml = multi
        ? '<div class="modal-thumbs">' +
          shots
            .map(function (shot, idx) {
              var active = idx === activeIdx;
              return (
                '<button type="button" class="modal-thumb' +
                (active ? " is-active" : "") +
                '" data-modal-shot-target="' +
                idx +
                '" aria-label="View screenshot ' +
                (idx + 1) +
                ": " +
                escapeHtml(shot.caption || shot.alt) +
                '" aria-pressed="' +
                (active ? "true" : "false") +
                '">' +
                '<img src="' +
                escapeHtml(shot.src) +
                '" alt="" loading="lazy" decoding="async">' +
                "</button>"
              );
            })
            .join("") +
          "</div>"
        : "";

      return (
        '<div class="modal-gallery">' +
        '<div class="modal-gallery-stage">' +
        '<img class="modal-gallery-img" src="' +
        escapeHtml(current.src) +
        '" alt="' +
        escapeHtml(current.alt) +
        '" decoding="async">' +
        navHtml +
        '<span class="project-shot-counter tabular-nums">' +
        (activeIdx + 1) +
        " / " +
        shots.length +
        "</span>" +
        "</div>" +
        '<p class="modal-gallery-caption">' +
        escapeHtml(current.caption || current.alt) +
        "</p>" +
        thumbsHtml +
        "</div>"
      );
    }

    function updateModalScreenshot(nextIdx) {
      if (!activeModalProject || !modalContent) {
        return;
      }
      var shots = normalizeScreenshots(activeModalProject);
      if (!shots.length) {
        return;
      }
      var idx = ((nextIdx % shots.length) + shots.length) % shots.length;
      activeModalShotIdx = idx;
      var current = shots[idx];

      var img = modalContent.querySelector(".modal-gallery-img");
      if (img) {
        img.setAttribute("src", current.src);
        img.setAttribute("alt", current.alt);
      }
      var counter = modalContent.querySelector(".modal-gallery-stage .project-shot-counter");
      if (counter) {
        counter.textContent = idx + 1 + " / " + shots.length;
      }
      var caption = modalContent.querySelector(".modal-gallery-caption");
      if (caption) {
        caption.textContent = current.caption || current.alt;
      }
      var thumbs = modalContent.querySelectorAll(".modal-thumb");
      for (var i = 0; i < thumbs.length; i++) {
        var active = i === idx;
        thumbs[i].classList.toggle("is-active", active);
        thumbs[i].setAttribute("aria-pressed", active ? "true" : "false");
      }

      // Sync underlying card so both stay on the same screenshot
      var card = findCard(activeModalProject.id);
      if (card) {
        updateCardScreenshot(card, activeModalProject, idx);
      } else {
        projectShotState[activeModalProject.id] = idx;
      }
    }

    function openModal(project, triggerEl) {
      if (!backdrop || !dialog || !modalContent || !project) {
        return;
      }

      activeModalProject = project;
      lastFocusedElement = triggerEl || document.activeElement;
      var accent = project.accentColor || "#635BFF";
      var shots = normalizeScreenshots(project);
      activeModalShotIdx = getActiveShotIndex(project.id, shots.length);

      var highlights = Array.isArray(project.highlights) ? project.highlights : [];
      var metrics = Array.isArray(project.metrics) ? project.metrics : [];
      var tech = Array.isArray(project.tech) ? project.tech : [];
      var links = project.links || {};
      var hasGithub = hasExternalUrl(links.github);
      var hasLive = hasExternalUrl(links.live);

      var actionsHtml = "";
      if (hasGithub) {
        actionsHtml +=
          '<a href="' +
          escapeHtml(safeUrl(links.github)) +
          '" class="btn btn-primary" target="_blank" rel="noopener noreferrer">' +
          "<span>View Source</span>" +
          externalLinkSvg() +
          "</a>";
      }
      if (hasLive) {
        actionsHtml +=
          '<a href="' +
          escapeHtml(safeUrl(links.live)) +
          '" class="btn btn-secondary" target="_blank" rel="noopener noreferrer">' +
          "<span>Live Demo</span>" +
          externalLinkSvg() +
          "</a>";
      }

      modalContent.innerHTML =
        '<div style="--accent:' +
        escapeHtml(accent) +
        '">' +
        buildModalGalleryHtml(project, shots, activeModalShotIdx) +
        '<div class="modal-header">' +
        '<div class="project-meta">' +
        '<span class="project-number tabular-nums">' +
        escapeHtml(project.number || "") +
        " · " +
        escapeHtml(project.year || "") +
        " · " +
        escapeHtml(project.status || "Completed") +
        "</span>" +
        '<span class="badge">' +
        escapeHtml(project.category || "Project") +
        "</span>" +
        "</div>" +
        '<h2 class="modal-title" id="modal-title">' +
        escapeHtml(project.title) +
        "</h2>" +
        '<p class="modal-tagline">' +
        escapeHtml(project.tagline || "") +
        "</p>" +
        "</div>" +
        '<div class="modal-body">' +
        '<p class="modal-description">' +
        escapeHtml(project.description || project.summary || "") +
        "</p>" +
        (metrics.length
          ? '<div class="modal-metrics">' +
            metrics
              .map(function (m) {
                return (
                  "<div>" +
                  '<div class="project-metric-value tabular-nums">' +
                  escapeHtml(m.value) +
                  "</div>" +
                  '<div class="project-metric-label">' +
                  escapeHtml(m.label) +
                  "</div>" +
                  "</div>"
                );
              })
              .join("") +
            "</div>"
          : "") +
        (highlights.length
          ? "<div>" +
            '<h3 class="modal-highlights-title">Engineering Highlights</h3>' +
            '<ul class="modal-highlights">' +
            highlights
              .map(function (h) {
                return "<li>" + escapeHtml(h) + "</li>";
              })
              .join("") +
            "</ul>" +
            "</div>"
          : "") +
        (tech.length
          ? '<div class="project-tags">' +
            tech
              .map(function (t) {
                return '<span class="tag">' + escapeHtml(t) + "</span>";
              })
              .join("") +
            "</div>"
          : "") +
        (actionsHtml ? '<div class="modal-actions">' + actionsHtml + "</div>" : "") +
        "</div>" +
        "</div>";

      backdrop.setAttribute("aria-hidden", "false");
      backdrop.classList.add("is-open");
      document.body.classList.add("modal-open");

      // Commit visibility: visible before focusing so keyboard focus lands immediately
      void backdrop.offsetWidth;

      var focusTarget = closeBtn || dialog;
      function focusModalTarget() {
        if (!focusTarget || typeof focusTarget.focus !== "function") {
          return;
        }
        try {
          focusTarget.focus({ preventScroll: true });
        } catch (err) {
          focusTarget.focus();
        }
      }

      focusModalTarget();
      if (document.activeElement !== focusTarget) {
        window.requestAnimationFrame(focusModalTarget);
      }
    }

    function closeModal() {
      if (!backdrop || !backdrop.classList.contains("is-open")) {
        return;
      }
      backdrop.classList.remove("is-open");
      backdrop.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      activeModalProject = null;

      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }

    // Delegated clicks inside project cards (arrows, dots, thumbs, flip, details)
    gridEl.addEventListener("click", function (event) {
      var card = event.target.closest(".project-card");
      if (!card) {
        return;
      }
      var project = findProject(card.getAttribute("data-project-id"));
      if (!project) {
        return;
      }

      var stepBtn = event.target.closest("[data-shot-step]");
      if (stepBtn) {
        event.stopPropagation();
        var delta = Number(stepBtn.getAttribute("data-shot-step"));
        var shots = normalizeScreenshots(project);
        var currentIdx = getActiveShotIndex(project.id, shots.length);
        updateCardScreenshot(card, project, currentIdx + delta);
        return;
      }

      var targetBtn = event.target.closest("[data-shot-target]");
      if (targetBtn) {
        event.stopPropagation();
        var targetIdx = Number(targetBtn.getAttribute("data-shot-target"));
        updateCardScreenshot(card, project, targetIdx);
        return;
      }

      var flipBtn = event.target.closest('[data-action="flip"]');
      if (flipBtn) {
        event.stopPropagation();
        toggleCardFlip(card);
        return;
      }

      var detailsBtn = event.target.closest('[data-action="details"]');
      if (detailsBtn) {
        event.stopPropagation();
        openModal(project, detailsBtn);
        return;
      }

      // Click anywhere else on the card face to flip (unless selecting text or interacting with controls)
      var face = event.target.closest(".project-face");
      if (!face) {
        return;
      }
      if (
        event.target.closest(
          "a, button, .project-shot-btn, .project-shot-dot, .project-shot-dots, .back-thumb, .back-thumbs, .back-gallery-img"
        )
      ) {
        return;
      }
      var selection = window.getSelection ? window.getSelection() : null;
      if (selection && String(selection).trim().length > 0) {
        return;
      }
      toggleCardFlip(card);
    });

    // Keyboard activation for clickable screenshot images (Enter / Space)
    gridEl.addEventListener("keydown", function (event) {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }
      var imgTrigger = event.target.closest('img[data-action="details"]');
      if (!imgTrigger) {
        return;
      }
      var card = imgTrigger.closest(".project-card");
      if (!card) {
        return;
      }
      event.preventDefault();
      var project = findProject(card.getAttribute("data-project-id"));
      if (project) {
        openModal(project, imgTrigger);
      }
    });

    // Delegated clicks inside modal gallery
    if (modalContent) {
      modalContent.addEventListener("click", function (event) {
        var stepBtn = event.target.closest("[data-modal-shot-step]");
        if (stepBtn) {
          var delta = Number(stepBtn.getAttribute("data-modal-shot-step"));
          updateModalScreenshot(activeModalShotIdx + delta);
          return;
        }
        var targetBtn = event.target.closest("[data-modal-shot-target]");
        if (targetBtn) {
          var targetIdx = Number(targetBtn.getAttribute("data-modal-shot-target"));
          updateModalScreenshot(targetIdx);
          return;
        }
      });
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeModal);
    }

    if (backdrop) {
      backdrop.addEventListener("click", function (event) {
        if (event.target === backdrop) {
          closeModal();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (!backdrop || !backdrop.classList.contains("is-open")) {
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closeModal();
        return;
      }
      if (event.key === "ArrowLeft" && activeModalProject) {
        updateModalScreenshot(activeModalShotIdx - 1);
        return;
      }
      if (event.key === "ArrowRight" && activeModalProject) {
        updateModalScreenshot(activeModalShotIdx + 1);
        return;
      }
      // Keep Tab focus trapped inside the modal dialog
      if (event.key === "Tab" && dialog) {
        var focusable = dialog.querySelectorAll(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (!focusable.length) {
          return;
        }
        var first = focusable[0];
        var last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* --------------------------------------------------------------------------
   * Experience Timeline
   * ------------------------------------------------------------------------ */

  function renderExperience(items) {
    var timelineEl = document.getElementById("experience-timeline");
    if (!timelineEl || !Array.isArray(items)) {
      return;
    }

    timelineEl.innerHTML = items
      .map(function (item) {
        var accent = item.accent || "#635BFF";
        var bullets = Array.isArray(item.bullets) ? item.bullets : [];
        var tech = Array.isArray(item.tech) ? item.tech : [];
        var rawLinks = Array.isArray(item.links) ? item.links : [];
        var linksHtml = rawLinks
          .filter(function (link) {
            return link && link.url && safeUrl(link.url) !== "#";
          })
          .map(function (link) {
            return (
              '<a class="bento-link" href="' +
              escapeHtml(safeUrl(link.url)) +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(link.label || link.url) +
              " ↗</a>"
            );
          })
          .join("");
        var metaText = [item.location, item.type]
          .map(function (part) {
            return part ? String(part).trim() : "";
          })
          .filter(Boolean)
          .join(" · ");

        return (
          '<article class="timeline-item reveal" style="--accent:' +
          escapeHtml(accent) +
          '">' +
          '<div class="timeline-marker" aria-hidden="true"></div>' +
          '<div class="timeline-card">' +
          '<div class="timeline-header">' +
          "<div>" +
          '<h3 class="timeline-role">' +
          escapeHtml(item.role) +
          "</h3>" +
          '<div class="timeline-company">' +
          escapeHtml(item.company) +
          "</div>" +
          "</div>" +
          '<div class="timeline-meta">' +
          '<span class="pill tabular-nums">' +
          escapeHtml(item.period || "") +
          "</span>" +
          (metaText ? "<span>" + escapeHtml(metaText) + "</span>" : "") +
          "</div>" +
          "</div>" +
          (item.summary
            ? '<p class="timeline-summary">' + escapeHtml(item.summary) + "</p>"
            : "") +
          (bullets.length
            ? '<ul class="timeline-bullets">' +
              bullets
                .map(function (b) {
                  return "<li>" + escapeHtml(b) + "</li>";
                })
                .join("") +
              "</ul>"
            : "") +
          (linksHtml ? '<div class="bento-links">' + linksHtml + "</div>" : "") +
          (tech.length
            ? '<div class="timeline-tags">' +
              tech
                .map(function (t) {
                  return '<span class="tag">' + escapeHtml(t) + "</span>";
                })
                .join("") +
              "</div>"
            : "") +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
   * Test Scores Dark Band & Animated Progress Bars
   * ------------------------------------------------------------------------ */

  function renderScores(testScores) {
    var gridEl = document.getElementById("scores-grid");
    if (!gridEl || !testScores) {
      return;
    }

    var items = Array.isArray(testScores.items) ? testScores.items : [];
    gridEl.innerHTML = items
      .map(function (item) {
        var numeric = Number(item.numericScore);
        var max = Number(item.maxScore) || 100;
        var pct = !isNaN(numeric) && max > 0 ? Math.max(0, Math.min(100, (numeric / max) * 100)) : 0;
        var pctStr = pct.toFixed(1) + "%";
        var initialWidth = REDUCED_MOTION ? pctStr : "0%";

        return (
          '<article class="score-card reveal">' +
          '<div class="score-top">' +
          '<span class="score-label">' +
          escapeHtml(item.test) +
          "</span>" +
          (item.badge
            ? '<span class="score-badge">' + escapeHtml(item.badge) + "</span>"
            : "") +
          "</div>" +
          '<div class="score-value-row">' +
          '<span class="score-value tabular-nums">' +
          escapeHtml(item.scoreDisplay) +
          "</span>" +
          (item.maxScore
            ? '<span class="score-max tabular-nums">/ ' + escapeHtml(item.maxScore) + "</span>"
            : "") +
          "</div>" +
          '<div class="score-bar-track" role="progressbar" aria-valuenow="' +
          escapeHtml(isNaN(numeric) ? 0 : numeric) +
          '" aria-valuemin="0" aria-valuemax="' +
          escapeHtml(max) +
          '" aria-label="' +
          escapeHtml(item.test) +
          ' score">' +
          '<div class="score-bar-fill" data-width="' +
          escapeHtml(pctStr) +
          '" style="width:' +
          escapeHtml(initialWidth) +
          '"></div>' +
          "</div>" +
          '<div class="score-meta">' +
          '<span class="score-percentile">' +
          escapeHtml(item.percentile || "") +
          "</span>" +
          '<span class="tabular-nums">' +
          escapeHtml(item.date || "") +
          "</span>" +
          "</div>" +
          (item.details && String(item.details).trim()
            ? '<p class="score-details">' + escapeHtml(item.details) + "</p>"
            : "") +
          "</article>"
        );
      })
      .join("");

    var fills = gridEl.querySelectorAll(".score-bar-fill");
    function applyWidths() {
      for (var i = 0; i < fills.length; i++) {
        var target = fills[i].getAttribute("data-width") || "0%";
        fills[i].style.width = target;
      }
    }

    if (REDUCED_MOTION || typeof window.IntersectionObserver !== "function") {
      applyWidths();
      return;
    }

    var observer = new window.IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            applyWidths();
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.15 }
    );
    observer.observe(gridEl);
  }

  /* --------------------------------------------------------------------------
   * Other Activities Bento Grid
   * ------------------------------------------------------------------------ */

  function renderActivities(activities) {
    var gridEl = document.getElementById("activities-grid");
    if (!gridEl || !Array.isArray(activities)) {
      return;
    }

    gridEl.innerHTML = activities
      .map(function (item) {
        var isWide = item.size === "wide";
        var rawLinks = Array.isArray(item.links) ? item.links : [];
        var linksHtml = rawLinks
          .filter(function (link) {
            return link && link.url && safeUrl(link.url) !== "#";
          })
          .map(function (link) {
            return (
              '<a class="bento-link" href="' +
              escapeHtml(safeUrl(link.url)) +
              '" target="_blank" rel="noopener noreferrer">' +
              escapeHtml(link.label || link.url) +
              " ↗</a>"
            );
          })
          .join("");

        return (
          '<article class="bento-card' +
          (isWide ? " bento-card--wide" : "") +
          ' reveal" data-activity-id="' +
          escapeHtml(item.id || "") +
          '">' +
          '<h3 class="bento-title">' +
          escapeHtml(item.title) +
          "</h3>" +
          '<div class="bento-role">' +
          escapeHtml([item.role, item.period].filter(Boolean).join(" · ")) +
          "</div>" +
          '<p class="bento-summary">' +
          escapeHtml(item.summary || "") +
          "</p>" +
          (linksHtml ? '<div class="bento-links">' + linksHtml + "</div>" : "") +
          (item.highlight
            ? '<div class="bento-highlight">' + escapeHtml(item.highlight) + "</div>"
            : "") +
          "</article>"
        );
      })
      .join("");
  }

  /* --------------------------------------------------------------------------
   * Footer, Copy Email & Toast
   * ------------------------------------------------------------------------ */

  function showToast(message) {
    var toastEl = document.getElementById("toast");
    if (!toastEl) {
      return;
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastEl.classList.remove("is-visible");
    }, 2800);
  }

  function copyTextWithFallback(text) {
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === "function" &&
      window.isSecureContext
    ) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return legacyCopy(text);
  }

  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      try {
        var textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.setAttribute("readonly", "");
        textarea.style.position = "fixed";
        textarea.style.top = "-9999px";
        textarea.style.left = "-9999px";
        textarea.style.opacity = "0";
        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, text.length);
        var ok = document.execCommand("copy");
        document.body.removeChild(textarea);
        if (ok) {
          resolve();
        } else {
          reject(new Error("Copy command unsuccessful"));
        }
      } catch (err) {
        reject(err);
      }
    });
  }

  function renderFooter(profile) {
    if (!profile) {
      return;
    }
    var social = profile.social || {};
    var email = profile.email || "sidneyxia1@gmail.com";
    var copyBtn = document.getElementById("copy-email-btn");
    var copyLabel = document.getElementById("copy-email-label");

    if (copyBtn) {
      copyBtn.setAttribute("data-email", email);
      if (copyLabel) {
        copyLabel.textContent = email;
      }
      copyBtn.addEventListener("click", function () {
        copyTextWithFallback(email)
          .then(function () {
            showToast("Copied " + email + " to clipboard");
          })
          .catch(function () {
            showToast("Email: " + email);
          });
      });
    }

    var githubBtn = document.getElementById("footer-github-btn");
    if (githubBtn) {
      githubBtn.setAttribute("href", safeUrl(social.github));
    }

    var rawResume = typeof profile.resumeUrl === "string" ? profile.resumeUrl.trim() : "";
    var safeResume = rawResume ? safeUrl(rawResume) : "#contact";
    if (!safeResume || safeResume === "#") {
      safeResume = "#contact";
    }
    var openNewTab =
      /^https?:\/\//i.test(safeResume) || /\.pdf(?:[?#]|$)/i.test(safeResume);

    var resumeBtnIds = ["hero-resume-btn", "bottom-resume-btn"];
    for (var r = 0; r < resumeBtnIds.length; r++) {
      var resumeBtn = document.getElementById(resumeBtnIds[r]);
      if (!resumeBtn) {
        continue;
      }
      resumeBtn.setAttribute("href", safeResume);
      if (openNewTab) {
        resumeBtn.setAttribute("target", "_blank");
        resumeBtn.setAttribute("rel", "noopener noreferrer");
      } else {
        resumeBtn.removeAttribute("target");
        resumeBtn.removeAttribute("rel");
      }
    }

    var copyright = document.getElementById("footer-copyright");
    if (copyright) {
      copyright.textContent =
        "© " + new Date().getFullYear() + " " + (profile.name || "Portfolio") + ". All rights reserved.";
    }
  }

  /* --------------------------------------------------------------------------
   * Bottom Tab Bar Scroll-Spy & Scroll Reveals
   * ------------------------------------------------------------------------ */

  function initScrollSpy() {
    var navLinks = document.querySelectorAll(".bottom-tab-link[data-nav-link]");
    if (!navLinks.length) {
      return;
    }

    var trackedIds = ["top", "projects", "experience", "scores", "activities", "contact"];
    var sections = [];
    for (var i = 0; i < trackedIds.length; i++) {
      var sec = document.getElementById(trackedIds[i]);
      if (sec) {
        sections.push(sec);
      }
    }

    function setActiveSection(activeId) {
      for (var k = 0; k < navLinks.length; k++) {
        var href = navLinks[k].getAttribute("href") || "";
        var targetId = navLinks[k].getAttribute("data-section") || href.replace(/^#/, "");
        var isMatch = activeId && activeId !== "top" && activeId !== "contact" && targetId === activeId;
        navLinks[k].classList.toggle("is-active", isMatch);
        if (isMatch) {
          navLinks[k].setAttribute("aria-current", "true");
        } else {
          navLinks[k].removeAttribute("aria-current");
        }
      }
    }

    if (typeof window.IntersectionObserver !== "function") {
      return;
    }

    var spyObserver = new window.IntersectionObserver(
      function (entries) {
        for (var j = 0; j < entries.length; j++) {
          if (entries[j].isIntersecting) {
            setActiveSection(entries[j].target.id);
          }
        }
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: 0 }
    );

    for (var s = 0; s < sections.length; s++) {
      spyObserver.observe(sections[s]);
    }
  }

  function observeReveals(root) {
    var scope = root || document;
    var els = scope.querySelectorAll(".reveal:not(.is-visible)");
    if (!els.length) {
      return;
    }

    if (REDUCED_MOTION || typeof window.IntersectionObserver !== "function") {
      for (var i = 0; i < els.length; i++) {
        els[i].classList.add("is-visible");
      }
      return;
    }

    var observer = new window.IntersectionObserver(
      function (entries) {
        for (var i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add("is-visible");
            observer.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    for (var j = 0; j < els.length; j++) {
      observer.observe(els[j]);
    }
  }

  /* --------------------------------------------------------------------------
   * Bootstrap
   * ------------------------------------------------------------------------ */

  function init() {
    var data = window.PORTFOLIO_DATA || {};

    if (typeof window.initStripeMesh === "function") {
      window.initStripeMesh(document.getElementById("hero-canvas"));
    }

    renderHero(data.profile);
    renderProjects(data.projects || []);
    setupProjectInteractions(data.projects || []);
    renderExperience(data.experience || []);
    renderScores(data.testScores);
    renderActivities(data.activities || []);
    renderFooter(data.profile);

    initScrollSpy();
    observeReveals(document);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
