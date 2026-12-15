/* ==========================================================================
   线条の随笔 · Editorial Enhancement Script for Gmeek
   持久化交互脚本（存放于 static/assets/theme.js，构建时自动同步至 docs/assets/theme.js）
   ========================================================================== */
(function () {
  "use strict";

  function onReady(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  /* ------------------------------------------------------------------------
     Helpers
     ------------------------------------------------------------------------ */
  function extractInlineBgColor(el) {
    if (!el) return "";
    var bg = el.style && el.style.backgroundColor;
    if (bg) return bg;
    var attr = el.getAttribute("style") || "";
    var match = attr.match(/background-color\s*:\s*([^;]+)/i);
    return match ? match[1].trim() : "";
  }

  function applyTagDotColor(el) {
    var color = extractInlineBgColor(el);
    if (color && color !== "transparent") {
      el.style.setProperty("--tag-dot", color);
    }
  }

  function normalizeSiteLinks(rootPrefix) {
    var links = document.querySelectorAll("a[href]");
    for (var i = 0; i < links.length; i++) {
      var href = links[i].getAttribute("href");
      if (!href) continue;
      if (/^https?:\/\/cxqrk\.github\.io\/gmeek\/?$/i.test(href)) {
        links[i].setAttribute("href", rootPrefix);
      } else if (/^https?:\/\/cxqrk\.github\.io\/gmeek\/(.+)$/i.test(href)) {
        var sub = href.replace(/^https?:\/\/cxqrk\.github\.io\/gmeek\//i, "");
        links[i].setAttribute("href", rootPrefix + sub);
      }
    }

    // Explicitly guarantee #buttonHome always points to the site root
    var homeBtn = document.getElementById("buttonHome");
    if (homeBtn) {
      homeBtn.setAttribute("href", rootPrefix);
    }
  }

  function createSvg(pathD, viewBox) {
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", viewBox || "0 0 16 16");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("aria-hidden", "true");
    var path = document.createElementNS(ns, "path");
    path.setAttribute("fill", "currentColor");
    path.setAttribute("fill-rule", "evenodd");
    path.setAttribute("d", pathD);
    svg.appendChild(path);
    return svg;
  }

  /* ------------------------------------------------------------------------
     Shared: Strict 2-State Light / Dark Theme Toggle (No 'auto' state)
     ------------------------------------------------------------------------ */
  function setupBinaryThemeToggle() {
    var switchLink = document.querySelector('a[onclick*="modeSwitch"]');
    var binarySettings = {
      dark: ["dark", "moon", "", "dark-blue"],
      light: ["light", "sun", "", "github-light"]
    };

    function applyBinaryMode(mode) {
      var target = mode === "dark" ? "dark" : "light";
      localStorage.setItem("meek_theme", target);
      if (typeof window.changeTheme === "function") {
        window.changeTheme.apply(null, binarySettings[target]);
      } else {
        document.documentElement.setAttribute("data-color-mode", target);
      }
      if (switchLink) {
        var tip = target === "dark" ? "切换日间模式" : "切换夜间模式";
        switchLink.setAttribute("title", tip);
        switchLink.setAttribute("aria-label", tip);
      }
    }

    // Normalize any previously saved 'auto' mode into concrete light or dark
    var saved = localStorage.getItem("meek_theme") || document.documentElement.getAttribute("data-color-mode");
    if (saved !== "light" && saved !== "dark") {
      var prefersDark =
        window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
      applyBinaryMode(prefersDark ? "dark" : "light");
    } else {
      applyBinaryMode(saved);
    }

    // Override Gmeek's default 3-state modeSwitch with clean 2-state toggle
    window.modeSwitch = function () {
      var current = document.documentElement.getAttribute("data-color-mode");
      applyBinaryMode(current === "dark" ? "light" : "dark");
    };

    if (switchLink) {
      switchLink.setAttribute("role", "button");
      switchLink.setAttribute("tabindex", "0");
      switchLink.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          window.modeSwitch();
        }
      });
    }
  }

  /* ------------------------------------------------------------------------
     Shared: Back to Top Button
     ------------------------------------------------------------------------ */
  function setupBackToTop() {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "返回顶部");
    btn.setAttribute("title", "返回顶部");
    btn.appendChild(
      createSvg(
        "M3.47 7.78a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1-1.06 1.06L8.75 4.56v8.69a.75.75 0 0 1-1.5 0V4.56L4.53 7.78a.75.75 0 0 1-1.06 0Z"
      )
    );
    btn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.body.appendChild(btn);

    var ticking = false;
    window.addEventListener(
      "scroll",
      function () {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(function () {
          if (window.scrollY > 280) {
            btn.classList.add("is-visible");
          } else {
            btn.classList.remove("is-visible");
          }
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Index Page Enhancement
     ------------------------------------------------------------------------ */
  function enhanceIndexPage(rootPrefix) {
    document.body.classList.add("page-index");

    var content = document.getElementById("content");
    if (!content) return;

    // Style the motto block cleanly
    var firstDiv = content.querySelector(":scope > div");
    if (firstDiv && !firstDiv.classList.contains("blog-motto")) {
      firstDiv.classList.add("blog-motto");
    }

    // Add quiet editorial section header with post count
    var nav = content.querySelector("nav.SideNav");
    if (nav) {
      var items = nav.querySelectorAll(".SideNav-item");
      var metaBar = document.createElement("div");
      metaBar.className = "index-meta-bar";
      metaBar.innerHTML =
        '<span class="meta-title">全部随笔</span>' +
        '<span class="meta-count">共 ' +
        items.length +
        " 篇</span>";
      content.insertBefore(metaBar, nav);

      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        var topPath = item.querySelector(".svgTop1");
        if (topPath) {
          item.classList.add("is-pinned");
          var titleWrap = item.querySelector(".d-flex");
          if (titleWrap && !titleWrap.querySelector(".pin-badge")) {
            var badge = document.createElement("span");
            badge.className = "pin-badge";
            badge.textContent = "置顶";
            titleWrap.insertBefore(badge, titleWrap.firstChild);
          }
        }

        var labels = item.querySelectorAll(".LabelName");
        for (var j = 0; j < labels.length; j++) {
          applyTagDotColor(labels[j]);
        }
      }
    }

    // Make blogTitle clickable home link
    var blogTitle = document.querySelector("#header .blogTitle");
    if (blogTitle && !blogTitle.getAttribute("href")) {
      blogTitle.setAttribute("href", rootPrefix);
    }
  }

  /* ------------------------------------------------------------------------
     Post Page Enhancement
     ------------------------------------------------------------------------ */
  function enhancePostPage(rootPrefix) {
    document.body.classList.add("page-post");

    // 1. Reading progress bar
    var progressWrap = document.createElement("div");
    progressWrap.className = "reading-progress";
    progressWrap.setAttribute("aria-hidden", "true");
    var progressBar = document.createElement("div");
    progressBar.className = "reading-progress-bar";
    progressWrap.appendChild(progressBar);
    document.body.appendChild(progressWrap);

    window.addEventListener(
      "scroll",
      function () {
        var docHeight =
          document.documentElement.scrollHeight - window.innerHeight;
        var ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
        progressBar.style.width = (ratio * 100).toFixed(2) + "%";
      },
      { passive: true }
    );

    // 2. Restructure header: clean top bar + prominent editorial title + meta row
    var header = document.getElementById("header");
    var titleEl = header && header.querySelector(".postTitle");
    var rightEl = header && header.querySelector(".title-right");

    if (header && titleEl && rightEl) {
      var topNav = document.createElement("div");
      topNav.className = "post-top-nav";

      var brandLink = document.createElement("a");
      brandLink.className = "post-brand-link";
      brandLink.setAttribute("href", rootPrefix);
      brandLink.appendChild(
        createSvg(
          "M9.78 12.78a.75.75 0 0 1-1.06 0L4.47 8.53a.75.75 0 0 1 0-1.06l4.25-4.25a.751.751 0 0 1 1.042.018.751.751 0 0 1 .018 1.042L6.56 8l3.22 3.22a.75.75 0 0 1 0 1.06Z"
        )
      );
      var brandText = document.createElement("span");
      brandText.textContent = "线条の随笔";
      brandLink.appendChild(brandText);

      topNav.appendChild(brandLink);
      topNav.appendChild(rightEl);
      header.insertBefore(topNav, titleEl);

      // Compute word count & reading time from postBody
      var postBody = document.getElementById("postBody");
      var plainText = postBody ? (postBody.textContent || "").replace(/\s+/g, "") : "";
      var charCount = plainText.length;
      var readMin = Math.max(1, Math.round(charCount / 320));

      var metaRow = document.createElement("div");
      metaRow.className = "post-meta-row";
      metaRow.innerHTML =
        '<span class="post-meta-item" id="postMetaDate"></span>' +
        '<span class="post-meta-sep" id="postMetaSep1" style="display:none">·</span>' +
        '<span class="post-meta-item">约 ' +
        charCount +
        " 字</span>" +
        '<span class="post-meta-sep">·</span>' +
        '<span class="post-meta-item">阅读约 ' +
        readMin +
        " 分钟</span>" +
        '<span class="post-meta-tags" id="postMetaTags" style="display:inline-flex;gap:6px;flex-wrap:wrap;"></span>';
      header.appendChild(metaRow);

      // Fetch postList.json to enrich date, tags, and Prev/Next pager
      fetch(rootPrefix + "postList.json")
        .then(function (res) {
          return res.ok ? res.json() : null;
        })
        .then(function (data) {
          if (!data) return;
          var labelColors = data.labelColorDict || {};
          var posts = [];
          var keys = Object.keys(data);
          for (var k = 0; k < keys.length; k++) {
            if (keys[k] === "labelColorDict") continue;
            posts.push(data[keys[k]]);
          }

          var currentTitle = (titleEl.textContent || "").trim();
          var currentIndex = -1;
          for (var i = 0; i < posts.length; i++) {
            if ((posts[i].postTitle || "").trim() === currentTitle) {
              currentIndex = i;
              break;
            }
          }

          if (currentIndex !== -1) {
            var current = posts[currentIndex];
            var dateEl = document.getElementById("postMetaDate");
            var sep1 = document.getElementById("postMetaSep1");
            if (dateEl && current.createdDate) {
              dateEl.textContent = current.createdDate;
              if (sep1) sep1.style.display = "inline";
            }

            var tagsWrap = document.getElementById("postMetaTags");
            if (tagsWrap && Array.isArray(current.labels)) {
              for (var t = 0; t < current.labels.length; t++) {
                var lb = current.labels[t];
                var tagA = document.createElement("a");
                tagA.className = "post-meta-tag";
                tagA.href = rootPrefix + "tag.html#" + encodeURIComponent(lb);
                var dot = document.createElement("span");
                dot.className = "tag-dot";
                dot.style.backgroundColor = labelColors[lb] || "var(--accent)";
                tagA.appendChild(dot);
                tagA.appendChild(document.createTextNode(lb));
                tagsWrap.appendChild(tagA);
              }
            }

            // Adjacent post navigation (newer = index - 1, older = index + 1)
            var newerPost = currentIndex > 0 ? posts[currentIndex - 1] : null;
            var olderPost = currentIndex < posts.length - 1 ? posts[currentIndex + 1] : null;
            if (newerPost || olderPost) {
              var pager = document.createElement("nav");
              pager.className = "post-pager";
              pager.setAttribute("aria-label", "文章导航");

              if (newerPost) {
                var prevCard = document.createElement("a");
                prevCard.className = "post-pager-card is-prev";
                prevCard.href = rootPrefix + newerPost.postUrl;
                prevCard.innerHTML =
                  '<span class="post-pager-label">← 较新一篇</span>' +
                  '<span class="post-pager-title"></span>';
                prevCard.querySelector(".post-pager-title").textContent = newerPost.postTitle;
                pager.appendChild(prevCard);
              } else {
                pager.appendChild(document.createElement("div"));
              }

              if (olderPost) {
                var nextCard = document.createElement("a");
                nextCard.className = "post-pager-card is-next";
                nextCard.href = rootPrefix + olderPost.postUrl;
                nextCard.innerHTML =
                  '<span class="post-pager-label">较早一篇 →</span>' +
                  '<span class="post-pager-title"></span>';
                nextCard.querySelector(".post-pager-title").textContent = olderPost.postTitle;
                pager.appendChild(nextCard);
              }

              var cmBtn = document.getElementById("cmButton");
              if (cmBtn && cmBtn.parentNode) {
                cmBtn.parentNode.insertBefore(pager, cmBtn);
              }
            }
          }
        })
        .catch(function () {
          // Graceful fallback if postList.json is unavailable
        });
    }

    // Refine comment button copy
    var cmButton = document.getElementById("cmButton");
    if (cmButton && cmButton.textContent.trim() === "评论") {
      cmButton.textContent = "展开评论区";
    }
  }

  /* ------------------------------------------------------------------------
     Tag & Search Page Enhancement
     ------------------------------------------------------------------------ */
  function enhanceTagPage() {
    document.body.classList.add("page-tag");

    var input = document.querySelector(".subnav-search-input");
    if (input) {
      input.setAttribute("placeholder", "搜索随笔标题...");
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter" && typeof window.searchShow === "function") {
          e.preventDefault();
          window.searchShow();
          syncTagPageVisuals();
        }
      });
    }

    // Keyboard shortcut '/' to focus search input
    document.addEventListener("keydown", function (e) {
      if (
        e.key === "/" &&
        input &&
        document.activeElement !== input &&
        !/INPUT|TEXTAREA/.test(document.activeElement.tagName)
      ) {
        e.preventDefault();
        input.focus();
      }
    });

    function syncTagPageVisuals() {
      var hash = decodeURI(window.location.hash.slice(1) || "All");
      var tagButtons = document.querySelectorAll("#taglabel button.Label");
      for (var i = 0; i < tagButtons.length; i++) {
        var btn = tagButtons[i];
        applyTagDotColor(btn);
        var rawTag = btn.getAttribute("data-tag-name");
        if (!rawTag) {
          var clone = btn.cloneNode(true);
          var counterClone = clone.querySelector(".Counter");
          if (counterClone) counterClone.remove();
          rawTag = clone.textContent.replace(/\u00a0/g, " ").trim();
          btn.setAttribute("data-tag-name", rawTag);

          // Clean up leading &nbsp; injected by Gmeek and localize 'All'
          var firstText = btn.firstChild;
          if (firstText && firstText.nodeType === 3) {
            firstText.nodeValue = rawTag === "All" ? "全部" : rawTag;
          }
        }
        if (rawTag === hash || (hash === "" && rawTag === "All")) {
          btn.classList.add("is-active");
        } else {
          btn.classList.remove("is-active");
        }
      }

      var itemLabels = document.querySelectorAll("nav.SideNav .LabelName");
      for (var j = 0; j < itemLabels.length; j++) {
        applyTagDotColor(itemLabels[j]);
      }

      // Friendly Chinese heading & empty state
      var tagTitle = document.querySelector(".tagTitle");
      if (tagTitle) {
        var raw = tagTitle.textContent.trim();
        if (raw === "Tag #All" || raw === "Tag #") {
          tagTitle.textContent = "全部归档";
        } else if (raw.indexOf("Tag #") === 0) {
          tagTitle.textContent = "标签 · " + raw.slice(5);
        } else if (raw.indexOf("Search #") === 0) {
          var kw = raw.slice(8);
          tagTitle.textContent = kw ? "搜索 · " + kw : "站内搜索";
        }
      }

      var notFind = document.querySelector(".notFind");
      if (notFind && notFind.style.display !== "none") {
        var queryText = input ? input.value.trim() : "";
        notFind.innerHTML =
          "<div>没有找到与「" +
          (queryText || hash)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;") +
          "」相关的随笔</div>" +
          '<button type="button" class="notFind-reset">查看全部随笔</button>';
        var resetBtn = notFind.querySelector(".notFind-reset");
        if (resetBtn) {
          resetBtn.addEventListener("click", function () {
            if (typeof window.updateShowTag === "function") {
              window.updateShowTag("All");
            }
          });
        }
      }
    }

    // Observe dynamic rendering performed by Gmeek's XHR callback
    var tagLabelEl = document.getElementById("taglabel");
    var sideNavEl = document.querySelector("nav.SideNav");
    var titleEl = document.querySelector(".tagTitle");

    if (typeof MutationObserver !== "undefined") {
      var observer = new MutationObserver(function () {
        syncTagPageVisuals();
      });
      if (tagLabelEl) observer.observe(tagLabelEl, { childList: true });
      if (sideNavEl) observer.observe(sideNavEl, { childList: true });
      if (titleEl) observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }

    window.addEventListener("hashchange", function () {
      setTimeout(syncTagPageVisuals, 0);
    });

    setTimeout(syncTagPageVisuals, 80);
  }

  /* ------------------------------------------------------------------------
     Init — Always detect page type after DOM is ready
     ------------------------------------------------------------------------ */
  onReady(function () {
    var isPostPage =
      Boolean(document.getElementById("postBody")) ||
      location.pathname.indexOf("/post/") !== -1;
    var isTagPage = Boolean(document.getElementById("taglabel"));
    var isIndexPage =
      !isPostPage && !isTagPage && Boolean(document.querySelector(".blogTitle"));
    var rootPrefix = isPostPage ? "../" : "./";

    normalizeSiteLinks(rootPrefix);
    setupBinaryThemeToggle();
    setupBackToTop();

    if (isIndexPage) {
      enhanceIndexPage(rootPrefix);
    } else if (isPostPage) {
      enhancePostPage(rootPrefix);
    } else if (isTagPage) {
      enhanceTagPage();
    }
  });
})();
