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
          return `<a class="nav-link ${isActive ? "is-active" : ""}" data-filter-cat="all" href="index.html">${cat.label}</a>`;
        }
        if (cat.directSeriesId) {
          const isActive = activeSeriesId === cat.directSeriesId || activeCategory === cat.id;
          return `<a class="nav-link ${isActive ? "is-active" : ""}" href="series.html?id=${cat.directSeriesId}">${cat.label}</a>`;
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
              <span>${cat.label}</span>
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
                    `<a class="mobile-sublink" href="series.html?id=${s.id}">${s.title} (${s.images.length})</a>`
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
            <a class="nav-link header-about-desktop ${activePage === "about" ? "is-active" : ""}" href="about.html">About</a>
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

  function renderFooter() {
    const footerHost = document.getElementById("site-footer-host");
    if (!footerHost) return;
    const year = new Date().getFullYear();
    footerHost.innerHTML = `
      <footer class="site-footer">
        <span>© ${year} ${DATA.siteTitle}. All rights reserved.</span>
        <a class="back-to-top" href="#top">Back to top ↑</a>
      </footer>
    `;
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

    function renderGrid(catId) {
      currentCat = catId;
      const list = getSeriesByCategory(catId);
      const metaEl = document.getElementById("gallery-meta");
      if (metaEl) {
        metaEl.textContent = `${list.length} Series`;
      }
      renderHorizontalMasonry(galleryEl, buildHomeCards(list));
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

    renderFooter();
    renderGrid(currentCat);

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
    function renderDetailGrid() {
      if (!galleryEl) return;
      if (!series.images || !series.images.length) {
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

    renderDetailGrid();

    const lightboxTargets = [];
    if (series.images && series.images.length) lightboxTargets.push(galleryEl);

    let insertAfterEl = galleryEl;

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
            ${cap ? `<div class="artwork-caption">${cap}</div>` : ""}
          </div>`;
        })
        .join("");
      insertAfterEl.insertAdjacentElement("afterend", stripEl);
      insertAfterEl = stripEl;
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
                <a class="about-contact-link" href="${c.href}" ${c.href.startsWith("http") ? 'target="_blank" rel="noopener noreferrer"' : ""}>${c.text}</a>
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
  }

  /* ========================================================================
     Bootstrapping
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.dataset.page;
    if (page === "home") initHomePage();
    else if (page === "series") initSeriesPage();
    else if (page === "about") initAboutPage();
  });
})();
