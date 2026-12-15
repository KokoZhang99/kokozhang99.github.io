/**
 * Koko Zhang Portfolio — Interactive Gallery Engine
 * 处理精简双行吸顶导航、横向瀑布流排布、分类下拉与筛选、滚动渐显、沉浸式大图灯箱与关于页渲染。
 */

(function () {
  const DATA = window.PORTFOLIO_DATA;
  if (!DATA) return;

  const CHEVRON_SVG = `<svg class="nav-chevron" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>`;
  const MENU_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;
  const CLOSE_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><line x1="6" y1="6" x2="18" y2="18"/><line x1="18" y1="6" x2="6" y2="18"/></svg>`;
  const ZOOM_SVG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>`;
  const PREV_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>`;
  const NEXT_SVG = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>`;

  const prefersReducedMotion = () =>
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function navigateWithTransition(href) {
    if (!href) return;
    if (prefersReducedMotion()) {
      window.location.href = href;
      return;
    }
    document.body.classList.add("page-leaving");
    window.setTimeout(() => {
      window.location.href = href;
    }, 170);
  }

  function getSeriesByCategory(catId) {
    if (!catId || catId === "all") return DATA.series;
    return DATA.series.filter((s) => s.category === catId);
  }

  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function rollLabel(text) {
    const safe = escapeHtml(text);
    return `<span class="roll-text"><span class="roll-text-inner">${safe}</span><span class="roll-text-clone" aria-hidden="true">${safe}</span></span>`;
  }

  function formatPlainTextHtml(text) {
    if (!text) return "";
    return text
      .split("\n")
      .map((line) => `<p>${escapeHtml(line)}</p>`)
      .join("");
  }

  function formatCaptionHtml(cap) {
    if (!cap) return "";
    const lines = cap.split("\n").filter(Boolean);
    if (lines.length === 1) {
      return `<div class="artwork-caption">${escapeHtml(lines[0])}</div>`;
    }
    const [first, ...rest] = lines;
    return `
      <div class="artwork-caption">
        <div class="artwork-caption-title">${escapeHtml(first)}</div>
        <div class="artwork-caption-body">${rest.map((l) => escapeHtml(l)).join("<br />")}</div>
      </div>`;
  }

  function getTotalImageCount(series) {
    const mainCount = series.images ? series.images.length : 0;
    const bottomCount = series.bottomRowImages ? series.bottomRowImages.length : 0;
    const carouselCount = series.carousels
      ? series.carousels.reduce((sum, c) => sum + (c.images ? c.images.length : 0), 0)
      : 0;
    const editorialCount = series.editorialBlocks
      ? series.editorialBlocks.reduce((sum, b) => sum + (b.images ? b.images.length : 0), 0)
      : 0;
    return mainCount + bottomCount + carouselCount + editorialCount;
  }

  function getImageCaption(series, src) {
    if (!series.captions) return "";
    if (series.captions[src]) return series.captions[src];
    const fileName = src.split("/").pop();
    return series.captions[fileName] || "";
  }

  function getAllSeriesImages(series) {
    const list = [];
    (series.images || []).forEach((src) =>
      list.push({ src, caption: getImageCaption(series, src) })
    );
    (series.bottomRowImages || []).forEach((src) =>
      list.push({ src, caption: getImageCaption(series, src) })
    );
    (series.carousels || []).forEach((c) => {
      (c.images || []).forEach((src) =>
        list.push({
          src,
          caption: getImageCaption(series, src) || (c.hideTitle ? "" : c.title || "")
        })
      );
    });
    (series.editorialBlocks || []).forEach((b) => {
      const cap = [b.captionTitle, b.captionSub].filter(Boolean).join(" — ");
      (b.images || []).forEach((src) => list.push({ src, caption: cap }));
    });
    return list;
  }

  function getColumnCount() {
    const w = window.innerWidth;
    if (w <= 600) return 1;
    if (w <= 960) return 2;
    return 3;
  }

  /* ========================================================================
     1. Two-Row Sticky Frosted Header (Row 1: Brand + About, Row 2: Categories)
     ======================================================================== */
  function renderHeader(activePage, activeCategory, activeSeriesId, onHomeFilter) {
    const headerHost = document.getElementById("site-header-host");
    if (!headerHost) return;

    const subnavItemsHtml = DATA.categories
      .map((cat) => {
        if (cat.id === "all") {
          const isActive = activePage === "home" && activeCategory === "all";
          return `<a class="nav-link ${isActive ? "is-active" : ""}" data-filter-cat="all" href="index.html">${rollLabel(cat.label)}</a>`;
        }
        if (cat.directSeriesId) {
          const isActive = activeSeriesId === cat.directSeriesId || activeCategory === cat.id;
          return `<a class="nav-link ${isActive ? "is-active" : ""}" href="series.html?id=${cat.directSeriesId}">${rollLabel(cat.label)}</a>`;
        }
        const subSeries = getSeriesByCategory(cat.id);
        const isActive =
          activeCategory === cat.id ||
          subSeries.some((s) => s.id === activeSeriesId);
        const wideClass = subSeries.length > 6 ? "is-wide" : "";
        const subHtml = subSeries
          .map(
            (s) => `
            <a class="dropdown-item ${s.id === activeSeriesId ? "is-active" : ""}" href="series.html?id=${s.id}">
              <span>${s.title}</span>
              <span class="dropdown-count">${getTotalImageCount(s)}</span>
            </a>`
          )
          .join("");

        return `
          <div class="nav-dropdown">
            <a class="nav-link ${isActive ? "is-active" : ""}" data-filter-cat="${cat.id}" href="index.html?category=${cat.id}">
              ${rollLabel(cat.label)}<span class="nav-count">(${subSeries.length})</span>
              ${CHEVRON_SVG}
            </a>
            <div class="dropdown-panel ${wideClass}">
              ${subHtml}
            </div>
          </div>`;
      })
      .join("");

    const mobileGroupsHtml = DATA.categories
      .filter((c) => c.id !== "all")
      .map((cat) => {
        if (cat.directSeriesId) {
          return `
            <div class="mobile-nav-group">
              <a class="mobile-nav-link" href="series.html?id=${cat.directSeriesId}">${cat.label}</a>
            </div>`;
        }
        const subSeries = getSeriesByCategory(cat.id);
        return `
          <div class="mobile-nav-group">
            <a class="mobile-nav-link" href="index.html?category=${cat.id}">${cat.label}</a>
            <div class="mobile-sublist">
              ${subSeries
                .map(
                  (s) =>
                    `<a class="mobile-sublink" href="series.html?id=${s.id}">${s.title} (${getTotalImageCount(s)})</a>`
                )
                .join("")}
            </div>
          </div>`;
      })
      .join("");

    headerHost.innerHTML = `
      <header class="site-header" id="site-header">
        <div class="header-inner">
          <a class="brand" href="index.html">${DATA.siteTitle}</a>
          <div class="header-right">
            <a class="nav-link header-about-desktop ${activePage === "about" ? "is-active" : ""}" href="about.html">${rollLabel("About")}</a>
            <button class="nav-toggle" id="mobile-nav-toggle" aria-label="Toggle Menu" aria-expanded="false">
              ${MENU_SVG}
            </button>
          </div>
        </div>
        <div class="subnav-bar">
          <div class="subnav-inner">
            <nav class="nav-desktop" id="category-nav" aria-label="Portfolio Categories">
              ${subnavItemsHtml}
            </nav>
            <div class="gallery-meta" id="gallery-meta"></div>
          </div>
        </div>
      </header>
      <div class="mobile-drawer" id="mobile-drawer">
        <div class="mobile-nav-group">
          <a class="mobile-nav-link" href="index.html">All Works</a>
        </div>
        ${mobileGroupsHtml}
        <div class="mobile-nav-group">
          <a class="mobile-nav-link" href="about.html">About</a>
        </div>
      </div>
    `;

    // Smooth category filtering directly on homepage
    if (activePage === "home" && typeof onHomeFilter === "function") {
      const catNav = document.getElementById("category-nav");
      if (catNav) {
        catNav.addEventListener("click", (e) => {
          const link = e.target.closest("a[data-filter-cat]");
          if (!link) return;
          e.preventDefault();
          const catId = link.dataset.filterCat;
          catNav.querySelectorAll(".nav-link").forEach((el) => {
            el.classList.toggle("is-active", el === link);
          });
          onHomeFilter(catId);
        });
      }
    }

    // Scroll hairline effect
    const headerEl = document.getElementById("site-header");
    const onScroll = () => {
      headerEl.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // Mobile drawer toggle
    const toggleBtn = document.getElementById("mobile-nav-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        toggleBtn.innerHTML = isOpen ? CLOSE_SVG : MENU_SVG;
        document.body.style.overflow = isOpen ? "hidden" : "";
      });
    }
  }

  function renderFooter(isHome) {
    const footerHost = document.getElementById("site-footer-host");
    if (!footerHost) return;
    const year = new Date().getFullYear();
    footerHost.innerHTML = `
      <footer class="site-footer">
        <span>© ${year} ${DATA.siteTitle}. All rights reserved.</span>
        <div class="footer-actions">
          ${isHome ? `<button class="footer-replay-btn" id="replay-intro-btn" type="button">${rollLabel("Replay Intro")}</button>` : ""}
          <a class="back-to-top" href="#top">${rollLabel("Back to top ↑")}</a>
        </div>
      </footer>
    `;
    if (isHome) {
      const replayBtn = document.getElementById("replay-intro-btn");
      if (replayBtn) {
        replayBtn.addEventListener("click", () => launchIntroStage(true));
      }
    }
  }

  /* ========================================================================
     2. Apple-Style Smooth Scroll Reveal & Horizontal-First Masonry
     ======================================================================== */
  function observeRevealItems(container) {
    const items = Array.from(container.querySelectorAll(".gallery-item:not(.is-visible)"));
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        let stagger = 0;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            el.style.transitionDelay = `${Math.min(stagger * 45, 220)}ms`;
            el.classList.add("is-visible");
            observer.unobserve(el);
            stagger += 1;
          }
        });
      },
      { rootMargin: "0px 0px 100px 0px", threshold: 0.02 }
    );

    items.forEach((el) => observer.observe(el));
  }

  function getImageWeight(src, caption) {
    const ratios = window.IMAGE_RATIOS || {};
    let weight = ratios[src] || 1.0;
    if (caption) {
      weight += caption.length > 120 ? 0.65 : 0.22;
    }
    return weight;
  }

  function renderHorizontalMasonry(container, cardEntries) {
    const colCount = getColumnCount();
    const columns = Array.from({ length: colCount }, () => []);
    const colHeights = Array.from({ length: colCount }, () => 0);

    // Shortest-column balanced placement: keeps Row 1 left-to-right and top-to-bottom
    // reading flow while keeping all column bottoms cleanly balanced.
    cardEntries.forEach((entry) => {
      const html = typeof entry === "string" ? entry : entry.html;
      const weight = typeof entry === "string" ? 1.0 : entry.weight;
      let bestCol = 0;
      for (let c = 1; c < colCount; c += 1) {
        if (colHeights[c] < colHeights[bestCol]) {
          bestCol = c;
        }
      }
      columns[bestCol].push(html);
      colHeights[bestCol] += weight + 0.06;
    });

    container.innerHTML = columns
      .map((colItems) => `<div class="masonry-col">${colItems.join("")}</div>`)
      .join("");

    observeRevealItems(container);
  }

  /* ========================================================================
     3. Homepage Masonry Gallery
     ======================================================================== */
  function initHomePage() {
    const initialCat = getQueryParam("category") || "all";
    let currentCat = DATA.categories.some((c) => c.id === initialCat) ? initialCat : "all";
    let lastColCount = getColumnCount();

    const galleryEl = document.getElementById("home-gallery");
    if (!galleryEl) return;

    function buildHomeCards(list) {
      return list.map((item, idx) => ({
        weight: getImageWeight(item.cover, ""),
        html: `
          <a class="gallery-item ${idx < 6 ? "is-visible" : ""}" href="series.html?id=${item.id}" aria-label="${item.title}">
            <img src="${item.cover}" alt="${item.title}" loading="${idx < 6 ? "eager" : "lazy"}" decoding="async" />
            <div class="card-overlay">
              <div class="card-category">${item.categoryLabel}</div>
              <div class="card-title-row">
                <div class="card-title">${item.title}</div>
                <div class="card-count">${getTotalImageCount(item)} ${getTotalImageCount(item) === 1 ? "work" : "works"}</div>
              </div>
            </div>
          </a>`
      }));
    }

    let updateParallax = () => {};

    function renderGrid(catId) {
      currentCat = catId;
      const list = getSeriesByCategory(catId);
      const metaEl = document.getElementById("gallery-meta");
      if (metaEl) {
        metaEl.textContent = `${list.length} Series`;
      }
      renderHorizontalMasonry(galleryEl, buildHomeCards(list));
      updateParallax();
    }

    renderHeader("home", currentCat, null, (catId) => {
      const url = new URL(window.location.href);
      if (catId === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", catId);
      }
      window.history.replaceState({}, "", url.toString());
      renderGrid(catId);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    renderFooter(true);
    updateParallax = initHomeParallax(galleryEl);
    renderGrid(currentCat);
    if (document.documentElement.classList.contains("has-intro")) {
      launchIntroStage(false);
    }

    window.addEventListener("resize", () => {
      const nextCols = getColumnCount();
      if (nextCols !== lastColCount) {
        lastColCount = nextCols;
        renderGrid(currentCat);
      }
    });
  }

  /* ========================================================================
     4. Series Detail Page + Apple-Style Immersive Lightbox
     ======================================================================== */
  function initSeriesPage() {
    const id = getQueryParam("id") || DATA.series[0].id;
    const seriesIndex = DATA.series.findIndex((s) => s.id === id);
    const series = seriesIndex >= 0 ? DATA.series[seriesIndex] : DATA.series[0];
    let lastColCount = getColumnCount();

    document.title = `${series.title} — ${DATA.siteTitle}`;
    renderHeader("series", series.category, series.id);
    renderFooter();

    const totalWorks = getTotalImageCount(series);
    const allImages = getAllSeriesImages(series);

    const headerBox = document.getElementById("series-header");
    if (headerBox) {
      const catLink =
        series.category === series.id
          ? `index.html`
          : `index.html?category=${series.category}`;
      headerBox.innerHTML = `
        <div class="breadcrumb">
          <a href="index.html">All Works</a>
          <span>/</span>
          <a href="${catLink}">${series.categoryLabel}</a>
        </div>
        <div class="series-title-row">
          <h1 class="series-title">${series.title}</h1>
          <span class="series-count-pill">${totalWorks} ${totalWorks === 1 ? "Work" : "Works"}</span>
        </div>
        ${series.descriptionHtml ? `<div class="series-description">${series.descriptionHtml}</div>` : series.description ? `<div class="series-description">${formatPlainTextHtml(series.description)}</div>` : ""}
      `;
    }

    const galleryEl = document.getElementById("series-gallery");
    const isStoryMode = series.layout === "story";
    const lightboxTargets = [];
    let insertAfterEl = galleryEl;

    function renderDetailGrid() {
      if (!galleryEl) return;
      if (isStoryMode || !series.images || !series.images.length) {
        galleryEl.style.display = "none";
        return;
      }
      const cards = series.images.map((src, idx) => {
        const cap = getImageCaption(series, src);
        return {
          weight: getImageWeight(src, cap),
          html: `
          <div class="gallery-item ${idx < 6 ? "is-visible" : ""}" role="button" tabindex="0" data-index="${idx}" aria-label="View ${series.title} image ${idx + 1}">
            <div class="artwork-media">
              <img src="${src}" alt="${series.title} — ${idx + 1}" loading="${idx < 6 ? "eager" : "lazy"}" decoding="async" />
              <div class="artwork-overlay">
                <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
              </div>
            </div>
            ${formatCaptionHtml(cap)}
          </div>`
        };
      });
      renderHorizontalMasonry(galleryEl, cards);
    }

    if (isStoryMode && series.images && series.images.length) {
      galleryEl.style.display = "none";
      const storyEl = document.createElement("div");
      storyEl.className = "story-flow";
      storyEl.id = "story-flow";
      storyEl.innerHTML = series.images
        .map((src, idx) => {
          const rawCap = getImageCaption(series, src);
          const lines = rawCap ? rawCap.split("\n").filter(Boolean) : [];
          const heading = lines.length ? lines[0].replace(/^\d+\.\s*/, "") : `${series.title} ${idx + 1}`;
          const body = lines.slice(1).join(" ");
          const numStr = String(idx + 1).padStart(2, "0");
          const reversedClass = idx % 2 === 1 ? "is-reversed" : "";
          const focusClass = idx === 0 ? "is-in-focus" : "";

          return `
            <article class="story-chapter ${reversedClass} ${focusClass}">
              <div class="story-media gallery-item is-visible" role="button" tabindex="0" data-index="${idx}" aria-label="View ${escapeHtml(heading)}">
                <img src="${src}" alt="${escapeHtml(heading)}" loading="${idx < 2 ? "eager" : "lazy"}" decoding="async" />
                <div class="artwork-overlay">
                  <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
                </div>
              </div>
              <div class="story-copy">
                <div class="story-index">${numStr}</div>
                <h2 class="story-heading">${escapeHtml(heading)}</h2>
                ${body ? `<p class="story-body">${escapeHtml(body)}</p>` : ""}
              </div>
            </article>`;
        })
        .join("");

      insertAfterEl.insertAdjacentElement("afterend", storyEl);
      insertAfterEl = storyEl;
      lightboxTargets.push(storyEl);

      const chapters = Array.from(storyEl.querySelectorAll(".story-chapter"));
      if ("IntersectionObserver" in window && !prefersReducedMotion()) {
        const chapterObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-in-focus");
                chapterObserver.unobserve(entry.target);
              }
            });
          },
          { rootMargin: "0px 0px -8% 0px", threshold: 0.2 }
        );
        chapters.forEach((ch) => chapterObserver.observe(ch));
      } else {
        chapters.forEach((ch) => ch.classList.add("is-in-focus"));
      }
    } else {
      renderDetailGrid();
      if (series.images && series.images.length) lightboxTargets.push(galleryEl);
    }

    // Optional compact 4-across bottom strip (e.g. Taoism 001-004)
    if (series.bottomRowImages && series.bottomRowImages.length) {
      const stripEl = document.createElement("div");
      stripEl.className = "bottom-strip";
      const offset = series.images.length;
      stripEl.innerHTML = series.bottomRowImages
        .map((src, idx) => {
          const cap = getImageCaption(series, src);
          return `
          <div class="gallery-item is-visible" role="button" tabindex="0" data-index="${offset + idx}" aria-label="View ${series.title} image ${offset + idx + 1}">
            <img src="${src}" alt="${series.title} — ${offset + idx + 1}" loading="lazy" decoding="async" />
            <div class="artwork-overlay">
              <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
            </div>
            ${cap ? `<div class="artwork-caption">${escapeHtml(cap)}</div>` : ""}
          </div>`;
        })
        .join("");

      if (isStoryMode) {
        const stripWrap = document.createElement("section");
        stripWrap.className = "bottom-strip-wrap";
        stripWrap.innerHTML = `<div class="bottom-strip-label">Studies &amp; Details</div>`;
        stripWrap.appendChild(stripEl);
        insertAfterEl.insertAdjacentElement("afterend", stripWrap);
        insertAfterEl = stripWrap;
      } else {
        insertAfterEl.insertAdjacentElement("afterend", stripEl);
        insertAfterEl = stripEl;
      }
      lightboxTargets.push(stripEl);
    }

    // Optional Apple-style Horizontal Carousels (Product & Stall, Exhibition & Publication)
    if (series.carousels && series.carousels.length) {
      const stackEl = document.createElement("div");
      const hasAbove = (series.images && series.images.length) || (series.bottomRowImages && series.bottomRowImages.length);
      stackEl.className = `carousels-stack ${hasAbove ? "has-gallery-above" : ""} ${series.carouselLayout === "paired" ? "is-paired" : ""}`;

      let runningOffset = (series.images ? series.images.length : 0) + (series.bottomRowImages ? series.bottomRowImages.length : 0);

      series.carousels.forEach((group, gIdx) => {
        const startOffset = runningOffset;
        runningOffset += group.images.length;

        const section = document.createElement("section");
        section.className = "carousel-section";

        const headHtml = group.hideTitle
          ? ""
          : `
            <div class="carousel-head">
              <div class="carousel-title-wrap">
                <h2 class="carousel-title">${group.title}</h2>
                ${group.description ? `<p class="carousel-desc">${group.description}</p>` : ""}
              </div>
              <div class="carousel-controls">
                <button class="carousel-arrow" type="button" data-dir="-1" aria-label="Previous slides">${PREV_SVG}</button>
                <button class="carousel-arrow" type="button" data-dir="1" aria-label="Next slides">${NEXT_SVG}</button>
              </div>
            </div>`;

        const floatArrowsHtml = group.hideTitle
          ? `
            <button class="carousel-float-arrow carousel-float-prev" type="button" data-dir="-1" aria-label="Previous slide">${PREV_SVG}</button>
            <button class="carousel-float-arrow carousel-float-next" type="button" data-dir="1" aria-label="Next slide">${NEXT_SVG}</button>`
          : "";

        const slidesHtml = group.images
          .map((src, idx) => {
            const cap = getImageCaption(series, src);
            return `
            <div class="carousel-slide gallery-item is-visible" role="button" tabindex="0" data-index="${startOffset + idx}" aria-label="View image ${idx + 1}">
              <img src="${src}" alt="${group.title || series.title} — ${idx + 1}" loading="${gIdx < 2 && idx < 3 ? "eager" : "lazy"}" decoding="async" />
              <div class="artwork-overlay">
                <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
              </div>
              ${cap ? `<div class="artwork-caption">${cap}</div>` : ""}
            </div>`;
          })
          .join("");

        const dotsHtml = group.images
          .map(
            (_, idx) =>
              `<button class="carousel-dot ${idx === 0 ? "is-active" : ""}" type="button" data-slide="${idx}" aria-label="Go to slide ${idx + 1}"></button>`
          )
          .join("");

        section.innerHTML = `
          ${headHtml}
          <div class="carousel-viewport">
            ${floatArrowsHtml}
            <div class="carousel-track">${slidesHtml}</div>
          </div>
          <div class="carousel-dots">${dotsHtml}</div>
        `;

        const track = section.querySelector(".carousel-track");
        const dots = Array.from(section.querySelectorAll(".carousel-dot"));
        const slides = Array.from(section.querySelectorAll(".carousel-slide"));

        function scrollBySlide(dir) {
          if (!slides.length) return;
          const step = slides[0].getBoundingClientRect().width + 18;
          track.scrollBy({ left: dir * step, behavior: "smooth" });
        }

        section.querySelectorAll("[data-dir]").forEach((btn) => {
          btn.addEventListener("click", () => scrollBySlide(Number(btn.dataset.dir)));
        });

        dots.forEach((dot) => {
          dot.addEventListener("click", () => {
            const idx = Number(dot.dataset.slide);
            const target = slides[idx];
            if (target) {
              track.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
            }
          });
        });

        let rafId = 0;
        track.addEventListener(
          "scroll",
          () => {
            cancelAnimationFrame(rafId);
            rafId = requestAnimationFrame(() => {
              if (!slides.length) return;
              const step = slides[0].getBoundingClientRect().width + 18;
              const activeIdx = Math.min(
                slides.length - 1,
                Math.max(0, Math.round(track.scrollLeft / step))
              );
              dots.forEach((d, i) => d.classList.toggle("is-active", i === activeIdx));
            });
          },
          { passive: true }
        );

        stackEl.appendChild(section);
      });

      insertAfterEl.insertAdjacentElement("afterend", stackEl);
      insertAfterEl = stackEl;
      lightboxTargets.push(stackEl);
    }

    // Optional Curated Editorial Blocks (Exhibition & Publication)
    if (series.editorialBlocks && series.editorialBlocks.length) {
      const gridEl = document.createElement("div");
      gridEl.className = "editorial-grid";

      let runningOffset =
        (series.images ? series.images.length : 0) +
        (series.bottomRowImages ? series.bottomRowImages.length : 0) +
        (series.carousels
          ? series.carousels.reduce((s, c) => s + (c.images ? c.images.length : 0), 0)
          : 0);

      series.editorialBlocks.forEach((block, bIdx) => {
        const startOffset = runningOffset;
        runningOffset += block.images.length;

        const card = document.createElement("article");
        card.className = "editorial-card";

        let mediaHtml = "";
        if (block.type === "carousel") {
          const slidesHtml = block.images
            .map(
              (src, idx) => `
              <div class="carousel-slide gallery-item is-visible" role="button" tabindex="0" data-index="${startOffset + idx}" aria-label="View image ${idx + 1}">
                <img src="${src}" alt="${escapeHtml(block.captionTitle || block.captionSub || series.title)}" loading="${bIdx < 4 && idx === 0 ? "eager" : "lazy"}" decoding="async" />
                <div class="artwork-overlay">
                  <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
                </div>
              </div>`
            )
            .join("");

          const dotsHtml = block.images
            .map(
              (_, idx) =>
                `<button class="carousel-dot ${idx === 0 ? "is-active" : ""}" type="button" data-slide="${idx}" aria-label="Go to slide ${idx + 1}"></button>`
            )
            .join("");

          mediaHtml = `
            <div class="carousel-viewport">
              <button class="carousel-float-arrow carousel-float-prev" type="button" data-dir="-1" aria-label="Previous slide">${PREV_SVG}</button>
              <button class="carousel-float-arrow carousel-float-next" type="button" data-dir="1" aria-label="Next slide">${NEXT_SVG}</button>
              <div class="carousel-track">${slidesHtml}</div>
            </div>
            <div class="carousel-dots">${dotsHtml}</div>`;
        } else if (block.type === "single") {
          mediaHtml = `
            <div class="editorial-single gallery-item is-visible" role="button" tabindex="0" data-index="${startOffset}" aria-label="${escapeHtml(block.captionTitle)}">
              <img src="${block.images[0]}" alt="${escapeHtml(block.captionTitle)}" loading="eager" decoding="async" />
              <div class="artwork-overlay">
                <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
              </div>
            </div>`;
        } else if (block.type === "vertical-stack") {
          mediaHtml = `
            <div class="editorial-vertical-stack">
              ${block.images
                .map(
                  (src, idx) => `
                <div class="gallery-item is-visible" role="button" tabindex="0" data-index="${startOffset + idx}" aria-label="${escapeHtml(block.captionTitle)} — ${idx + 1}">
                  <img src="${src}" alt="${escapeHtml(block.captionTitle)} — ${idx + 1}" loading="lazy" decoding="async" />
                  <div class="artwork-overlay">
                    <span class="zoom-badge" aria-hidden="true">${ZOOM_SVG}</span>
                  </div>
                </div>`
                )
                .join("")}
            </div>`;
        }

        const captionHtml = `
          <div class="editorial-caption">
            ${block.captionTitle ? `<div class="editorial-caption-title">${escapeHtml(block.captionTitle)}</div>` : ""}
            ${block.captionSub ? `<div class="editorial-caption-sub">${escapeHtml(block.captionSub)}</div>` : ""}
            ${block.linkHref ? `<a class="editorial-link-pill" href="${block.linkHref}" target="_blank" rel="noopener noreferrer">${escapeHtml(block.linkLabel || block.linkHref)}</a>` : ""}
          </div>`;

        card.innerHTML = `${mediaHtml}${captionHtml}`;

        if (block.type === "carousel") {
          const track = card.querySelector(".carousel-track");
          const dots = Array.from(card.querySelectorAll(".carousel-dot"));
          const slides = Array.from(card.querySelectorAll(".carousel-slide"));

          const scrollBySlide = (dir) => {
            if (!slides.length) return;
            const step = slides[0].getBoundingClientRect().width;
            track.scrollBy({ left: dir * step, behavior: "smooth" });
          };

          card.querySelectorAll("[data-dir]").forEach((btn) => {
            btn.addEventListener("click", () => scrollBySlide(Number(btn.dataset.dir)));
          });

          dots.forEach((dot) => {
            dot.addEventListener("click", () => {
              const target = slides[Number(dot.dataset.slide)];
              if (target) track.scrollTo({ left: target.offsetLeft, behavior: "smooth" });
            });
          });

          let rafId = 0;
          track.addEventListener(
            "scroll",
            () => {
              cancelAnimationFrame(rafId);
              rafId = requestAnimationFrame(() => {
                if (!slides.length) return;
                const step = slides[0].getBoundingClientRect().width || 1;
                const activeIdx = Math.min(
                  slides.length - 1,
                  Math.max(0, Math.round(track.scrollLeft / step))
                );
                dots.forEach((d, i) => d.classList.toggle("is-active", i === activeIdx));
              });
            },
            { passive: true }
          );
        }

        gridEl.appendChild(card);
      });

      insertAfterEl.insertAdjacentElement("afterend", gridEl);
      insertAfterEl = gridEl;
      lightboxTargets.push(gridEl);
    }

    window.addEventListener("resize", () => {
      if (isStoryMode) return;
      const nextCols = getColumnCount();
      if (nextCols !== lastColCount) {
        lastColCount = nextCols;
        renderDetailGrid();
      }
    });

    const pagerEl = document.getElementById("series-pager");
    if (pagerEl) {
      const prevSeries = DATA.series[(seriesIndex - 1 + DATA.series.length) % DATA.series.length];
      const nextSeries = DATA.series[(seriesIndex + 1) % DATA.series.length];
      pagerEl.innerHTML = `
        <a class="pager-card" href="series.html?id=${prevSeries.id}">
          <span class="pager-label">← Previous Series</span>
          <span class="pager-title">${prevSeries.title}</span>
        </a>
        <a class="pager-card is-next" href="series.html?id=${nextSeries.id}">
          <span class="pager-label">Next Series →</span>
          <span class="pager-title">${nextSeries.title}</span>
        </a>
      `;
    }

    initLightbox(allImages, series.title, lightboxTargets);
  }

  function initLightbox(images, seriesTitle, triggerContainers) {
    const containers = (Array.isArray(triggerContainers) ? triggerContainers : [triggerContainers]).filter(Boolean);
    if (!containers.length || !images.length) return;

    const lb = document.createElement("div");
    lb.className = "lightbox";
    lb.setAttribute("role", "dialog");
    lb.setAttribute("aria-modal", "true");
    lb.innerHTML = `
      <button class="lightbox-btn lightbox-close" aria-label="Close">${CLOSE_SVG}</button>
      ${images.length > 1 ? `<button class="lightbox-btn lightbox-prev" aria-label="Previous">${PREV_SVG}</button>` : ""}
      ${images.length > 1 ? `<button class="lightbox-btn lightbox-next" aria-label="Next">${NEXT_SVG}</button>` : ""}
      <div class="lightbox-stage">
        <img class="lightbox-img" alt="" />
      </div>
      <div class="lightbox-bar">
        <span class="lightbox-title">${seriesTitle}</span>
        <span>·</span>
        <span class="lightbox-counter">1 / ${images.length}</span>
      </div>
    `;
    document.body.appendChild(lb);

    const imgEl = lb.querySelector(".lightbox-img");
    const titleEl = lb.querySelector(".lightbox-title");
    const counterEl = lb.querySelector(".lightbox-counter");
    const closeBtn = lb.querySelector(".lightbox-close");
    const prevBtn = lb.querySelector(".lightbox-prev");
    const nextBtn = lb.querySelector(".lightbox-next");
    const stageEl = lb.querySelector(".lightbox-stage");

    let currentIndex = 0;

    function showImage(index) {
      currentIndex = (index + images.length) % images.length;
      imgEl.classList.remove("is-ready");
      counterEl.textContent = `${currentIndex + 1} / ${images.length}`;
      const entry = images[currentIndex];
      const src = typeof entry === "string" ? entry : entry.src;
      const cap = typeof entry === "string" ? "" : entry.caption;
      titleEl.textContent = cap ? `${seriesTitle} — ${cap}` : seriesTitle;
      imgEl.onload = () => {
        requestAnimationFrame(() => imgEl.classList.add("is-ready"));
      };
      imgEl.src = src;
      imgEl.alt = cap || `${seriesTitle} — ${currentIndex + 1}`;
      if (imgEl.complete) {
        requestAnimationFrame(() => imgEl.classList.add("is-ready"));
      }
    }

    function open(index) {
      lb.classList.add("is-open");
      document.body.style.overflow = "hidden";
      showImage(index);
    }

    function close() {
      lb.classList.remove("is-open");
      document.body.style.overflow = "";
    }

    containers.forEach((el) => {
      el.addEventListener("click", (e) => {
        const card = e.target.closest(".gallery-item");
        if (!card) return;
        open(Number(card.dataset.index || 0));
      });

      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          const card = e.target.closest(".gallery-item");
          if (!card) return;
          e.preventDefault();
          open(Number(card.dataset.index || 0));
        }
      });
    });

    closeBtn.addEventListener("click", close);
    if (prevBtn) prevBtn.addEventListener("click", () => showImage(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener("click", () => showImage(currentIndex + 1));

    stageEl.addEventListener("click", (e) => {
      if (e.target === stageEl) close();
    });

    document.addEventListener("keydown", (e) => {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft" && images.length > 1) showImage(currentIndex - 1);
      if (e.key === "ArrowRight" && images.length > 1) showImage(currentIndex + 1);
    });

    let touchStartX = 0;
    stageEl.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.changedTouches[0].screenX;
      },
      { passive: true }
    );
    stageEl.addEventListener(
      "touchend",
      (e) => {
        const dx = e.changedTouches[0].screenX - touchStartX;
        if (Math.abs(dx) > 48 && images.length > 1) {
          showImage(dx > 0 ? currentIndex - 1 : currentIndex + 1);
        }
      },
      { passive: true }
    );
  }

  /* ========================================================================
     5. About Page
     ======================================================================== */
  function initAboutPage() {
    document.title = `About — ${DATA.siteTitle}`;
    renderHeader("about", null, null);
    renderFooter();

    const container = document.getElementById("about-container");
    if (!container) return;

    const a = DATA.about;
    container.innerHTML = `
      <div class="about-layout">
        <aside class="about-sidebar">
          <div class="about-portrait">
            <img src="${a.image}" alt="${a.name}" />
          </div>
          <div class="about-contact-card">
            ${a.contact
              .map(
                (c) => `
              <div class="about-contact-row">
                <span class="about-contact-label">${c.label}</span>
                <span>
                  <a class="about-contact-link" href="${c.href}" ${c.href.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${c.text}</a>${c.label === "Email" ? `<button class="copy-email-btn" type="button" data-copy="${escapeHtml(c.text)}">Copy</button>` : ""}
                </span>
              </div>`
              )
              .join("")}
          </div>
        </aside>

        <div class="about-content">
          <h1>${a.name}</h1>
          <p class="about-tagline">${a.tagline}</p>

          <div class="about-bio">
            ${a.bio.map((p) => `<p>${p}</p>`).join("")}
          </div>

          <section class="about-block">
            <h2>Education</h2>
            <div class="about-timeline">
              ${a.education
                .map(
                  (ed) => `
                <div class="timeline-row">
                  <div class="timeline-year">${ed.period}</div>
                  <div>
                    <div class="timeline-title">${ed.degree}</div>
                    <div class="timeline-sub">${ed.school}</div>
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </section>

          <section class="about-block">
            <h2>Artistic Contributions</h2>
            <div class="about-timeline">
              ${a.contributions
                .map(
                  (item) => `
                <div class="timeline-row">
                  <div class="timeline-year">${item.year}</div>
                  <div>
                    <div class="timeline-title">${item.title}</div>
                    <div class="timeline-sub">${item.detail}</div>
                  </div>
                </div>`
                )
                .join("")}
            </div>
          </section>

          <section class="about-block">
            <h2>Publication</h2>
            <div class="about-timeline">
              ${a.publications
                .map(
                  (pub) => `
                <div class="timeline-row">
                  <div class="timeline-year">${pub.year}</div>
                  <p class="pub-citation">${pub.citation}</p>
                </div>`
                )
                .join("")}
            </div>
          </section>
        </div>
      </div>
    `;

    container.querySelectorAll(".copy-email-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const val = btn.dataset.copy || "";
        const markCopied = () => {
          btn.textContent = "Copied ✓";
          btn.classList.add("is-copied");
          window.setTimeout(() => {
            btn.textContent = "Copy";
            btn.classList.remove("is-copied");
          }, 1800);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val).then(markCopied).catch(() => {
            const ta = document.createElement("textarea");
            ta.value = val;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand("copy"); } catch (_) {}
            ta.remove();
            markCopied();
          });
        } else {
          const ta = document.createElement("textarea");
          ta.value = val;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (_) {}
          ta.remove();
          markCopied();
        }
      });
    });
  }

  /* ========================================================================
     6. Global Enhancements: Progress Bar, Transitions, Art Cursor, Parallax
     ======================================================================== */
  function initReadingProgress() {
    if (document.getElementById("scroll-progress")) return;
    const bar = document.createElement("div");
    bar.className = "scroll-progress";
    bar.id = "scroll-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);

    let rafId = 0;
    const update = () => {
      rafId = 0;
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    update();
  }

  function initPageTransitions() {
    window.addEventListener("pageshow", () => {
      document.body.classList.remove("page-leaving");
    });

    document.addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const link = e.target.closest("a[href]");
      if (!link) return;
      if (link.hasAttribute("download") || (link.target && link.target !== "_self")) return;
      if (document.body.dataset.page === "home" && link.hasAttribute("data-filter-cat")) return;

      const rawHref = link.getAttribute("href");
      if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) {
        return;
      }

      let dest;
      try {
        dest = new URL(link.href, window.location.href);
      } catch (_) {
        return;
      }
      if (dest.origin !== window.location.origin) return;
      if (dest.pathname === window.location.pathname && dest.search === window.location.search && dest.hash) {
        return;
      }

      e.preventDefault();
      navigateWithTransition(dest.href);
    });
  }

  function initCustomCursor() {
    if (
      !window.matchMedia ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches ||
      prefersReducedMotion()
    ) {
      return;
    }

    const ring = document.createElement("div");
    ring.className = "art-cursor";
    ring.setAttribute("aria-hidden", "true");
    ring.innerHTML = `<span class="art-cursor-label">View</span>`;

    const dot = document.createElement("div");
    dot.className = "art-cursor-dot";
    dot.setAttribute("aria-hidden", "true");

    document.body.appendChild(ring);
    document.body.appendChild(dot);

    let targetX = -100;
    let targetY = -100;
    let ringX = -100;
    let ringY = -100;
    let isVisible = false;
    let rafId = 0;

    const tick = () => {
      ringX += (targetX - ringX) * 0.18;
      ringY += (targetY - ringY) * 0.18;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
      if (isVisible && (Math.abs(targetX - ringX) > 0.25 || Math.abs(targetY - ringY) > 0.25)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    document.addEventListener(
      "mousemove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!isVisible) {
          isVisible = true;
          ringX = targetX;
          ringY = targetY;
          ring.classList.add("is-visible");
          dot.classList.add("is-visible");
        }
        dot.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) translate(-50%, -50%)`;
        if (!rafId) rafId = requestAnimationFrame(tick);
      },
      { passive: true }
    );

    document.documentElement.addEventListener("mouseleave", () => {
      isVisible = false;
      ring.classList.remove("is-visible", "is-hover", "is-view");
      dot.classList.remove("is-visible", "is-view");
    });

    const VIEW_SELECTOR = ".gallery-item, .story-media, .carousel-slide, .editorial-single";
    const INTERACTIVE_SELECTOR = "a, button";

    document.addEventListener("mouseover", (e) => {
      if (e.target.closest(VIEW_SELECTOR)) {
        ring.classList.add("is-view");
        ring.classList.remove("is-hover");
        dot.classList.add("is-view");
      } else if (e.target.closest(INTERACTIVE_SELECTOR)) {
        ring.classList.add("is-hover");
        ring.classList.remove("is-view");
        dot.classList.remove("is-view");
      } else {
        ring.classList.remove("is-hover", "is-view");
        dot.classList.remove("is-view");
      }
    });
  }

  function initHomeParallax(galleryEl) {
    let rafId = 0;

    const apply = () => {
      rafId = 0;
      const cols = Array.from(galleryEl.querySelectorAll(".masonry-col"));
      if (!cols.length) return;

      if (window.innerWidth <= 960 || cols.length !== 3 || prefersReducedMotion()) {
        cols.forEach((col) => {
          col.style.transform = "";
        });
        return;
      }

      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      const rawOffset = (0.5 - progress) * 36;
      const offset = Math.max(-18, Math.min(18, rawOffset));

      cols[0].style.transform = "";
      cols[1].style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      cols[2].style.transform = "";
    };

    const schedule = () => {
      if (!rafId) rafId = requestAnimationFrame(apply);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return apply;
  }

  function launchIntroStage(forceReplay) {
    if (document.getElementById("intro-stage")) return;
    if (!forceReplay && !document.documentElement.classList.contains("has-intro")) return;

    const INTRO_CARDS = [
      { src: "images/comics/ode-to-the-goddess-of-the-mountain/cover.png", alt: "Ode to the Goddess of the Mountain", depth: 1.2 },
      { src: "images/illustration/dream-of-the-red-chamber/cover.png", alt: "Dream of the Red Chamber", depth: 0.85 },
      { src: "images/illustration/taoism-and-environment/cover.jpg", alt: "Taoism and Environment", depth: 0.9 },
      { src: "images/illustration/edinburgh-city/cover.jpg", alt: "Edinburgh City", depth: 1.3 },
      { src: "images/illustration/festival/cover.jpg", alt: "Festival", depth: 1.1 },
      { src: "images/illustration/highlands-impression/cover.jpg", alt: "Highlands Impression", depth: 0.95 }
    ];

    document.documentElement.classList.add("has-intro");
    document.body.classList.add("intro-open");

    const stage = document.createElement("div");
    stage.className = "intro-stage";
    stage.id = "intro-stage";
    stage.setAttribute("role", "dialog");
    stage.setAttribute("aria-modal", "true");
    stage.setAttribute("aria-label", `${DATA.siteTitle} Portfolio Opening`);

    stage.innerHTML = `
      <div class="intro-corner intro-corner-tl">Koko Zhang — Portfolio</div>
      <button class="intro-skip" id="intro-skip-btn" type="button">${rollLabel("Skip")}</button>
      <div class="intro-corner intro-corner-bl">Shenzhen · Edinburgh</div>
      <div class="intro-corner intro-corner-br"><span class="intro-corner-pct">00%</span></div>
      <div class="intro-art-layer" aria-hidden="true">
        ${INTRO_CARDS.map(
          (card, i) => `
          <div class="intro-card intro-card-${i + 1}" data-depth="${card.depth}">
            <div class="intro-card-inner">
              <img src="${card.src}" alt="${escapeHtml(card.alt)}" loading="eager" decoding="async" />
            </div>
          </div>`
        ).join("")}
      </div>
      <div class="intro-center">
        <div class="intro-eyebrow">Illustration · Painting · Photography</div>
        <div class="intro-title-mask">
          <h1 class="intro-title">${DATA.siteTitle}</h1>
        </div>
        <p class="intro-sub">Selected Works &amp; Visual Stories</p>
        <div class="intro-action-slot">
          <div class="intro-loader" aria-hidden="true">
            <span class="intro-loader-num">00</span>
            <div class="intro-loader-track">
              <div class="intro-loader-fill"></div>
            </div>
          </div>
          <button class="intro-enter-btn" id="intro-enter-btn" type="button">
            ${rollLabel("Enter Gallery")}
            <span class="intro-enter-arrow" aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    `;

    document.body.prepend(stage);

    const numEl = stage.querySelector(".intro-loader-num");
    const cornerPctEl = stage.querySelector(".intro-corner-pct");
    const fillEl = stage.querySelector(".intro-loader-fill");
    const enterBtn = stage.querySelector("#intro-enter-btn");
    const skipBtn = stage.querySelector("#intro-skip-btn");
    const cardEls = Array.from(stage.querySelectorAll(".intro-card"));

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        stage.classList.add("is-active");
      });
    });

    // 2.0s smooth counter 00 -> 100, then reveal "Enter Gallery ↗"
    const DURATION = 2000;
    const startTime = performance.now();

    function stepCounter(now) {
      if (prefersReducedMotion()) {
        if (numEl) numEl.textContent = "100";
        if (cornerPctEl) cornerPctEl.textContent = "100%";
        if (fillEl) fillEl.style.transform = "scaleX(1)";
        stage.classList.add("is-ready");
        return;
      }
      const raw = Math.min(1, (now - startTime) / DURATION);
      const eased = 1 - Math.pow(1 - raw, 3);
      const pct = Math.round(eased * 100);
      const padded = String(pct).padStart(2, "0");
      if (numEl) numEl.textContent = padded;
      if (cornerPctEl) cornerPctEl.textContent = `${padded}%`;
      if (fillEl) fillEl.style.transform = `scaleX(${eased.toFixed(4)})`;
      if (raw < 1) {
        requestAnimationFrame(stepCounter);
      } else {
        stage.classList.add("is-ready");
      }
    }
    requestAnimationFrame(stepCounter);

    // Desktop subtle 3D parallax responding to pointer movement
    if (
      window.matchMedia &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !prefersReducedMotion()
    ) {
      stage.addEventListener(
        "mousemove",
        (e) => {
          const nx = e.clientX / window.innerWidth - 0.5;
          const ny = e.clientY / window.innerHeight - 0.5;
          cardEls.forEach((el) => {
            const depth = Number(el.dataset.depth || 1);
            const px = (-nx * 26 * depth).toFixed(1);
            const py = (-ny * 20 * depth).toFixed(1);
            el.style.setProperty("--px", `${px}px`);
            el.style.setProperty("--py", `${py}px`);
          });
        },
        { passive: true }
      );
    }

    let dismissed = false;
    function dismissIntro() {
      if (dismissed) return;
      dismissed = true;
      document.removeEventListener("keydown", onKeyDown);

      try {
        window.sessionStorage.setItem("koko_intro_seen", "1");
      } catch (_) {}

      const url = new URL(window.location.href);
      if (url.searchParams.has("intro")) {
        url.searchParams.delete("intro");
        window.history.replaceState({}, "", url.toString());
      }

      document.documentElement.classList.remove("has-intro");
      document.body.classList.remove("intro-open");
      window.scrollTo({ top: 0, behavior: "auto" });
      stage.classList.add("is-exiting");

      window.setTimeout(() => {
        stage.remove();
      }, 720);
    }

    function onKeyDown(e) {
      if (e.key === "Escape") {
        dismissIntro();
      } else if ((e.key === "Enter" || e.key === " ") && stage.classList.contains("is-ready")) {
        e.preventDefault();
        dismissIntro();
      }
    }

    enterBtn.addEventListener("click", dismissIntro);
    skipBtn.addEventListener("click", dismissIntro);
    document.addEventListener("keydown", onKeyDown);
  }

  /* ========================================================================
     Bootstrapping
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initReadingProgress();
    initPageTransitions();
    initCustomCursor();

    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    else if (page === "series") initSeriesPage();
    else if (page === "about") initAboutPage();
  });
})();
