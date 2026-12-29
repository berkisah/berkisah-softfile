/* ==========================================================================
   Berkisah Photobooth . Editorial Portfolio & Display Sync Script
   ========================================================================== */

(function () {
  'use strict';

  const WA_NUMBER = '62895622679939';
  const SUPABASE_REST_URL = 'https://wdvedlmnapxxfvpyfwqa.supabase.co/rest/v1';
  const SUPABASE_ANON_KEY = 'sb_publishable_d9czc-ba1h674q5v4BKhAw_ke7rDMe0';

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
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width || 560}&output=webp&q=${quality || 78}&il=1`;
  }

  function optGif(url, width) {
    if (!url) return '';
    if (url.includes('wsrv.nl')) return url;
    return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width || 520}&n=-1&output=webp&q=72`;
  }

  function fmtDate(ts) {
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

  function classifyCategory(eventName) {
    const name = String(eventName || '').toLowerCase();
    if (/wedding|engagement|lamaran|nikah|resepsi/.test(name)) return 'wedding';
    if (/bank|bjb|\bpt\b|employee|gathering|puskesmas|imunisasi|vintech|jambore|hippocratic|dokter|unimus|akpelni|\bpip\b|seminar|expo/.test(name)) {
      return 'corporate';
    }
    return 'party';
  }

  window.__berkisahFallback = function (imgEl) {
    const raw = imgEl && imgEl.dataset ? imgEl.dataset.raw : '';
    if (raw && imgEl.dataset.triedRaw !== '1') {
      imgEl.dataset.triedRaw = '1';
      imgEl.src = raw;
    }
  };

  // Curated initial seed from Berkisah Display (renders immediately, then syncs live)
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
      sessionId: '20261211_191354_9668',
      eventName: "Dian's Sweet 17",
      timestamp: 1796991267000,
      compositeUrl: 'https://media.berkisah.my.id/events/2026-12-11/20261211_191354_9668/final_composite.jpg',
      gifUrl: 'https://media.berkisah.my.id/events/2026-12-11/20261211_191354_9668/animation.gif',
      liveCompositeUrl: 'https://media.berkisah.my.id/events/2026-12-11/20261211_191354_9668/live_composite.mp4',
      originalsUrls: [
        'https://media.berkisah.my.id/events/2026-12-11/20261211_191354_9668/original_1.jpg',
        'https://media.berkisah.my.id/events/2026-12-11/20261211_191354_9668/original_2.jpg',
        'https://media.berkisah.my.id/events/2026-12-11/20261211_191354_9668/original_3.jpg'
      ]
    }
  ];

  let allSessions = [...INITIAL_SESSIONS];
  let sessionsById = new Map(allSessions.map((s) => [s.sessionId, s]));

  let spotlightPool = [];
  let spotlightIndex = 0;
  let activePoseIndex = 0;

  let activeCategory = 'all';
  let modalSessionId = '';
  let modalTab = 'all';

  function mapDisplayRow(row) {
    const matchData = row.match_data && typeof row.match_data === 'object' ? row.match_data : {};
    const liveUrl = typeof matchData.liveCompositeUrl === 'string' && /^https?:\/\//i.test(matchData.liveCompositeUrl.trim())
      ? cleanMediaUrl(matchData.liveCompositeUrl.trim())
      : typeof row.liveCompositeUrl === 'string' && /^https?:\/\//i.test(row.liveCompositeUrl.trim())
        ? cleanMediaUrl(row.liveCompositeUrl.trim())
        : '';
    return {
      sessionId: String(row.session_id || row.sessionId || '').trim(),
      eventName: String(row.event_name || row.eventName || 'Berkisah Event').trim(),
      timestamp: Number(row.timestamp_ms || row.timestamp) || Date.now(),
      compositeUrl: cleanMediaUrl(row.composite_url || row.compositeUrl || ''),
      gifUrl: cleanMediaUrl(row.gif_url || row.gifUrl || ''),
      liveCompositeUrl: liveUrl,
      originalsUrls: dedupeOriginals(Array.isArray(row.originals_urls) ? row.originals_urls : row.originalsUrls)
    };
  }

  function getUniqueEventSessions(list, maxCount) {
    const seen = new Set();
    const result = [];
    for (const item of list) {
      if (seen.has(item.eventName)) continue;
      seen.add(item.eventName);
      result.push(item);
      if (maxCount && result.length >= maxCount) return result;
    }
    for (const item of list) {
      if (!result.includes(item)) result.push(item);
      if (maxCount && result.length >= maxCount) break;
    }
    return result;
  }

  function rebuildSpotlightPool() {
    const full = allSessions.filter(
      (s) => s.compositeUrl && s.liveCompositeUrl && s.gifUrl && s.originalsUrls && s.originalsUrls.length > 0
    );
    spotlightPool = getUniqueEventSessions(full.length ? full : allSessions, 16);
    if (spotlightIndex >= spotlightPool.length) spotlightIndex = 0;
  }

  async function syncFromDisplay() {
    try {
      const res = await fetch(
        `${SUPABASE_REST_URL}/display_sessions?select=session_id,event_name,timestamp_ms,composite_url,originals_urls,gif_url,match_data&order=timestamp_ms.desc&limit=100`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`
          }
        }
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = await res.json();
      const mapped = (Array.isArray(rows) ? rows : []).map(mapDisplayRow).filter((s) => s.sessionId && s.compositeUrl);
      if (mapped.length > 0) {
        applySessions(mapped);
        return;
      }
    } catch (_) {
      try {
        const r2 = await fetch(`https://media.berkisah.my.id/display-sessions/index.json?t=${Math.floor(Date.now() / 60000)}`);
        if (!r2.ok) return;
        const arr = await r2.json();
        const mapped = (Array.isArray(arr) ? arr : [])
          .map(mapDisplayRow)
          .filter((s) => s.sessionId && s.compositeUrl)
          .sort((a, b) => b.timestamp - a.timestamp);
        if (mapped.length > 0) applySessions(mapped);
      } catch (__) {}
    }
  }

  function applySessions(nextSessions) {
    const prevTopId = allSessions[0] ? allSessions[0].sessionId : '';
    allSessions = nextSessions;
    sessionsById = new Map(allSessions.map((s) => [s.sessionId, s]));
    rebuildSpotlightPool();

    if (prevTopId !== allSessions[0].sessionId) {
      spotlightIndex = 0;
      renderHeroSpread();
      renderSpotlight();
    }
    renderGallery();
  }

  // ------------------------------------------------------------------------
  // Hero Editorial 3-Photo Spread
  // ------------------------------------------------------------------------
  function setImgWithFallback(imgEl, rawUrl, width, quality) {
    if (!imgEl || !rawUrl) return;
    imgEl.dataset.raw = rawUrl;
    imgEl.dataset.triedRaw = '0';
    imgEl.src = optImg(rawUrl, width, quality);
    imgEl.onerror = function () { window.__berkisahFallback(imgEl); };
  }

  function renderHeroSpread() {
    const unique = getUniqueEventSessions(allSessions, 4);
    const sMain = unique[0] || allSessions[0];
    const sTop = unique[1] || sMain;
    const sBottom = unique[2] || sMain;
    if (!sMain) return;

    const mainImg = document.getElementById('hero-img-main');
    const topImg = document.getElementById('hero-img-top');
    const bottomImg = document.getElementById('hero-img-bottom');

    setImgWithFallback(mainImg, sMain.compositeUrl, 760, 80);
    setImgWithFallback(topImg, (sTop.originalsUrls && sTop.originalsUrls[0]) || sTop.compositeUrl, 640, 78);
    setImgWithFallback(bottomImg, (sBottom.originalsUrls && sBottom.originalsUrls[0]) || sBottom.compositeUrl, 640, 78);

    const cardMain = document.getElementById('hero-card-main');
    const cardTop = document.getElementById('hero-card-top');
    const cardBottom = document.getElementById('hero-card-bottom');

    if (cardMain) cardMain.dataset.sessionId = sMain.sessionId;
    if (cardTop) cardTop.dataset.sessionId = sTop.sessionId;
    if (cardBottom) cardBottom.dataset.sessionId = sBottom.sessionId;

    const caption = document.getElementById('hero-spread-caption');
    if (caption) caption.textContent = `${sMain.eventName} & acara lainnya`;
  }

  function initHeroInteractions() {
    ['hero-card-main', 'hero-card-top', 'hero-card-bottom'].forEach((id, idx) => {
      const el = document.getElementById(id);
      if (!el) return;
      const tab = idx === 0 ? 'all' : 'original';
      el.addEventListener('click', () => {
        if (el.dataset.sessionId) openModal(el.dataset.sessionId, tab);
      });
      el.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && el.dataset.sessionId) {
          e.preventDefault();
          openModal(el.dataset.sessionId, tab);
        }
      });
    });
  }

  // ------------------------------------------------------------------------
  // Interactive Session Spotlight (4 Formats)
  // ------------------------------------------------------------------------
  function syncToggleIcon(paused) {
    const btn = document.getElementById('spot-video-toggle');
    if (!btn) return;
    btn.innerHTML = paused
      ? '<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>'
      : '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>';
  }

  function renderSpotlightOriginal(session) {
    const origImg = document.getElementById('spot-orig-img');
    const poseNav = document.getElementById('spot-pose-nav');
    if (!origImg || !poseNav) return;

    const origs = session.originalsUrls && session.originalsUrls.length ? session.originalsUrls : [session.compositeUrl];
    if (activePoseIndex >= origs.length) activePoseIndex = 0;

    setImgWithFallback(origImg, origs[activePoseIndex], 720, 80);

    poseNav.innerHTML = origs.slice(0, 4).map((_, idx) => `
      <button type="button" class="pose-link ${idx === activePoseIndex ? 'is-active' : ''}" data-pose="${idx}">
        Pose ${idx + 1}
      </button>
    `).join('');
  }

  function renderSpotlight() {
    const session = spotlightPool[spotlightIndex] || allSessions[0];
    if (!session) return;

    activePoseIndex = 0;

    const titleEl = document.getElementById('spotlight-event-title');
    if (titleEl) titleEl.textContent = session.eventName;

    // 1. Composite
    setImgWithFallback(document.getElementById('spot-composite-img'), session.compositeUrl, 780, 80);

    // 2. Live Photo
    const liveVideo = document.getElementById('spot-live-video');
    if (liveVideo && session.liveCompositeUrl) {
      liveVideo.poster = optImg(session.compositeUrl, 640, 74);
      if (liveVideo.src !== session.liveCompositeUrl) {
        liveVideo.src = session.liveCompositeUrl;
        liveVideo.load();
      }
      liveVideo.muted = true;
      liveVideo.playsInline = true;
      liveVideo.play().then(() => syncToggleIcon(false)).catch(() => syncToggleIcon(true));
    }

    // 3. GIF
    const gifImg = document.getElementById('spot-gif-img');
    if (gifImg && session.gifUrl) {
      gifImg.dataset.raw = session.gifUrl;
      gifImg.dataset.triedRaw = '0';
      gifImg.src = optGif(session.gifUrl, 540);
      gifImg.onerror = function () { window.__berkisahFallback(gifImg); };
    }

    // 4. Original
    renderSpotlightOriginal(session);
  }

  function initSpotlight() {
    const nextBtn = document.getElementById('btn-next-session');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (!spotlightPool.length) return;
        spotlightIndex = (spotlightIndex + 1) % spotlightPool.length;
        renderSpotlight();
      });
    }

    const poseNav = document.getElementById('spot-pose-nav');
    if (poseNav) {
      poseNav.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pose]');
        if (!btn) return;
        activePoseIndex = Number(btn.dataset.pose) || 0;
        const session = spotlightPool[spotlightIndex] || allSessions[0];
        if (session) renderSpotlightOriginal(session);
      });
    }

    const toggleBtn = document.getElementById('spot-video-toggle');
    const liveVideo = document.getElementById('spot-live-video');
    if (toggleBtn && liveVideo) {
      toggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (liveVideo.paused) {
          liveVideo.play().then(() => syncToggleIcon(false)).catch(() => {});
        } else {
          liveVideo.pause();
          syncToggleIcon(true);
        }
      });
    }

    const bindSpotModal = (id, tab) => {
      const el = document.getElementById(id);
      if (!el) return;
      const trigger = () => {
        const current = spotlightPool[spotlightIndex] || allSessions[0];
        if (current) openModal(current.sessionId, tab);
      };
      el.addEventListener('click', trigger);
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          trigger();
        }
      });
    };

    bindSpotModal('spot-open-composite', 'composite');
    bindSpotModal('spot-open-live', 'live');
    bindSpotModal('spot-open-gif', 'gif');
    bindSpotModal('spot-open-original', 'original');

    if ('IntersectionObserver' in window && liveVideo) {
      const section = document.getElementById('sesi');
      if (section) {
        const obs = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              liveVideo.play().then(() => syncToggleIcon(false)).catch(() => {});
            } else if (!liveVideo.paused) {
              liveVideo.pause();
              syncToggleIcon(true);
            }
          });
        }, { threshold: 0.05 });
        obs.observe(section);
      }
    }
  }

  // ------------------------------------------------------------------------
  // Curated Editorial Masonry Gallery
  // ------------------------------------------------------------------------
  function renderGallery() {
    const container = document.getElementById('editorial-gallery');
    if (!container) return;

    const filtered = allSessions.filter((s) => {
      if (activeCategory === 'all') return true;
      return classifyCategory(s.eventName) === activeCategory;
    });

    const curated = getUniqueEventSessions(filtered, 12);

    container.innerHTML = curated.map((session, idx) => {
      // Alternate portrait composite prints and candid DSLR landscape frames for true editorial masonry rhythm
      const useLandscape = idx % 3 === 1 && session.originalsUrls && session.originalsUrls.length > 0;
      const rawUrl = useLandscape ? session.originalsUrls[0] : session.compositeUrl;
      const frameClass = useLandscape ? 'gallery-entry-frame--landscape' : 'gallery-entry-frame--portrait';
      const imgSrc = optImg(rawUrl, useLandscape ? 620 : 540, 77);
      const dateText = fmtDate(session.timestamp);

      return `
        <article class="gallery-entry" data-gallery-session="${escapeHtml(session.sessionId)}" role="button" tabindex="0" aria-label="Buka sesi ${escapeHtml(session.eventName)}">
          <div class="gallery-entry-frame ${frameClass}">
            <img src="${escapeHtml(imgSrc)}" data-raw="${escapeHtml(rawUrl)}" alt="${escapeHtml(session.eventName)}" loading="lazy" onerror="window.__berkisahFallback(this)">
          </div>
          <div class="gallery-entry-meta">
            <span class="gallery-entry-title">${escapeHtml(session.eventName)}</span>
            <span class="gallery-entry-date">${escapeHtml(dateText)}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  function initGallery() {
    const tabs = document.querySelectorAll('.filter-tab[data-cat]');
    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        activeCategory = tab.dataset.cat || 'all';
        tabs.forEach((t) => {
          const isAct = t === tab;
          t.classList.toggle('is-active', isAct);
          t.setAttribute('aria-selected', String(isAct));
        });
        renderGallery();
      });
    });

    const gallery = document.getElementById('editorial-gallery');
    if (gallery) {
      gallery.addEventListener('click', (e) => {
        const card = e.target.closest('[data-gallery-session]');
        if (card) openModal(card.dataset.gallerySession, 'all');
      });
      gallery.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const card = e.target.closest('[data-gallery-session]');
          if (card) {
            e.preventDefault();
            openModal(card.dataset.gallerySession, 'all');
          }
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // Editorial Lightbox Modal
  // ------------------------------------------------------------------------
  function stopModalVideos() {
    const body = document.getElementById('modal-body');
    if (!body) return;
    body.querySelectorAll('video').forEach((v) => {
      try {
        v.pause();
        v.removeAttribute('src');
        v.load();
      } catch (_) {}
    });
  }

  function renderModalBody() {
    const session = sessionsById.get(modalSessionId);
    const body = document.getElementById('modal-body');
    if (!session || !body) return;

    stopModalVideos();

    document.querySelectorAll('[data-modal-tab]').forEach((btn) => {
      const key = btn.dataset.modalTab;
      if (key === 'live') btn.style.display = session.liveCompositeUrl ? '' : 'none';
      if (key === 'gif') btn.style.display = session.gifUrl ? '' : 'none';
      btn.classList.toggle('is-active', key === modalTab);
    });

    const origs = session.originalsUrls || [];

    if (modalTab === 'composite') {
      body.innerHTML = `
        <div class="modal-single-view">
          <img src="${escapeHtml(optImg(session.compositeUrl, 1200, 84))}" data-raw="${escapeHtml(session.compositeUrl)}" alt="${escapeHtml(session.eventName)}" onerror="window.__berkisahFallback(this)">
        </div>
      `;
      return;
    }

    if (modalTab === 'live' && session.liveCompositeUrl) {
      body.innerHTML = `
        <div class="modal-single-view">
          <video src="${escapeHtml(session.liveCompositeUrl)}" poster="${escapeHtml(optImg(session.compositeUrl, 760, 76))}" autoplay loop muted playsinline webkit-playsinline controls></video>
        </div>
      `;
      return;
    }

    if (modalTab === 'gif' && session.gifUrl) {
      body.innerHTML = `
        <div class="modal-single-view">
          <img src="${escapeHtml(optGif(session.gifUrl, 720))}" data-raw="${escapeHtml(session.gifUrl)}" alt="GIF ${escapeHtml(session.eventName)}" onerror="window.__berkisahFallback(this)">
        </div>
      `;
      return;
    }

    if (modalTab === 'original') {
      body.innerHTML = `
        <div class="modal-originals-row">
          ${origs.map((u, idx) => `
            <div class="modal-card">
              <div class="modal-card-media">
                <img src="${escapeHtml(optImg(u, 960, 82))}" data-raw="${escapeHtml(u)}" alt="Pose ${idx + 1}" onerror="window.__berkisahFallback(this)">
              </div>
              <span class="modal-card-label">Original . Pose ${idx + 1}</span>
            </div>
          `).join('')}
        </div>
      `;
      return;
    }

    // All Formats overview
    body.innerHTML = `
      <div class="modal-grid-all">
        <div class="modal-card">
          <div class="modal-card-media">
            <img src="${escapeHtml(optImg(session.compositeUrl, 860, 80))}" data-raw="${escapeHtml(session.compositeUrl)}" alt="Composite" onerror="window.__berkisahFallback(this)">
          </div>
          <span class="modal-card-label">Composite</span>
        </div>

        ${session.liveCompositeUrl ? `
          <div class="modal-card">
            <div class="modal-card-media">
              <video src="${escapeHtml(session.liveCompositeUrl)}" poster="${escapeHtml(optImg(session.compositeUrl, 640, 75))}" autoplay loop muted playsinline webkit-playsinline controls></video>
            </div>
            <span class="modal-card-label">Live Photo</span>
          </div>
        ` : ''}

        ${session.gifUrl ? `
          <div class="modal-card">
            <div class="modal-card-media">
              <img src="${escapeHtml(optGif(session.gifUrl, 600))}" data-raw="${escapeHtml(session.gifUrl)}" alt="GIF" onerror="window.__berkisahFallback(this)">
            </div>
            <span class="modal-card-label">GIF</span>
          </div>
        ` : ''}

        ${origs.length ? `
          <div class="modal-originals-row">
            ${origs.map((u, idx) => `
              <div class="modal-card">
                <div class="modal-card-media">
                  <img src="${escapeHtml(optImg(u, 640, 78))}" data-raw="${escapeHtml(u)}" alt="Original Pose ${idx + 1}" loading="lazy" onerror="window.__berkisahFallback(this)">
                </div>
                <span class="modal-card-label">Original . Pose ${idx + 1}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  }

  function openModal(sessionId, tab) {
    const session = sessionsById.get(sessionId);
    const overlay = document.getElementById('session-modal');
    if (!session || !overlay) return;

    modalSessionId = sessionId;
    modalTab = tab || 'all';
    if (modalTab === 'live' && !session.liveCompositeUrl) modalTab = 'all';
    if (modalTab === 'gif' && !session.gifUrl) modalTab = 'all';

    const titleEl = document.getElementById('modal-event-title');
    const dateEl = document.getElementById('modal-event-date');
    const waEl = document.getElementById('modal-wa-link');

    if (titleEl) titleEl.textContent = session.eventName;
    if (dateEl) dateEl.textContent = fmtDate(session.timestamp);
    if (waEl) {
      waEl.href = buildWaLink(
        `Halo Berkisah Photobooth, saya tertarik dengan konsep frame seperti di acara "${session.eventName}". Boleh info ketersediaan tanggal?`
      );
    }

    renderModalBody();
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const overlay = document.getElementById('session-modal');
    if (!overlay || !overlay.classList.contains('is-open')) return;
    stopModalVideos();
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function initModal() {
    const overlay = document.getElementById('session-modal');
    const closeBtn = document.getElementById('modal-close-btn');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (overlay) {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal();
      });
    }

    document.querySelectorAll('[data-modal-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        modalTab = btn.dataset.modalTab || 'all';
        renderModalBody();
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeMenu();
      }
    });
  }

  // ------------------------------------------------------------------------
  // Mobile Navigation Sheet
  // ------------------------------------------------------------------------
  function openMenu() {
    const nav = document.getElementById('mobile-nav');
    const btn = document.getElementById('menu-open');
    if (!nav) return;
    nav.classList.add('is-open');
    nav.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    const nav = document.getElementById('mobile-nav');
    const btn = document.getElementById('menu-open');
    if (!nav) return;
    nav.classList.remove('is-open');
    nav.setAttribute('aria-hidden', 'true');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function initMobileMenu() {
    const openBtn = document.getElementById('menu-open');
    const closeBtn = document.getElementById('menu-close');
    const backdrop = document.getElementById('mobile-nav-backdrop');

    if (openBtn) openBtn.addEventListener('click', openMenu);
    if (closeBtn) closeBtn.addEventListener('click', closeMenu);
    if (backdrop) backdrop.addEventListener('click', closeMenu);
    document.querySelectorAll('.mobile-nav-link').forEach((a) => a.addEventListener('click', closeMenu));
  }

  // ------------------------------------------------------------------------
  // Bootstrap
  // ------------------------------------------------------------------------
  rebuildSpotlightPool();
  renderHeroSpread();
  renderSpotlight();
  renderGallery();

  initHeroInteractions();
  initSpotlight();
  initGallery();
  initModal();
  initMobileMenu();

  syncFromDisplay();
})();
