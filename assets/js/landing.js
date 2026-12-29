/* ==========================================================================
   Berkisah Photobooth — Cortex-Matched Interactive Editorial Runtime
   Real Display Integration (Supabase + Cloudflare R2) + Motion & Lightbox
   ========================================================================== */

(function () {
  'use strict';

  const WA_NUMBER = '62895622679939';
  const SUPABASE_REST_URL = 'https://wdvedlmnapxxfvpyfwqa.supabase.co/rest/v1';
  const SUPABASE_ANON_KEY = 'sb_publishable_d9czc-ba1h674q5v4BKhAw_ke7rDMe0';

  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function buildWaLink(msg) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function cleanMediaUrl(u) {
    if (!u || typeof u !== 'string') return '';
    let res = u.trim().replace('i.ibb.co.com.com', 'i.ibb.co.com');
    if (res.includes('i.ibb.co') && !res.includes('i.ibb.co.com')) {
      res = res.replace('i.ibb.co', 'i.ibb.co.com');
    }
    res = res.replace(
      /^https?:\/\/pub-(?:ba80797a08604808ac805729f15d0522|4847a1358be24808ac805729f15d0522)\.r2\.dev(?=\/|$)/i,
      'https://media.berkisah.my.id'
    );
    return res;
  }

  function dedupeOriginals(urls) {
    const clean = (Array.isArray(urls) ? urls : []).map(cleanMediaUrl).filter(Boolean);
    const unique = [...new Set(clean)];
    if (unique.some((u) => /\/original_\d+\./i.test(u))) {
      return unique.filter((u) => /\/original_\d+\./i.test(u));
    }
    return unique;
  }

  function optImg(url, width, quality) {
    if (!url) return '';
    if (url.includes('wsrv.nl')) return url;
    const w = width || 520;
    const q = quality || 78;
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${w}&output=webp&q=${q}&il=1`;
  }

  function optGif(url, width) {
    if (!url) return '';
    if (url.includes('wsrv.nl')) return url;
    const w = width || 480;
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${w}&n=-1&output=webp&q=72`;
  }

  function fmtShortDate(ts) {
    if (!ts) return '';
    try {
      return new Date(Number(ts)).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
      });
    } catch (_) {
      return '';
    }
  }

  function classifyEvent(eventName) {
    const name = String(eventName || '').toLowerCase();
    if (/wedding|engagement|lamaran|nikah|resepsi/.test(name)) return 'wedding';
    if (/bank|bjb|\bpt\b|employee|gathering|puskesmas|imunisasi|vintech|jambore|hippocratic|dokter|unimus|akpelni|\bpip\b|seminar|expo/.test(name)) {
      return 'corporate';
    }
    return 'party';
  }

  window.__berkisahImgFallback = function (imgEl) {
    const raw = imgEl && imgEl.dataset ? imgEl.dataset.raw : '';
    if (raw && imgEl.dataset.triedRaw !== '1') {
      imgEl.dataset.triedRaw = '1';
      imgEl.src = raw;
    }
  };

  // ------------------------------------------------------------------------
  // Real Display Seed Sessions (0ms render + live Supabase refresh)
  // ------------------------------------------------------------------------
  const INITIAL_SESSIONS = [
    {
      sessionId: '20261228_150853_7808_113',
      eventName: 'The Wedding of Priza & Deni',
      timestamp: 1798445404337,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-28/20261228_150853_7808_113/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-28/20261228_150853_7808_113/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-28/20261228_150853_7808_113/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-28/20261228_150853_7808_113/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-28/20261228_150853_7808_113/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-28/20261228_150853_7808_113/original_3.jpg'
      ]
    },
    {
      sessionId: '20261227_141058_3921_29',
      eventName: 'The Wedding of Nadia & Hanif',
      timestamp: 1798355496564,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-27/20261227_141058_3921_29/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-27/20261227_141058_3921_29/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-27/20261227_141058_3921_29/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-27/20261227_141058_3921_29/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-27/20261227_141058_3921_29/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-27/20261227_141058_3921_29/original_3.jpg'
      ]
    },
    {
      sessionId: '20261213_083150_8618',
      eventName: 'Bank BJB Semarang 10K',
      timestamp: 1797125569266,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-13/20261213_083150_8618/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-13/20261213_083150_8618/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-13/20261213_083150_8618/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-13/20261213_083150_8618/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-13/20261213_083150_8618/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-13/20261213_083150_8618/original_3.jpg'
      ]
    },
    {
      sessionId: '20261226_145721_5819_65',
      eventName: 'The Wedding of Danu & Marcella',
      timestamp: 1798271875976,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-26/20261226_145721_5819_65/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-26/20261226_145721_5819_65/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-26/20261226_145721_5819_65/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-26/20261226_145721_5819_65/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-26/20261226_145721_5819_65/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-26/20261226_145721_5819_65/original_3.jpg'
      ]
    },
    {
      sessionId: '20261224_191034_7096_64',
      eventName: 'Jambore Nasional IV',
      timestamp: 1798114304100,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-24/20261224_191034_7096_64/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-24/20261224_191034_7096_64/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-24/20261224_191034_7096_64/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-24/20261224_191034_7096_64/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-24/20261224_191034_7096_64/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-24/20261224_191034_7096_64/original_3.jpg'
      ]
    },
    {
      sessionId: '20261226_120729_7320_61',
      eventName: 'The Wedding of Angga & Sarah',
      timestamp: 1798261758757,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-26/20261226_120729_7320_61/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-26/20261226_120729_7320_61/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-26/20261226_120729_7320_61/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-26/20261226_120729_7320_61/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-26/20261226_120729_7320_61/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-26/20261226_120729_7320_61/original_3.jpg'
      ]
    },
    {
      sessionId: '20261216_195334_7848',
      eventName: 'Natal PIP Semarang',
      timestamp: 1797425664463,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-16/20261216_195334_7848/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-16/20261216_195334_7848/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-16/20261216_195334_7848/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-16/20261216_195334_7848/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-16/20261216_195334_7848/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-16/20261216_195334_7848/original_3.jpg'
      ]
    },
    {
      sessionId: '20261225_122011_9038_33',
      eventName: 'Sunday School Christmas',
      timestamp: 1798176067018,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-25/20261225_122011_9038_33/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-25/20261225_122011_9038_33/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-25/20261225_122011_9038_33/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-25/20261225_122011_9038_33/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-25/20261225_122011_9038_33/original_2.jpg'
      ]
    },
    {
      sessionId: '20261220_143406_6621',
      eventName: 'The Wedding of Arif & Selvi',
      timestamp: 1797752085221,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/original_3.jpg',
        'https://media.berkisah.my.id/events/2026-12-20/20261220_143406_6621/original_4.jpg'
      ]
    },
    {
      sessionId: '20261219_210748_5859',
      eventName: 'PT INNAN',
      timestamp: 1797689338537,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-19/20261219_210748_5859/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-19/20261219_210748_5859/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-19/20261219_210748_5859/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-19/20261219_210748_5859/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-19/20261219_210748_5859/original_2.jpg'
      ]
    },
    {
      sessionId: '20261220_194947_4378',
      eventName: 'GKDI Semarang',
      timestamp: 1797771020383,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-20/20261220_194947_4378/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-20/20261220_194947_4378/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-20/20261220_194947_4378/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-20/20261220_194947_4378/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-20/20261220_194947_4378/original_2.jpg'
      ]
    },
    {
      sessionId: '20261219_121635_7026',
      eventName: 'The Wedding of Chika & Aldo',
      timestamp: 1797657451852,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-19/20261219_121635_7026/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-19/20261219_121635_7026/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-19/20261219_121635_7026/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-19/20261219_121635_7026/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-19/20261219_121635_7026/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-19/20261219_121635_7026/original_3.jpg'
      ]
    }
  ];

  function shuffleArray(list) {
    const arr = Array.isArray(list) ? [...list] : [];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  let allSessions = shuffleArray(INITIAL_SESSIONS);
  let sessionsById = new Map(allSessions.map((s) => [s.sessionId, s]));
  const _initDiverseFull = getDiverseSessions(
    allSessions.filter((s) => s.compositeUrl && s.liveCompositeUrl && s.gifUrl && s.originalsUrls && s.originalsUrls.length > 0),
    6
  );
  let activeStudioSessionId = (_initDiverseFull[2] || _initDiverseFull[0] || allSessions[0]).sessionId;
  let activePoseIndex = 0;

  let galleryViewMode = 'composite';
  let galleryCategory = 'all';
  let galleryVisibleLimit = 12;
  let galleryVideoObserver = null;

  let lightboxSessionId = '';
  let lightboxTab = 'all';

  function mapDisplayRow(row) {
    const matchData = row.match_data && typeof row.match_data === 'object' ? row.match_data : {};
    const liveUrl = typeof matchData.liveCompositeUrl === 'string' && /^https?:\/\//i.test(matchData.liveCompositeUrl.trim())
      ? cleanMediaUrl(matchData.liveCompositeUrl.trim())
      : typeof row.liveCompositeUrl === 'string' && /^https?:\/\//i.test(row.liveCompositeUrl.trim())
        ? cleanMediaUrl(row.liveCompositeUrl.trim())
        : '';
    const originals = dedupeOriginals(Array.isArray(row.originals_urls) ? row.originals_urls : row.originalsUrls);
    return {
      sessionId: String(row.session_id || row.sessionId || '').trim(),
      eventName: String(row.event_name || row.eventName || 'Berkisah Showcase').trim(),
      timestamp: Number(row.timestamp_ms || row.timestamp) || Date.now(),
      compositeUrl: cleanMediaUrl(row.composite_url || row.compositeUrl || ''),
      gifUrl: cleanMediaUrl(row.gif_url || row.gifUrl || ''),
      liveCompositeUrl: liveUrl,
      originalsUrls: originals
    };
  }

  function getDiverseSessions(list, maxItems) {
    const seen = new Set();
    const out = [];
    for (const s of list) {
      if (seen.has(s.eventName)) continue;
      seen.add(s.eventName);
      out.push(s);
      if (out.length >= maxItems) return out;
    }
    for (const s of list) {
      if (!out.includes(s)) out.push(s);
      if (out.length >= maxItems) break;
    }
    return out;
  }

  async function fetchLiveDisplaySessions() {
    try {
      const res = await fetch(
        `${SUPABASE_REST_URL}/display_sessions?select=session_id,event_name,timestamp_ms,composite_url,originals_urls,gif_url,match_data&order=timestamp_ms.desc&limit=100`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            Prefer: 'count=exact'
          }
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const contentRange = res.headers.get('content-range') || '';
      const totalMatch = contentRange.match(/\/(\d+)$/);
      const rows = await res.json();
      const mapped = (Array.isArray(rows) ? rows : []).map(mapDisplayRow).filter((s) => s.sessionId && s.compositeUrl);
      if (mapped.length > 0) {
        applyNewSessions(mapped, totalMatch ? Number(totalMatch[1]) : mapped.length);
        return;
      }
    } catch (_) {
      try {
        const r2Res = await fetch(`https://media.berkisah.my.id/display-sessions/index.json?t=${Math.floor(Date.now() / 60000)}`);
        if (!r2Res.ok) return;
        const arr = await r2Res.json();
        const mapped = (Array.isArray(arr) ? arr : [])
          .map(mapDisplayRow)
          .filter((s) => s.sessionId && s.compositeUrl)
          .sort((a, b) => b.timestamp - a.timestamp);
        if (mapped.length > 0) {
          applyNewSessions(mapped, mapped.length);
        }
      } catch (__) {}
    }
  }

  function getFullFeaturedSessions() {
    return allSessions.filter(
      (s) => s.compositeUrl && s.liveCompositeUrl && s.gifUrl && s.originalsUrls && s.originalsUrls.length > 0
    );
  }

  function applyNewSessions(sessions, totalCount) {
    const prevFirstId = allSessions[0] ? allSessions[0].sessionId : '';
    allSessions = shuffleArray(sessions);
    sessionsById = new Map(allSessions.map((s) => [s.sessionId, s]));

    const totalEl = document.getElementById('total-display-count');
    if (totalEl) totalEl.textContent = String(totalCount);

    cachedOverviewUrls = populateMediaSlots();
    renderStudioEventStrip();
    const fullDiverse = getDiverseSessions(getFullFeaturedSessions(), 6);
    if (!sessionsById.has(activeStudioSessionId) || prevFirstId !== allSessions[0].sessionId) {
      const studioPick = fullDiverse[2] || fullDiverse[0];
      if (studioPick) {
        selectStudioSession(studioPick.sessionId);
      }
    }
    renderGalleryGrid();
    renderCtaFan();
  }

  // ------------------------------------------------------------------------
  // 1. Preloader Overlay (Fast Counter + Photo Cycle)
  // ------------------------------------------------------------------------
  function initPreloader() {
    const overlay = document.getElementById('preloader');
    const imgEl = document.getElementById('preloader-img');
    const counterEl = document.getElementById('preloader-counter');
    if (!overlay) return;

    if (prefersReducedMotion) {
      overlay.remove();
      return;
    }

    const thumbs = getDiverseSessions(allSessions, 4).map((s) => optImg(s.compositeUrl, 360, 72));
    if (imgEl && thumbs[0]) imgEl.src = thumbs[0];

    const start = performance.now();
    const duration = 700;
    let lastThumbIdx = 0;

    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const val = Math.round(t * 100);
      if (counterEl) counterEl.textContent = String(val);

      if (imgEl && thumbs.length > 1) {
        const idx = Math.min(thumbs.length - 1, Math.floor(t * thumbs.length));
        if (idx !== lastThumbIdx) {
          lastThumbIdx = idx;
          imgEl.src = thumbs[idx];
        }
      }

      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        overlay.classList.add('is-done');
        window.setTimeout(() => overlay.remove(), 480);
      }
    }

    requestAnimationFrame(step);
  }

  // ------------------------------------------------------------------------
  // 2. Hero Bounded Floating Photo Gallery Canvas (Opaque, Larger, Left & Right)
  // ------------------------------------------------------------------------
  function initHeroCanvas() {
    const canvas = document.getElementById('hero-canvas');
    if (!canvas || !canvas.getContext) return;

    const ctx = canvas.getContext('2d');
    const diverse = getDiverseSessions(allSessions, 8);

    // 3 curated non-overlapping positions on the left flank + 3 on the right flank (desktop & mobile)
    const tileConfigs = [
      { side: 'left', slot: 'top', kind: 'composite', xRatio: 0.08, yRatio: 0.21, size: 174, rot: -0.045, ampX: 4, ampY: 6, speed: 0.0011, phase: 0.0 },
      { side: 'left', slot: 'mid', kind: 'original', xRatio: 0.18, yRatio: 0.51, size: 180, rot: 0.032, ampX: 4, ampY: 6, speed: 0.00095, phase: 1.7 },
      { side: 'left', slot: 'bot', kind: 'composite', xRatio: 0.08, yRatio: 0.81, size: 174, rot: 0.04, ampX: 4, ampY: 6, speed: 0.00105, phase: 3.1 },
      { side: 'right', slot: 'top', kind: 'original', xRatio: 0.92, yRatio: 0.21, size: 180, rot: 0.045, ampX: 4, ampY: 6, speed: 0.0010, phase: 0.9 },
      { side: 'right', slot: 'mid', kind: 'composite', xRatio: 0.82, yRatio: 0.51, size: 174, rot: -0.032, ampX: 4, ampY: 6, speed: 0.00115, phase: 2.4 },
      { side: 'right', slot: 'bot', kind: 'original', xRatio: 0.92, yRatio: 0.81, size: 180, rot: -0.04, ampX: 4, ampY: 6, speed: 0.0009, phase: 4.2 }
    ];

    const tiles = tileConfigs.map((cfg, idx) => {
      const s = diverse[idx % diverse.length];
      const raw = cfg.kind === 'original' && s.originalsUrls && s.originalsUrls[0]
        ? s.originalsUrls[0]
        : s.compositeUrl;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = optImg(raw, 480, 82);
      return { ...cfg, img };
    });

    function resize() {
      const w = canvas.clientWidth || window.innerWidth;
      const dpr = w < 768 ? Math.min(window.devicePixelRatio || 1, 1.5) : Math.min(window.devicePixelRatio || 1, 2);
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    let rafId = 0;
    let isHeroVisible = true;
    const startTime = performance.now();

    function frame(now) {
      const tNow = (now || performance.now()) - startTime;
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      const isMobile = w < 768;
      const isTablet = w >= 768 && w < 1024;
      const scale = isMobile ? 0.80 : isTablet ? 0.82 : Math.min(1.08, Math.max(0.88, w / 1400));
      const isLight = document.documentElement.classList.contains('light');
      ctx.clearRect(0, 0, w, h);

      tiles.forEach((tile) => {
        if (!tile.img.complete || !tile.img.naturalWidth || !tile.img.naturalHeight) return;

        // Exact natural aspect ratio with large, consistent desktop/mobile card size
        const ratio = tile.img.naturalWidth / tile.img.naturalHeight;
        const targetArea = Math.pow(tile.size * scale, 2) * 1.26;
        const tw = Math.sqrt(targetArea * ratio);
        const th = Math.sqrt(targetArea / ratio);

        let anchorX;
        let anchorY;
        const baseRot = tile.rot;

        if (isMobile) {
          const isMid = tile.slot === 'mid';
          anchorX = tile.side === 'left'
            ? (isMid ? w * 0.035 : w * 0.13)
            : (isMid ? w * 0.965 : w * 0.87);
          const mobYRatio = tile.slot === 'top' ? 0.175 : tile.slot === 'mid' ? 0.495 : 0.78;
          anchorY = Math.max(th / 2 + 76, Math.min(h - th / 2 - 44, mobYRatio * h));
        } else {
          anchorX = tile.xRatio * w;
          const minPad = tw / 2 + 18;
          const centerHalf = isTablet ? 245 : 370;
          if (tile.side === 'left') {
            const maxLeftCenter = Math.max(minPad, w * 0.5 - centerHalf - tw / 2);
            anchorX = Math.max(minPad, Math.min(maxLeftCenter, anchorX));
          } else {
            const minRightCenter = Math.min(w - minPad, w * 0.5 + centerHalf + tw / 2);
            anchorX = Math.min(w - minPad, Math.max(minRightCenter, anchorX));
          }
          anchorY = Math.max(th / 2 + 90, Math.min(h - th / 2 - 34, tile.yRatio * h));
        }

        const ampMult = isMobile ? 0.5 : 1;
        const bobX = prefersReducedMotion ? 0 : Math.sin(tNow * tile.speed + tile.phase) * tile.ampX * ampMult;
        const bobY = prefersReducedMotion ? 0 : Math.cos(tNow * tile.speed * 0.85 + tile.phase) * tile.ampY * ampMult;
        const bobRot = prefersReducedMotion ? baseRot : baseRot + Math.sin(tNow * tile.speed * 0.7 + tile.phase) * 0.012;

        ctx.save();
        ctx.translate(anchorX + bobX, anchorY + bobY);
        ctx.rotate(bobRot);
        ctx.globalAlpha = 1;

        // Subtle shadow behind opaque photo card (lighter & tighter on mobile)
        if (isMobile) {
          ctx.shadowColor = isLight ? 'rgba(0, 0, 0, 0.08)' : 'rgba(0, 0, 0, 0.28)';
          ctx.shadowBlur = 10;
          ctx.shadowOffsetY = 4;
        } else {
          ctx.shadowColor = isLight ? 'rgba(0, 0, 0, 0.14)' : 'rgba(0, 0, 0, 0.55)';
          ctx.shadowBlur = 22;
          ctx.shadowOffsetY = 8;
        }

        ctx.beginPath();
        ctx.roundRect(-tw / 2, -th / 2, tw, th, 16);
        ctx.fillStyle = isLight ? '#f5f5f5' : '#171717';
        ctx.fill();

        // Reset shadow before clipping & drawing crisp opaque photo
        ctx.shadowColor = 'transparent';
        ctx.clip();
        ctx.drawImage(tile.img, -tw / 2, -th / 2, tw, th);

        // Crisp subtle 1px frame border
        ctx.lineWidth = 1;
        ctx.strokeStyle = isLight ? 'rgba(10, 10, 10, 0.12)' : 'rgba(255, 255, 255, 0.16)';
        ctx.stroke();
        ctx.restore();
      });

      if (!prefersReducedMotion && isHeroVisible) {
        rafId = requestAnimationFrame(frame);
      } else {
        rafId = 0;
      }
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    if (prefersReducedMotion) {
      tiles.forEach((t) => t.img.addEventListener('load', () => frame(performance.now()), { once: true }));
      frame(performance.now());
    } else {
      const heroEl = document.getElementById('hero');
      if (heroEl && 'IntersectionObserver' in window) {
        const io = new IntersectionObserver((entries) => {
          isHeroVisible = entries[0]?.isIntersecting ?? true;
          if (isHeroVisible && !rafId) {
            rafId = requestAnimationFrame(frame);
          } else if (!isHeroVisible && rafId) {
            cancelAnimationFrame(rafId);
            rafId = 0;
          }
        }, { threshold: 0.01 });
        io.observe(heroEl);
      }
      rafId = requestAnimationFrame(frame);
    }
    window.addEventListener('beforeunload', () => cancelAnimationFrame(rafId));
  }

  // ------------------------------------------------------------------------
  // 3. Center Floating Menu Drawer + Scroll Progress % + Theme Switcher
  // ------------------------------------------------------------------------
  function initMenuAndTheme() {
    const shell = document.getElementById('menu-shell');
    const toggleBtn = document.getElementById('menu-toggle-btn');
    const toggleText = document.getElementById('menu-toggle-text');
    const dropdown = document.getElementById('menu-dropdown');
    const progressEl = document.getElementById('menu-progress');

    function setMenuOpen(open) {
      if (!shell || !dropdown || !toggleBtn) return;
      shell.classList.toggle('is-open', open);
      dropdown.hidden = !open;
      toggleBtn.setAttribute('aria-expanded', String(open));
      toggleBtn.setAttribute('aria-label', open ? 'Tutup menu navigasi' : 'Buka menu navigasi');
      if (toggleText) toggleText.textContent = open ? 'Close' : 'Menu';
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        setMenuOpen(!shell.classList.contains('is-open'));
      });
    }

    document.addEventListener('click', (e) => {
      if (shell && shell.classList.contains('is-open') && !shell.contains(e.target)) {
        setMenuOpen(false);
      }
    });

    if (dropdown) {
      dropdown.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => setMenuOpen(false));
      });
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        closeLightbox();
      }
    });

    function updateProgress() {
      if (!progressEl) return;
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const pct = Math.max(0, Math.min(100, Math.round((window.scrollY / maxScroll) * 100)));
      progressEl.textContent = `${pct}%`;
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();

    // Theme Switcher
    const themeBtn = document.getElementById('theme-toggle-btn');
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    function syncThemeMeta() {
      const isLight = document.documentElement.classList.contains('light');
      if (themeMeta) themeMeta.content = isLight ? '#FFFFFF' : '#0A0A0A';
      if (themeBtn) themeBtn.setAttribute('aria-label', isLight ? 'Ganti tema gelap' : 'Ganti tema terang');
    }

    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const isLight = document.documentElement.classList.contains('light');
        document.documentElement.classList.toggle('light', !isLight);
        document.documentElement.classList.toggle('dark', isLight);
        try {
          localStorage.setItem('berkisah_theme', isLight ? 'dark' : 'light');
        } catch (_) {}
        syncThemeMeta();
      });
    }

    syncThemeMeta();
  }

  // ------------------------------------------------------------------------
  // 4. Populate Real Berkisah Media Slots (Showcase Video, Overview, Phone)
  // ------------------------------------------------------------------------
  function populateMediaSlots() {
    const diverse = getDiverseSessions(allSessions, 12);
    const fullDiverse = getDiverseSessions(getFullFeaturedSessions(), 10);
    const mainLive = fullDiverse[0] || diverse.find((s) => s.liveCompositeUrl) || diverse[0];
    const refSession = fullDiverse[1] || fullDiverse[0] || mainLive || diverse[0];

    // Showcase expanding trio (Original DSLR + Live Photo + Animasi GIF)
    const videoEl = document.getElementById('showcase-video');
    const frameEl = document.getElementById('showcase-frame');
    const origEl = document.getElementById('showcase-orig-img');
    const gifEl = document.getElementById('showcase-gif-img');

    if (videoEl && mainLive) {
      videoEl.poster = optImg(mainLive.compositeUrl, 640, 78);
      if (mainLive.liveCompositeUrl && videoEl.src !== mainLive.liveCompositeUrl) {
        videoEl.src = mainLive.liveCompositeUrl;
        videoEl.load();
      }
      videoEl.play().catch(() => {});
    }
    if (origEl && mainLive) {
      const origRaw = (mainLive.originalsUrls && mainLive.originalsUrls[0]) || mainLive.compositeUrl;
      origEl.dataset.raw = origRaw;
      origEl.src = optImg(origRaw, 540, 78);
      origEl.onerror = function () { window.__berkisahImgFallback(origEl); };
    }
    if (gifEl && mainLive) {
      const gifRaw = mainLive.gifUrl || mainLive.compositeUrl;
      gifEl.dataset.raw = gifRaw;
      gifEl.src = mainLive.gifUrl ? optGif(gifRaw, 480) : optImg(gifRaw, 540, 78);
      gifEl.onerror = function () { window.__berkisahImgFallback(gifEl); };
    }
    if (frameEl && mainLive) {
      frameEl.dataset.openSession = mainLive.sessionId;
      frameEl.dataset.openTab = 'all';
    }

    // Overview rows: 1 complete random session distinct from #product showcase
    const origList = (refSession?.originalsUrls && refSession.originalsUrls.length)
      ? refSession.originalsUrls
      : (refSession?.compositeUrl ? [refSession.compositeUrl] : []);
    const compOpt = optImg(refSession?.compositeUrl, 520, 78);
    const overviewItems = [
      { type: 'image', url: compOpt, raw: refSession?.compositeUrl || '' },
      { type: refSession?.liveCompositeUrl ? 'video' : 'image', url: refSession?.liveCompositeUrl || compOpt, poster: compOpt, raw: refSession?.liveCompositeUrl || '' },
      { type: 'image', url: refSession?.gifUrl ? optGif(refSession.gifUrl, 480) : compOpt, raw: refSession?.gifUrl || refSession?.compositeUrl || '' },
      {
        type: 'grid',
        urls: origList.map((u) => ({ url: optImg(u, 360, 78), raw: u }))
      }
    ];

    const overviewTabs = ['composite', 'live', 'gif', 'original'];
    document.querySelectorAll('.overview-row').forEach((row, idx) => {
      const item = overviewItems[idx];
      if (refSession) {
        row.dataset.openSession = refSession.sessionId;
        row.dataset.openTab = overviewTabs[idx] || 'composite';
      }
      const mobMedia = row.querySelector('[data-overview-thumb]');
      if (mobMedia && item && item.url) {
        if (mobMedia.tagName === 'VIDEO') {
          if (item.poster) mobMedia.poster = item.poster;
          if (item.type === 'video' && mobMedia.src !== item.url) {
            mobMedia.src = item.url;
            mobMedia.load();
          }
          mobMedia.play().catch(() => {});
        } else {
          mobMedia.dataset.raw = item.raw || '';
          mobMedia.src = item.url;
          mobMedia.onerror = function () { window.__berkisahImgFallback(mobMedia); };
        }
      }
    });

    const mobOrigGrid = document.getElementById('overview-mobile-orig-grid');
    if (mobOrigGrid && overviewItems[3]?.urls) {
      mobOrigGrid.dataset.count = String(overviewItems[3].urls.length);
      mobOrigGrid.innerHTML = overviewItems[3].urls.map((o, idx) => `
        <img src="${escapeHtml(o.url)}" data-raw="${escapeHtml(o.raw)}" alt="Original Photo ${idx + 1}" loading="lazy" onerror="window.__berkisahImgFallback(this)">
      `).join('');
    }

    // Eagerly pre-populate desktop floating original grid so all poses are decoded before hover
    const floatOrigGrid = document.getElementById('overview-floating-grid');
    if (floatOrigGrid && overviewItems[3]?.urls) {
      floatOrigGrid.dataset.count = String(overviewItems[3].urls.length);
      floatOrigGrid.innerHTML = overviewItems[3].urls.map((o, idx) => `
        <img src="${escapeHtml(o.url)}" data-raw="${escapeHtml(o.raw)}" alt="Original Photo ${idx + 1}" loading="eager" onerror="window.__berkisahImgFallback(this)">
      `).join('');
    }

    const floatingImg = document.getElementById('overview-floating-img');
    if (floatingImg && !floatingImg.src && overviewItems[0]?.url) {
      floatingImg.src = overviewItems[0].url;
    }

    return overviewItems;
  }

  // ------------------------------------------------------------------------
  // 5. Scroll-Driven Animations (Showcase Expand & Manifesto Words)
  // ------------------------------------------------------------------------
  function initScrollChoreography() {
    // Prepare manifesto word spans
    const manifestoEl = document.getElementById('manifesto-copy');
    let wordSpans = [];
    if (manifestoEl) {
      const words = manifestoEl.textContent.trim().split(/\s+/);
      manifestoEl.innerHTML = words
        .map((w) => `<span class="manifesto-word">${escapeHtml(w)}</span>`)
        .join(' ');
      wordSpans = Array.from(manifestoEl.querySelectorAll('.manifesto-word'));
    }

    const showcaseTrack = document.getElementById('product');
    const showcaseFrame = document.getElementById('showcase-frame');
    const showcaseLabel = document.getElementById('showcase-label');
    const showcasePill = document.getElementById('showcase-scroll-pill');

    let cachedVw = window.innerWidth || 1440;
    let cachedVh = window.innerHeight || 900;
    let endW = 400;
    let endH = 540;
    let startScale = 0.55;
    let startY = 176;
    let scrollRaf = 0;

    function measureShowcase(force) {
      const vw = window.innerWidth || 1440;
      const vh = window.innerHeight || 900;
      // Ignore vertical URL-bar jitter on mobile when width stays identical
      if (!force && vw < 900 && vw === cachedVw) return;
      cachedVw = vw;
      cachedVh = vh;

      endW = Math.min(1360, vw - (vw >= 1024 ? 80 : 32));
      endH = vw < 900 ? Math.min(540, Math.round(endW * 1.48)) : Math.min(760, Math.round(vh * 0.82));
      const startW = Math.min(400, vw * 0.86);
      startScale = vw < 900 ? Math.max(0.68, Math.min(0.76, startW / endW)) : Math.max(0.32, startW / endW);
      startY = vw < 900 ? Math.max(220, Math.round(endH * startScale - 135)) : 176;

      if (showcaseFrame) {
        showcaseFrame.style.setProperty('--showcase-end-w', `${Math.round(endW)}px`);
        showcaseFrame.style.setProperty('--showcase-end-h', `${Math.round(endH)}px`);
      }
    }

    function updateFrame() {
      scrollRaf = 0;
      const vh = cachedVh;

      // 1) Pure GPU-composited transform on Showcase Trio (#product) — zero width/height reflow
      if (showcaseTrack && showcaseFrame) {
        const rect = showcaseTrack.getBoundingClientRect();
        const totalDist = Math.max(1, rect.height - vh);
        const progress = Math.max(0, Math.min(1, -rect.top / totalDist));
        const eased = 1 - Math.pow(1 - progress, 2.2);

        const curScale = startScale + (1 - startScale) * eased;
        const curY = (1 - eased) * startY;

        showcaseFrame.style.setProperty('--showcase-s', curScale.toFixed(4));
        showcaseFrame.style.setProperty('--showcase-y', `${curY.toFixed(1)}px`);

        if (showcaseLabel) {
          showcaseLabel.style.setProperty('--showcase-y', `${curY.toFixed(1)}px`);
          showcaseLabel.style.opacity = String(Math.max(0, 1 - progress * 5));
        }
        if (showcasePill) {
          showcasePill.style.opacity = String(Math.max(0, 1 - progress * 3.5));
        }
      }

      // 2) Manifesto Word-by-Word Reveal
      if (manifestoEl && wordSpans.length) {
        if (prefersReducedMotion) {
          wordSpans.forEach((s) => s.classList.add('is-lit'));
        } else {
          const rect = manifestoEl.getBoundingClientRect();
          const p = Math.max(0, Math.min(1, (vh * 0.85 - rect.top) / (vh * 0.55 + rect.height * 0.45)));
          const litCount = Math.round(p * wordSpans.length);
          wordSpans.forEach((s, idx) => s.classList.toggle('is-lit', idx < litCount));
        }
      }
    }

    function onScroll() {
      if (!scrollRaf) {
        scrollRaf = requestAnimationFrame(updateFrame);
      }
    }

    measureShowcase(true);
    updateFrame();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      measureShowcase(false);
      onScroll();
    }, { passive: true });
  }

  // ------------------------------------------------------------------------
  // 6. Overview Hover Floating Photo Preview (Desktop)
  // ------------------------------------------------------------------------
  function initOverviewHover(getOverviewItems) {
    const list = document.getElementById('overview-list');
    const preview = document.getElementById('overview-floating-preview');
    const previewImg = document.getElementById('overview-floating-img');
    const previewVideo = document.getElementById('overview-floating-video');
    const previewGrid = document.getElementById('overview-floating-grid');
    if (!list || !preview || !previewImg) return;

    const rows = list.querySelectorAll('.overview-row');
    let activeIdx = -1;

    function showHoverMedia(item) {
      if (!item) return;
      if (item.type === 'grid' && previewGrid && item.urls && item.urls.length) {
        previewImg.hidden = true;
        if (previewVideo) {
          previewVideo.pause();
          previewVideo.hidden = true;
        }
        previewGrid.hidden = false;
        if (!previewGrid.children.length) {
          previewGrid.dataset.count = String(item.urls.length);
          previewGrid.innerHTML = item.urls.map((o, idx) => `
            <img src="${escapeHtml(o.url)}" data-raw="${escapeHtml(o.raw)}" alt="Original Photo ${idx + 1}" loading="eager" onerror="window.__berkisahImgFallback(this)">
          `).join('');
        }
        return;
      }

      if (previewGrid) previewGrid.hidden = true;
      if (!item.url) return;

      if (item.type === 'video' && previewVideo) {
        previewImg.hidden = true;
        previewVideo.hidden = false;
        if (item.poster) previewVideo.poster = item.poster;
        if (previewVideo.src !== item.url) {
          previewVideo.src = item.url;
          previewVideo.load();
        }
        previewVideo.play().catch(() => {});
      } else {
        if (previewVideo) {
          previewVideo.pause();
          previewVideo.hidden = true;
        }
        previewImg.hidden = false;
        previewImg.dataset.raw = item.raw || '';
        previewImg.dataset.triedRaw = '0';
        previewImg.src = item.url;
        previewImg.onerror = function () { window.__berkisahImgFallback(previewImg); };
      }
    }

    rows.forEach((row) => {
      const idx = Number(row.dataset.overviewIndex || 0);
      const syncPreviewPos = (e) => {
        const hasPointer = e && (e.clientX > 0 || e.clientY > 0);
        const px = hasPointer ? e.clientX : Math.round(window.innerWidth * 0.62);
        const py = hasPointer ? e.clientY : Math.round(row.getBoundingClientRect().top + 40);
        const gridCount = previewGrid ? Number(previewGrid.dataset.count || 2) : 2;
        const gridBound = gridCount === 1 ? window.innerWidth - 260 : gridCount === 3 ? window.innerWidth - 384 : window.innerWidth - 332;
        const maxRight = idx === 3 ? gridBound : window.innerWidth - 280;
        const x = Math.min(maxRight, px + 24);
        const y = Math.max(24, Math.min(window.innerHeight - 330, py - 150));
        preview.style.setProperty('--preview-x', `${Math.round(x)}px`);
        preview.style.setProperty('--preview-y', `${Math.round(y)}px`);
      };

      row.addEventListener('mouseenter', (e) => {
        if (window.innerWidth < 1024) return;
        const items = getOverviewItems();
        if (activeIdx !== idx && items[idx]) {
          activeIdx = idx;
          showHoverMedia(items[idx]);
        }
        syncPreviewPos(e);
        preview.classList.add('is-visible');
      });

      row.addEventListener('mousemove', (e) => {
        if (window.innerWidth < 1024) return;
        syncPreviewPos(e);
      });
    });

    list.addEventListener('mouseleave', () => {
      preview.classList.remove('is-visible');
      if (previewVideo) previewVideo.pause();
    });
  }

  // ------------------------------------------------------------------------
  // 7. Section 4 — Hasil Lengkap di Setiap Sesi (#studio)
  // ------------------------------------------------------------------------
  function renderStudioEventStrip() {
    const strip = document.getElementById('studio-event-strip');
    if (!strip) return;

    const featured = getDiverseSessions(getFullFeaturedSessions(), 10);
    if (!featured.length) return;

    strip.innerHTML = featured.map((s) => {
      const active = s.sessionId === activeStudioSessionId ? 'is-active' : '';
      const thumb = optImg(s.originalsUrls[0] || s.compositeUrl, 120, 70);
      return `
        <button type="button" class="event-pill-btn ${active}" data-studio-session="${escapeHtml(s.sessionId)}" role="tab" aria-selected="${active ? 'true' : 'false'}">
          <img class="event-pill-thumb" src="${escapeHtml(thumb)}" data-raw="${escapeHtml(s.originalsUrls[0] || s.compositeUrl)}" alt="" aria-hidden="true" loading="lazy" onerror="window.__berkisahImgFallback(this)">
          <span>${escapeHtml(s.eventName)}</span>
        </button>
      `;
    }).join('');
  }

  function syncVideoToggleIcon(isPaused) {
    const btn = document.getElementById('studio-video-toggle');
    if (!btn) return;
    btn.innerHTML = isPaused
      ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>'
      : '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
  }

  function renderPoseThumbs(session) {
    const bar = document.getElementById('studio-pose-thumbs');
    const origImg = document.getElementById('studio-orig-img');
    const origBadge = document.getElementById('studio-orig-badge');
    if (!bar || !origImg) return;

    const origs = session.originalsUrls && session.originalsUrls.length ? session.originalsUrls : [session.compositeUrl];
    if (activePoseIndex >= origs.length) activePoseIndex = 0;

    const activeRaw = origs[activePoseIndex];
    origImg.dataset.raw = activeRaw;
    origImg.dataset.triedRaw = '0';
    origImg.alt = `${session.eventName} — Original DSLR Pose ${activePoseIndex + 1} Berkisah Photobooth`;
    origImg.src = optImg(activeRaw, 720, 80);
    origImg.onerror = function () { window.__berkisahImgFallback(origImg); };
    if (origBadge) origBadge.textContent = `Pose ${activePoseIndex + 1} / ${origs.length}`;

    bar.innerHTML = origs.slice(0, 5).map((u, idx) => `
      <button type="button" class="pose-thumb-btn ${idx === activePoseIndex ? 'is-active' : ''}" data-pose-idx="${idx}" aria-label="Lihat Pose ${idx + 1}">
        <img src="${escapeHtml(optImg(u, 140, 70))}" data-raw="${escapeHtml(u)}" alt="Pose ${idx + 1}" loading="lazy" onerror="window.__berkisahImgFallback(this)">
      </button>
    `).join('') + `<span class="pose-count-label">Canon 70d</span>`;
  }

  function selectStudioSession(sessionId) {
    const session = sessionsById.get(sessionId) || allSessions[0];
    if (!session) return;

    activeStudioSessionId = session.sessionId;
    activePoseIndex = 0;

    document.querySelectorAll('[data-studio-session]').forEach((btn) => {
      const isAct = btn.dataset.studioSession === activeStudioSessionId;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });

    const compImg = document.getElementById('studio-composite-img');
    if (compImg && session.compositeUrl) {
      compImg.dataset.raw = session.compositeUrl;
      compImg.dataset.triedRaw = '0';
      compImg.alt = `${session.eventName} — Composite Frame Berkisah Photobooth`;
      compImg.src = optImg(session.compositeUrl, 760, 80);
      compImg.onerror = function () { window.__berkisahImgFallback(compImg); };
    }

    const liveVid = document.getElementById('studio-live-video');
    if (liveVid && session.liveCompositeUrl) {
      liveVid.poster = optImg(session.compositeUrl, 640, 74);
      if (liveVid.src !== session.liveCompositeUrl) {
        liveVid.src = session.liveCompositeUrl;
        liveVid.load();
      }
      liveVid.muted = true;
      liveVid.playsInline = true;
      liveVid.play().then(() => syncVideoToggleIcon(false)).catch(() => syncVideoToggleIcon(true));
    }

    const gifImg = document.getElementById('studio-gif-img');
    if (gifImg && session.gifUrl) {
      gifImg.dataset.raw = session.gifUrl;
      gifImg.dataset.triedRaw = '0';
      gifImg.alt = `${session.eventName} — Animasi GIF Berkisah Photobooth`;
      gifImg.src = optGif(session.gifUrl, 520);
      gifImg.onerror = function () { window.__berkisahImgFallback(gifImg); };
    }

    renderPoseThumbs(session);

    const titleEl = document.getElementById('studio-active-event');
    const dateEl = document.getElementById('studio-active-date');
    const waCta = document.getElementById('studio-wa-cta');
    if (titleEl) titleEl.textContent = session.eventName;
    if (dateEl) {
      const d = fmtShortDate(session.timestamp);
      dateEl.textContent = `${d ? d + ' · ' : ''}Composite, Live Photo, GIF & ${session.originalsUrls.length} Foto Original DSLR`;
    }
    if (waCta) {
      waCta.href = buildWaLink(
        `Halo Berkisah Photobooth, saya suka hasil foto & Live Photo seperti di acara "${session.eventName}". Boleh minta info paket untuk acara saya?`
      );
    }
  }

  function initStudioControls() {
    const strip = document.getElementById('studio-event-strip');
    if (strip) {
      strip.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-studio-session]');
        if (!btn) return;
        selectStudioSession(btn.dataset.studioSession);
      });
    }

    const poseBar = document.getElementById('studio-pose-thumbs');
    if (poseBar) {
      poseBar.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pose-idx]');
        if (!btn) return;
        activePoseIndex = Number(btn.dataset.poseIdx) || 0;
        const session = sessionsById.get(activeStudioSessionId);
        if (session) renderPoseThumbs(session);
      });
    }

    const shuffleBtn = document.getElementById('btn-shuffle-session');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', () => {
        const pool = getFullFeaturedSessions().filter((s) => s.sessionId !== activeStudioSessionId);
        if (!pool.length) return;
        const pick = pool[Math.floor(Math.random() * pool.length)];
        selectStudioSession(pick.sessionId);
      });
    }

    const toggleBtn = document.getElementById('studio-video-toggle');
    const liveVid = document.getElementById('studio-live-video');
    if (toggleBtn && liveVid) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (liveVid.paused) {
          liveVid.play().then(() => syncVideoToggleIcon(false)).catch(() => {});
        } else {
          liveVid.pause();
          syncVideoToggleIcon(true);
        }
      });
    }

    const bindOpen = (elId, tab) => {
      const el = document.getElementById(elId);
      if (!el) return;
      el.addEventListener('click', () => openLightbox(activeStudioSessionId, tab));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          openLightbox(activeStudioSessionId, tab);
        }
      });
    };
    bindOpen('studio-open-composite', 'composite');
    bindOpen('studio-open-live', 'live');
    bindOpen('studio-open-gif', 'gif');
    bindOpen('studio-open-original', 'original');
    bindOpen('studio-open-all-modal', 'all');

    const mobTabs = document.querySelectorAll('[data-mob-card]');
    mobTabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const kind = tab.dataset.mobCard || 'all';
        mobTabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        document.querySelectorAll('[data-card-kind]').forEach((card) => {
          card.classList.toggle('is-hidden-mob', kind !== 'all' && card.dataset.cardKind !== kind);
        });
      });
    });

    if ('IntersectionObserver' in window && liveVid) {
      const studioSection = document.getElementById('studio');
      if (studioSection) {
        const obs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              liveVid.play().then(() => syncVideoToggleIcon(false)).catch(() => {});
            } else if (!liveVid.paused) {
              liveVid.pause();
            }
          });
        }, { threshold: 0.05 });
        obs.observe(studioSection);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 8. Section 5 — Galeri Momen Pilihan (#gallery)
  // ------------------------------------------------------------------------
  function getFilteredGallerySessions() {
    return allSessions.filter((s) => {
      if (galleryCategory !== 'all' && classifyEvent(s.eventName) !== galleryCategory) return false;
      if (galleryViewMode === 'live' && !s.liveCompositeUrl) return false;
      if (galleryViewMode === 'gif' && !s.gifUrl) return false;
      if (galleryViewMode === 'original' && (!s.originalsUrls || !s.originalsUrls.length)) return false;
      return Boolean(s.compositeUrl);
    });
  }

  function setupGalleryVideoObserver() {
    if (galleryVideoObserver) {
      galleryVideoObserver.disconnect();
      galleryVideoObserver = null;
    }
    if (galleryViewMode !== 'live' || !('IntersectionObserver' in window)) return;

    const videos = document.querySelectorAll('#showcase-grid video[data-src]');
    galleryVideoObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const vid = entry.target;
        if (entry.isIntersecting) {
          if (!vid.src && vid.dataset.src) {
            vid.src = vid.dataset.src;
            vid.load();
          }
          vid.play().catch(() => {});
        } else if (!vid.paused) {
          vid.pause();
        }
      });
    }, { rootMargin: '120px', threshold: 0.15 });

    videos.forEach((v) => galleryVideoObserver.observe(v));
  }

  // Spotify-style dominant frame color extraction for gallery cards
  const frameThemeCache = new Map();
  let sampleCanvas = null;
  let sampleCtx = null;

  function applyCardTheme(card, theme) {
    if (!card || !theme) return;
    card.style.setProperty('--card-bg', theme.bg);
    card.style.setProperty('--card-fg', theme.fg);
    card.style.setProperty('--card-muted', theme.muted);
    card.style.setProperty('--card-border', theme.border);
  }

  function extractDominantFrameTheme(imgEl) {
    const sw = 18;
    const sh = 27;
    if (!sampleCanvas) {
      sampleCanvas = document.createElement('canvas');
      sampleCanvas.width = sw;
      sampleCanvas.height = sh;
      sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    }
    sampleCtx.clearRect(0, 0, sw, sh);
    sampleCtx.drawImage(imgEl, 0, 0, sw, sh);
    const data = sampleCtx.getImageData(0, 0, sw, sh).data;

    // Prioritize the printed frame borders (outer ring & bottom caption bar)
    const buckets = new Map();
    for (let y = 0; y < sh; y++) {
      for (let x = 0; x < sw; x++) {
        const i = (y * sw + x) * 4;
        if (data[i + 3] < 200) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        const sat = max > 0 ? (max - min) / max : 0;
        const isEdge = x <= 1 || x >= sw - 2 || y <= 2 || y >= sh - 5;
        const weight = (isEdge ? 6 : 1) * (1 + sat * 1.6);

        const qr = Math.min(15, r >> 4);
        const qg = Math.min(15, g >> 4);
        const qb = Math.min(15, b >> 4);
        const key = (qr << 8) | (qg << 4) | qb;
        const acc = buckets.get(key) || { w: 0, r: 0, g: 0, b: 0 };
        acc.w += weight;
        acc.r += r * weight;
        acc.g += g * weight;
        acc.b += b * weight;
        buckets.set(key, acc);
      }
    }

    let best = null;
    buckets.forEach((b) => {
      if (!best || b.w > best.w) best = b;
    });
    if (!best || !best.w) return null;

    let r = Math.round(best.r / best.w);
    let g = Math.round(best.g / best.w);
    let b = Math.round(best.b / best.w);

    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    if (lum > 238) {
      // Softly warm pure-white frames so card still lifts gently off white backgrounds
      r = Math.round(r * 0.94);
      g = Math.round(g * 0.93);
      b = Math.round(b * 0.91);
    }

    const isDark = (0.299 * r + 0.587 * g + 0.114 * b) < 152;
    const shade = isDark ? 0.78 : 0.93;
    const r2 = Math.max(0, Math.round(r * shade));
    const g2 = Math.max(0, Math.round(g * shade));
    const b2 = Math.max(0, Math.round(b * shade));

    return {
      bg: `linear-gradient(155deg, rgb(${r}, ${g}, ${b}) 0%, rgb(${r2}, ${g2}, ${b2}) 100%)`,
      fg: isDark ? '#faf4eb' : '#141414',
      muted: isDark ? 'rgba(250, 244, 235, 0.74)' : 'rgba(20, 20, 20, 0.62)',
      border: isDark ? 'rgba(255, 255, 255, 0.14)' : 'rgba(10, 10, 10, 0.10)'
    };
  }

  function hydrateGalleryCardColors() {
    document.querySelectorAll('#showcase-grid .gallery-card[data-frame-url]').forEach((card) => {
      const rawUrl = card.dataset.frameUrl;
      if (!rawUrl) return;
      if (frameThemeCache.has(rawUrl)) {
        applyCardTheme(card, frameThemeCache.get(rawUrl));
        return;
      }
      const probe = new Image();
      probe.crossOrigin = 'anonymous';
      probe.onload = () => {
        try {
          const theme = extractDominantFrameTheme(probe);
          if (theme) {
            frameThemeCache.set(rawUrl, theme);
            if (card.isConnected) applyCardTheme(card, theme);
          }
        } catch (_) {}
      };
      probe.src = optImg(rawUrl, 64, 70);
    });
  }

  function renderGalleryGrid() {
    const grid = document.getElementById('showcase-grid');
    const loadMoreBtn = document.getElementById('btn-load-more');
    if (!grid) return;

    const filtered = getFilteredGallerySessions();
    const visible = filtered.slice(0, galleryVisibleLimit);
    const isWide = galleryViewMode === 'gif' || galleryViewMode === 'original';

    grid.classList.toggle('is-landscape-mode', isWide);

    grid.innerHTML = visible.map((s) => {
      const dateStr = fmtShortDate(s.timestamp);
      const origCount = s.originalsUrls ? s.originalsUrls.length : 0;
      let mediaHtml = '';
      let indicatorHtml = '';

      if (galleryViewMode === 'live' && s.liveCompositeUrl) {
        const poster = optImg(s.compositeUrl, 500, 75);
        indicatorHtml = '<span class="card-quiet-indicator"><span class="live-dot"></span>Live</span>';
        mediaHtml = `<video data-src="${escapeHtml(s.liveCompositeUrl)}" poster="${escapeHtml(poster)}" muted loop playsinline webkit-playsinline preload="none"></video>`;
      } else if (galleryViewMode === 'gif' && s.gifUrl) {
        const gifSrc = optGif(s.gifUrl, 480);
        mediaHtml = `<img src="${escapeHtml(gifSrc)}" data-raw="${escapeHtml(s.gifUrl)}" alt="${escapeHtml(s.eventName)} — Animasi GIF Berkisah Photobooth" loading="lazy" onerror="window.__berkisahImgFallback(this)">`;
      } else if (galleryViewMode === 'original' && origCount > 0) {
        const rawOrig = s.originalsUrls[0];
        const origSrc = optImg(rawOrig, 580, 78);
        mediaHtml = `<img src="${escapeHtml(origSrc)}" data-raw="${escapeHtml(rawOrig)}" alt="${escapeHtml(s.eventName)} — Original DSLR Berkisah Photobooth" loading="lazy" onerror="window.__berkisahImgFallback(this)">`;
      } else {
        const compSrc = optImg(s.compositeUrl, 500, 78);
        mediaHtml = `<img src="${escapeHtml(compSrc)}" data-raw="${escapeHtml(s.compositeUrl)}" alt="${escapeHtml(s.eventName)} — Composite Frame Berkisah Photobooth" loading="lazy" onerror="window.__berkisahImgFallback(this)">`;
      }

      const openTab = galleryViewMode === 'composite' ? 'all' : galleryViewMode;

      return `
        <article class="gallery-card" data-open-session="${escapeHtml(s.sessionId)}" data-open-tab="${openTab}" data-frame-url="${escapeHtml(s.compositeUrl)}" role="button" tabindex="0" aria-label="Buka sesi ${escapeHtml(s.eventName)}">
          <div class="gallery-card-media ${isWide ? 'is-wide' : ''}">
            ${indicatorHtml}
            ${mediaHtml}
          </div>
          <div class="gallery-card-info">
            <span class="gallery-card-title">${escapeHtml(s.eventName)}</span>
            <span class="gallery-card-date">${escapeHtml(dateStr)}</span>
          </div>
        </article>
      `;
    }).join('');

    if (loadMoreBtn) {
      loadMoreBtn.style.display = filtered.length > galleryVisibleLimit ? 'inline-flex' : 'none';
      const remaining = filtered.length - galleryVisibleLimit;
      loadMoreBtn.textContent = `Muat lebih banyak foto (+${Math.min(12, remaining)})`;
    }

    setupGalleryVideoObserver();
    hydrateGalleryCardColors();
  }

  function setGalleryViewMode(mode) {
    galleryViewMode = mode;
    galleryVisibleLimit = 12;
    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.viewMode === mode);
    });
    renderGalleryGrid();
  }

  function initGalleryControls() {
    document.querySelectorAll('[data-view-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setGalleryViewMode(btn.dataset.viewMode || 'composite');
      });
    });

    document.querySelectorAll('[data-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        galleryCategory = btn.dataset.cat || 'all';
        galleryVisibleLimit = 12;
        document.querySelectorAll('[data-cat]').forEach((b) => {
          b.classList.toggle('is-active', b === btn);
        });
        renderGalleryGrid();
      });
    });

    const loadMoreBtn = document.getElementById('btn-load-more');
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener('click', () => {
        galleryVisibleLimit += 12;
        renderGalleryGrid();
      });
    }
  }

  // ------------------------------------------------------------------------
  // 8. Section 6 — Integrations / Event & Output Pills Marquee
  // ------------------------------------------------------------------------
  function renderPillsMarquees() {
    const track1 = document.getElementById('pills-marquee-1');
    const track2 = document.getElementById('pills-marquee-2');
    if (!track1 || !track2) return;

    const row1 = [
      { name: 'Wedding', tag: 'Resepsi & Sangjit', icon: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>' },
      { name: 'Engagement', tag: 'Lamaran & Siraman', icon: '<circle cx="12" cy="12" r="9"/><path d="M8 12l2.5 2.5L16 9"/>' },
      { name: 'Corporate', tag: 'Gathering & Gala', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 2v4M16 2v4"/>' },
      { name: 'Brand Event', tag: 'Peluncuran Produk', icon: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>' },
      { name: 'Campus', tag: 'Wisuda & Prom', icon: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>' },
      { name: 'Birthday', tag: 'Sweet 17 & Party', icon: '<path d="M20 21v-8a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8"/><path d="M4 16s.5-1 2-1 2.5 2 4 2 2.5-2 4-2 2.5 2 4 2 2-1 2-1"/>' }
    ];

    const row2 = [
      { name: 'Composite 2x6', tag: 'Photostrip Cetak', icon: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M12 3v18"/>' },
      { name: 'Composite 4R', tag: 'Kartu Postcard', icon: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/>' },
      { name: 'Live Photo', tag: 'Video Bergerak', icon: '<polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2"/>' },
      { name: 'Animasi GIF', tag: 'Boomerang & Pose', icon: '<path d="M17 2l4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>' },
      { name: 'Original HD', tag: 'Canon EOS 60D', icon: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>' },
      { name: 'QR Gallery', tag: 'Unduh Tanpa App', icon: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>' }
    ];

    const renderGroup = (items) =>
      items.map((item) => `
        <div class="feature-pill-badge">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${item.icon}</svg>
          <span class="feature-pill-name">${escapeHtml(item.name)}</span>
          <span class="feature-pill-tag">${escapeHtml(item.tag)}</span>
        </div>
      `).join('');

    const html1 = renderGroup(row1) + renderGroup(row1);
    const html2 = renderGroup(row2) + renderGroup(row2);
    track1.innerHTML = html1 + html1;
    track2.innerHTML = html2 + html2;
  }

  // ------------------------------------------------------------------------
  // 9. FAQ Accordion
  // ------------------------------------------------------------------------
  function initFaq() {
    const faqItems = Array.from(document.querySelectorAll('.faq-item'));
    faqItems.forEach((item) => {
      const trigger = item.querySelector('.faq-trigger');
      if (!trigger) return;
      trigger.addEventListener('click', () => {
        const willOpen = !item.classList.contains('is-open');
        faqItems.forEach((other) => {
          other.classList.remove('is-open');
          const ot = other.querySelector('.faq-trigger');
          if (ot) ot.setAttribute('aria-expanded', 'false');
        });
        if (willOpen) {
          item.classList.add('is-open');
          trigger.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // 10. Section 10 — Fanned 5-Card Arc (#cta-fan)
  // ------------------------------------------------------------------------
  function renderCtaFan() {
    const fan = document.getElementById('cta-fan');
    if (!fan) return;

    const picks = getDiverseSessions(allSessions, 5);
    const fanTransforms = [
      { x: -168, y: 26, rot: -14, z: 1 },
      { x: -84, y: 8, rot: -7, z: 2 },
      { x: 0, y: 0, rot: 0, z: 3 },
      { x: 84, y: 8, rot: 7, z: 2 },
      { x: 168, y: 26, rot: 14, z: 1 }
    ];

    fan.innerHTML = picks.slice(0, 5).map((s, idx) => {
      const t = fanTransforms[idx];
      const u = optImg(s.compositeUrl, 340, 76);
      return `
        <div class="cta-fan-card" style="z-index:${t.z};transform:translateX(calc(-50% + ${t.x}px)) translateY(${t.y}px) rotate(${t.rot}deg);">
          <img src="${escapeHtml(u)}" alt="" loading="lazy">
        </div>
      `;
    }).join('');
  }

  // ------------------------------------------------------------------------
  // 11. 4-Format Session Lightbox Modal
  // ------------------------------------------------------------------------
  function stopLightboxVideos() {
    const body = document.getElementById('lb-body');
    if (!body) return;
    body.querySelectorAll('video').forEach((v) => {
      try {
        v.pause();
        v.removeAttribute('src');
        v.load();
      } catch (_) {}
    });
  }

  function renderLightboxContent() {
    const session = sessionsById.get(lightboxSessionId);
    const body = document.getElementById('lb-body');
    if (!session || !body) return;

    stopLightboxVideos();

    document.querySelectorAll('[data-lb-tab]').forEach((t) => {
      const tabKey = t.dataset.lbTab;
      if (tabKey === 'live') t.style.display = session.liveCompositeUrl ? '' : 'none';
      if (tabKey === 'gif') t.style.display = session.gifUrl ? '' : 'none';
      t.classList.toggle('is-active', tabKey === lightboxTab);
    });

    const origs = session.originalsUrls || [];

    if (lightboxTab === 'composite') {
      const src = optImg(session.compositeUrl, 860, 80);
      body.innerHTML = `
        <div class="lb-single-stage">
          <img src="${escapeHtml(src)}" data-raw="${escapeHtml(session.compositeUrl)}" alt="${escapeHtml(session.eventName)}" onerror="window.__berkisahImgFallback(this)">
        </div>
      `;
      return;
    }

    if (lightboxTab === 'live' && session.liveCompositeUrl) {
      const poster = optImg(session.compositeUrl, 760, 75);
      body.innerHTML = `
        <div class="lb-single-stage">
          <video src="${escapeHtml(session.liveCompositeUrl)}" poster="${escapeHtml(poster)}" autoplay loop muted playsinline webkit-playsinline controls></video>
        </div>
      `;
      return;
    }

    if (lightboxTab === 'gif' && session.gifUrl) {
      const gifSrc = optGif(session.gifUrl, 720);
      body.innerHTML = `
        <div class="lb-single-stage">
          <img src="${escapeHtml(gifSrc)}" data-raw="${escapeHtml(session.gifUrl)}" alt="GIF ${escapeHtml(session.eventName)}" onerror="window.__berkisahImgFallback(this)">
        </div>
      `;
      return;
    }

    if (lightboxTab === 'original') {
      body.innerHTML = `
        <div class="lb-origs-strip">
          ${origs.map((u, idx) => `
            <div class="lb-panel">
              <div class="lb-panel-label"><span>Original DSLR · Pose ${idx + 1}</span><span>Canon EOS 60D</span></div>
              <div class="lb-media-box">
                <img src="${escapeHtml(optImg(u, 960, 82))}" data-raw="${escapeHtml(u)}" alt="Pose ${idx + 1}" onerror="window.__berkisahImgFallback(this)">
              </div>
            </div>
          `).join('')}
        </div>
      `;
      return;
    }

    const poster = optImg(session.compositeUrl, 640, 75);
    body.innerHTML = `
      <div class="lb-all-grid">
        <div class="lb-panel">
          <div class="lb-panel-label"><span>Composite Frame</span><span>Cetak &amp; Digital</span></div>
          <div class="lb-media-box">
            <img src="${escapeHtml(optImg(session.compositeUrl, 860, 80))}" data-raw="${escapeHtml(session.compositeUrl)}" alt="Composite" onerror="window.__berkisahImgFallback(this)">
          </div>
        </div>

        ${session.liveCompositeUrl ? `
          <div class="lb-panel">
            <div class="lb-panel-label"><span>Live Photo</span><span>Video Bergerak</span></div>
            <div class="lb-media-box">
              <video src="${escapeHtml(session.liveCompositeUrl)}" poster="${escapeHtml(poster)}" autoplay loop muted playsinline webkit-playsinline controls></video>
            </div>
          </div>
        ` : ''}

        ${session.gifUrl ? `
          <div class="lb-panel">
            <div class="lb-panel-label"><span>Animasi GIF</span><span>Rangkaian Pose</span></div>
            <div class="lb-media-box">
              <img src="${escapeHtml(optGif(session.gifUrl, 600))}" data-raw="${escapeHtml(session.gifUrl)}" alt="Animasi GIF" onerror="window.__berkisahImgFallback(this)">
            </div>
          </div>
        ` : ''}

        ${origs.length ? `
          <div class="lb-origs-strip">
            ${origs.map((u, idx) => `
              <div class="lb-panel">
                <div class="lb-panel-label"><span>Original DSLR · Pose ${idx + 1}</span><span>Godox Studio</span></div>
                <div class="lb-media-box">
                  <img src="${escapeHtml(optImg(u, 640, 78))}" data-raw="${escapeHtml(u)}" alt="Original Pose ${idx + 1}" loading="lazy" onerror="window.__berkisahImgFallback(this)">
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function openLightbox(sessionId, initialTab) {
    const session = sessionsById.get(sessionId);
    const backdrop = document.getElementById('session-lightbox');
    if (!session || !backdrop) return;

    lightboxSessionId = sessionId;
    lightboxTab = initialTab || 'all';
    if (lightboxTab === 'live' && !session.liveCompositeUrl) lightboxTab = 'all';
    if (lightboxTab === 'gif' && !session.gifUrl) lightboxTab = 'all';

    const titleEl = document.getElementById('lb-event-title');
    const dateEl = document.getElementById('lb-event-date');
    const waBtn = document.getElementById('lb-wa-btn');

    if (titleEl) titleEl.textContent = session.eventName;
    if (dateEl) dateEl.textContent = `${fmtShortDate(session.timestamp)} · Berkisah Display Showcase`;
    if (waBtn) {
      waBtn.href = buildWaLink(
        `Halo Berkisah Photobooth, saya tertarik dengan konsep frame & hasil foto seperti di acara "${session.eventName}". Mohon info paketnya.`
      );
    }

    renderLightboxContent();
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    const backdrop = document.getElementById('session-lightbox');
    if (!backdrop || !backdrop.classList.contains('is-open')) return;
    stopLightboxVideos();
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function initLightbox() {
    const backdrop = document.getElementById('session-lightbox');
    const closeBtn = document.getElementById('lb-close');

    if (closeBtn) closeBtn.addEventListener('click', closeLightbox);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeLightbox();
      });
    }

    document.querySelectorAll('[data-lb-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lightboxTab = btn.dataset.lbTab || 'all';
        renderLightboxContent();
      });
    });

    document.addEventListener('click', (e) => {
      const card = e.target.closest('[data-open-session]');
      if (!card) return;
      openLightbox(card.dataset.openSession, card.dataset.openTab || 'all');
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const card = e.target.closest('[data-open-session]');
        if (!card) return;
        e.preventDefault();
        openLightbox(card.dataset.openSession, card.dataset.openTab || 'all');
      }
    });
  }

  // ------------------------------------------------------------------------
  // Bootstrap
  // ------------------------------------------------------------------------
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href || href === '#') return;
    let target = document.querySelector(href);
    if (!target) return;
    if (getComputedStyle(target).display === 'none' && href === '#product') {
      target = document.getElementById('studio') || target;
    }
    e.preventDefault();
    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start'
    });
    if (history.replaceState) {
      history.replaceState(null, '', href);
    }
  });

  let cachedOverviewUrls = [];
  const refreshOverviewUrls = () => {
    cachedOverviewUrls = populateMediaSlots();
  };

  initPreloader();
  initHeroCanvas();
  initMenuAndTheme();
  refreshOverviewUrls();
  renderStudioEventStrip();
  selectStudioSession(activeStudioSessionId);
  renderGalleryGrid();
  renderPillsMarquees();
  renderCtaFan();
  initStudioControls();
  initGalleryControls();
  initScrollChoreography();
  initOverviewHover(() => cachedOverviewUrls);
  initFaq();
  initLightbox();

  fetchLiveDisplaySessions();
})();
