/* ==========================================================================
   Berkisah Photobooth — Live Display Photo Showcase & 4-Output Studio JS
   Pulls real sessions from Berkisah Display (Supabase + Cloudflare R2)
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
    const w = width || 480;
    const q = quality || 76;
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
  // Instant Seed from Real Display Sessions (0ms first render, auto-updated)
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

  let allSessions = [...INITIAL_SESSIONS];
  let sessionsById = new Map(allSessions.map((s) => [s.sessionId, s]));
  let activeStudioSessionId = INITIAL_SESSIONS[0].sessionId;
  let activePoseIndex = 0;

  // Gallery state
  let galleryViewMode = 'composite'; // 'composite' | 'live' | 'gif' | 'original'
  let galleryCategory = 'all'; // 'all' | 'wedding' | 'corporate' | 'party'
  let galleryVisibleLimit = 12;
  let galleryVideoObserver = null;

  // Lightbox state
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

  function applyNewSessions(sessions, totalCount) {
    const prevFirstId = allSessions[0] ? allSessions[0].sessionId : '';
    allSessions = sessions;
    sessionsById = new Map(allSessions.map((s) => [s.sessionId, s]));

    const totalEl = document.getElementById('total-display-count');
    if (totalEl) totalEl.textContent = String(totalCount);

    renderStudioEventStrip();
    if (!sessionsById.has(activeStudioSessionId) || prevFirstId !== allSessions[0].sessionId) {
      const fullFeatured = getFullFeaturedSessions();
      if (fullFeatured[0]) {
        selectStudioSession(fullFeatured[0].sessionId);
      }
    }
    renderHeroMarquee();
    renderGalleryGrid();
  }

  function getFullFeaturedSessions() {
    return allSessions.filter(
      (s) => s.compositeUrl && s.liveCompositeUrl && s.gifUrl && s.originalsUrls && s.originalsUrls.length > 0
    );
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

  // ------------------------------------------------------------------------
  // 1. Hero Single-Row Frameless Filmstrip
  //    Randomized mix of Composite, Live Photo, GIF, and Original DSLR
  // ------------------------------------------------------------------------
  const FORMAT_LABELS = {
    composite: 'Composite Frame',
    live: 'Live Photo',
    gif: 'Animasi GIF',
    original: 'Original DSLR'
  };

  let heroVideoObserver = null;

  function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function resolveHeroFormat(session, preferredFormat) {
    const hasOrig = Boolean(session.originalsUrls && session.originalsUrls.length > 0);
    const hasLive = Boolean(session.liveCompositeUrl);
    const hasGif = Boolean(session.gifUrl);

    if (preferredFormat === 'live' && hasLive) return 'live';
    if (preferredFormat === 'gif' && hasGif) return 'gif';
    if (preferredFormat === 'original' && hasOrig) return 'original';
    if (preferredFormat === 'composite') return 'composite';

    const available = ['composite'];
    if (hasLive) available.push('live');
    if (hasGif) available.push('gif');
    if (hasOrig) available.push('original');
    return available[Math.floor(Math.random() * available.length)];
  }

  function createFilmstripItemHtml(session, idx, preferredFormat) {
    const format = resolveHeroFormat(session, preferredFormat);
    const formatLabel = FORMAT_LABELS[format];
    let mediaUrl = session.compositeUrl;
    let mediaHtml = '';

    if (format === 'live') {
      mediaUrl = session.liveCompositeUrl;
      const poster = optImg(session.compositeUrl, 520, 76);
      mediaHtml = `<video data-src="${escapeHtml(mediaUrl)}" poster="${escapeHtml(poster)}" autoplay loop muted playsinline webkit-playsinline preload="metadata"></video>`;
    } else if (format === 'gif') {
      mediaUrl = session.gifUrl;
      const gifSrc = optGif(mediaUrl, 520);
      mediaHtml = `<img src="${escapeHtml(gifSrc)}" data-raw="${escapeHtml(mediaUrl)}" alt="${escapeHtml(session.eventName)} — Animasi GIF Berkisah Photobooth" loading="${idx < 6 ? 'eager' : 'lazy'}" onerror="window.__berkisahImgFallback(this)">`;
    } else if (format === 'original') {
      const origs = session.originalsUrls || [];
      mediaUrl = origs[Math.floor(Math.random() * origs.length)] || session.compositeUrl;
      const origSrc = optImg(mediaUrl, 600, 80);
      mediaHtml = `<img src="${escapeHtml(origSrc)}" data-raw="${escapeHtml(mediaUrl)}" alt="${escapeHtml(session.eventName)} — Original DSLR Berkisah Photobooth" loading="${idx < 6 ? 'eager' : 'lazy'}" onerror="window.__berkisahImgFallback(this)">`;
    } else {
      mediaUrl = session.compositeUrl;
      const compSrc = optImg(mediaUrl, 520, 80);
      mediaHtml = `<img src="${escapeHtml(compSrc)}" data-raw="${escapeHtml(mediaUrl)}" alt="${escapeHtml(session.eventName)} — Composite Frame Berkisah Photobooth" loading="${idx < 6 ? 'eager' : 'lazy'}" onerror="window.__berkisahImgFallback(this)">`;
    }

    return `
      <div class="filmstrip-item" data-open-session="${escapeHtml(session.sessionId)}" data-open-tab="${format}" data-media-url="${escapeHtml(mediaUrl)}" data-poster-url="${escapeHtml(session.compositeUrl)}" data-title="${escapeHtml(session.eventName)}" data-format-label="${escapeHtml(formatLabel)}" role="button" tabindex="0" aria-label="Lihat ${formatLabel} ${escapeHtml(session.eventName)}">
        ${mediaHtml}
        <div class="filmstrip-overlay">
          <span class="filmstrip-overlay-title">${escapeHtml(session.eventName)}</span>
          <span class="filmstrip-overlay-format">${formatLabel}</span>
        </div>
      </div>
    `;
  }

  function setupHeroVideoPlayback() {
    if (heroVideoObserver) {
      heroVideoObserver.disconnect();
      heroVideoObserver = null;
    }
    const videos = document.querySelectorAll('.hero-filmstrip-wrap video[data-src]');
    if (!videos.length) return;

    if (!('IntersectionObserver' in window)) {
      videos.forEach((v) => {
        if (!v.src && v.dataset.src) {
          v.src = v.dataset.src;
          v.load();
        }
        v.play().catch(() => {});
      });
      return;
    }

    heroVideoObserver = new IntersectionObserver((entries) => {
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
    }, { rootMargin: '160px', threshold: 0.05 });

    videos.forEach((v) => heroVideoObserver.observe(v));
  }

  function buildRandomizedFormatCycle(count) {
    const base = ['composite', 'live', 'gif', 'original'];
    const seq = [];
    while (seq.length < count) {
      seq.push(...shuffleArray(base));
    }
    return seq.slice(0, count);
  }

  function renderHeroMarquee() {
    const row = document.getElementById('hero-filmstrip');
    if (!row) return;

    const pool = shuffleArray(getDiverseSessions(allSessions, 16)).slice(0, 12);
    const formats = buildRandomizedFormatCycle(pool.length);
    const trackHtml = pool.map((s, i) => createFilmstripItemHtml(s, i, formats[i])).join('');

    row.innerHTML = `<div class="filmstrip-track">${trackHtml}</div><div class="filmstrip-track" aria-hidden="true">${trackHtml}</div>`;
    setupHeroVideoPlayback();
  }

  // ------------------------------------------------------------------------
  // 2. Interactive 4-Output Studio Stage
  // ------------------------------------------------------------------------
  function renderStudioEventStrip() {
    const strip = document.getElementById('studio-event-strip');
    if (!strip) return;

    const pool = getDiverseSessions(getFullFeaturedSessions(), 12);
    strip.innerHTML = pool.map((s) => {
      const active = s.sessionId === activeStudioSessionId ? 'is-active' : '';
      const thumb = optImg(s.originalsUrls[0] || s.compositeUrl, 96, 70);
      return `
        <button type="button" class="event-pill-btn ${active}" data-studio-session="${escapeHtml(s.sessionId)}" role="tab" aria-selected="${active ? 'true' : 'false'}">
          <img class="event-pill-thumb" src="${escapeHtml(thumb)}" data-raw="${escapeHtml(s.originalsUrls[0] || s.compositeUrl)}" alt="" aria-hidden="true" loading="lazy" onerror="window.__berkisahImgFallback(this)">
          <span class="event-pill-name">${escapeHtml(s.eventName)}</span>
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
    origImg.src = optImg(activeRaw, 740, 80);
    origImg.onerror = function () { window.__berkisahImgFallback(origImg); };
    if (origBadge) origBadge.textContent = `Pose ${activePoseIndex + 1} dari ${origs.length}`;

    bar.innerHTML = origs.slice(0, 5).map((u, idx) => `
      <button type="button" class="pose-thumb-btn ${idx === activePoseIndex ? 'is-active' : ''}" data-pose-idx="${idx}" aria-label="Lihat Pose ${idx + 1}">
        <img src="${escapeHtml(optImg(u, 140, 70))}" data-raw="${escapeHtml(u)}" alt="Pose ${idx + 1}" loading="lazy" onerror="window.__berkisahImgFallback(this)">
      </button>
    `).join('') + `<span class="pose-count-label">Canon DSLR</span>`;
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

    // 1. Composite
    const compImg = document.getElementById('studio-composite-img');
    if (compImg && session.compositeUrl) {
      compImg.dataset.raw = session.compositeUrl;
      compImg.dataset.triedRaw = '0';
      compImg.alt = `${session.eventName} — Composite Frame Berkisah Photobooth`;
      compImg.src = optImg(session.compositeUrl, 780, 80);
      compImg.onerror = function () { window.__berkisahImgFallback(compImg); };
    }

    // 2. Live Photo Video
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

    // 3. Animated GIF
    const gifImg = document.getElementById('studio-gif-img');
    if (gifImg && session.gifUrl) {
      gifImg.dataset.raw = session.gifUrl;
      gifImg.dataset.triedRaw = '0';
      gifImg.alt = `${session.eventName} — Animasi GIF Berkisah Photobooth`;
      gifImg.src = optGif(session.gifUrl, 540);
      gifImg.onerror = function () { window.__berkisahImgFallback(gifImg); };
    }

    // 4. Original DSLR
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
        document.querySelectorAll('.output-card[data-card-kind]').forEach((card) => {
          card.classList.toggle('is-mob-hidden', kind !== 'all' && card.dataset.cardKind !== kind);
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
              syncVideoToggleIcon(true);
            }
          });
        }, { threshold: 0.05 });
        obs.observe(studioSection);
      }
    }
  }

  // ------------------------------------------------------------------------
  // 3. Galeri Momen Pilihan (#galeri)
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
        indicatorHtml = '<span class="card-quiet-indicator"><span class="mode-live-dot"></span>Live</span>';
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
        <article class="gallery-card" data-open-session="${escapeHtml(s.sessionId)}" data-open-tab="${openTab}" role="button" tabindex="0" aria-label="Buka sesi ${escapeHtml(s.eventName)}">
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
      loadMoreBtn.textContent = `Muat Lebih Banyak Foto (+${Math.min(12, remaining)})`;
    }

    setupGalleryVideoObserver();
    observeRevealBatch(grid.querySelectorAll('.gallery-card'), 50);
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
        document.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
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

    document.querySelectorAll('[data-jump-mode]').forEach((chip) => {
      chip.addEventListener('click', () => {
        const mode = chip.dataset.jumpMode || 'composite';
        setGalleryViewMode(mode);
        const gal = document.getElementById('galeri');
        if (gal) gal.scrollIntoView({ behavior: 'smooth' });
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
  // 4. Fullscreen 4-Format Session Lightbox Modal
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
      const src = optImg(session.compositeUrl, 1200, 84);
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
        <div class="lb-origs-strip" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;">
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

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeLightbox();
        closeDrawer();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 5. Mobile Drawer
  // ------------------------------------------------------------------------
  function openDrawer() {
    const d = document.getElementById('mobile-drawer');
    if (!d) return;
    d.classList.add('is-open');
    d.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const d = document.getElementById('mobile-drawer');
    if (!d) return;
    d.classList.remove('is-open');
    d.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function initDrawer() {
    const openBtn = document.getElementById('mobile-menu-open');
    const closeBtn = document.getElementById('mobile-menu-close');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    document.querySelectorAll('.drawer-link').forEach((a) => a.addEventListener('click', closeDrawer));
  }

  // ------------------------------------------------------------------------
  // 6. Navbar Scroll Shadow & Floating WhatsApp Visibility (after Hero)
  // ------------------------------------------------------------------------
  function initScrollState() {
    const header = document.getElementById('top');
    const hero = document.getElementById('hero');
    const waFloat = document.querySelector('.wa-float');

    const update = () => {
      if (header) {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      }
      if (waFloat && hero) {
        const pastHero = hero.getBoundingClientRect().bottom <= 100;
        waFloat.classList.toggle('is-visible', pastHero);
      }
    };

    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  function initFilmstripHoverPopup() {
    const strip = document.getElementById('hero-filmstrip');
    if (!strip || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    const popup = document.createElement('div');
    popup.className = 'filmstrip-hover-popup';
    popup.id = 'filmstrip-hover-popup';
    popup.setAttribute('aria-hidden', 'true');
    popup.innerHTML = `
      <div class="filmstrip-hover-media"></div>
      <div class="filmstrip-hover-meta">
        <span class="filmstrip-hover-title"></span>
        <span class="filmstrip-hover-format"></span>
      </div>
    `;
    document.body.appendChild(popup);

    const mediaBox = popup.querySelector('.filmstrip-hover-media');
    const titleEl = popup.querySelector('.filmstrip-hover-title');
    const formatEl = popup.querySelector('.filmstrip-hover-format');
    let currentHovered = null;

    function hidePopup() {
      currentHovered = null;
      popup.classList.remove('is-open');
      const vid = mediaBox.querySelector('video');
      if (vid) {
        try {
          vid.pause();
          vid.removeAttribute('src');
          vid.load();
        } catch (_) {}
      }
    }

    function showPopup(item) {
      const rect = item.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const format = item.dataset.openTab || 'composite';
      const mediaUrl = item.dataset.mediaUrl || '';
      const posterUrl = item.dataset.posterUrl || '';
      const title = item.dataset.title || '';
      const formatLabel = item.dataset.formatLabel || '';
      if (!mediaUrl) return;

      const ratio = rect.width / rect.height;
      const isPortrait = ratio < 0.95;

      let mediaW = isPortrait ? Math.round(460 * ratio) : 500;
      let mediaH = isPortrait ? 460 : Math.round(500 / ratio);

      const maxAvailW = Math.min(540, window.innerWidth - 40);
      const maxAvailH = Math.min(500, window.innerHeight - 90);

      if (mediaW > maxAvailW) {
        mediaW = maxAvailW;
        mediaH = Math.round(mediaW / ratio);
      }
      if (mediaH > maxAvailH) {
        mediaH = maxAvailH;
        mediaW = Math.round(mediaH * ratio);
      }

      const cardW = mediaW + 16;
      const cardH = mediaH + 50;

      const cx = Math.max(cardW / 2 + 16, Math.min(window.innerWidth - cardW / 2 - 16, rect.left + rect.width / 2));
      const preferredCy = rect.top + rect.height / 2 - 48;
      const cy = Math.max(cardH / 2 + 16, Math.min(window.innerHeight - cardH / 2 - 16, preferredCy));

      popup.style.width = `${cardW}px`;
      popup.style.height = `${cardH}px`;
      popup.style.left = `${cx}px`;
      popup.style.top = `${cy}px`;

      titleEl.textContent = title;
      formatEl.textContent = formatLabel;

      const sourceImg = item.querySelector('img');
      const sourceVid = item.querySelector('video');
      const oldVid = mediaBox.querySelector('video');
      if (oldVid) {
        try { oldVid.pause(); } catch (_) {}
      }

      if (format === 'live') {
        const cachedPoster = (sourceVid && sourceVid.poster) || optImg(posterUrl, 520, 76);
        const cachedVidSrc = (sourceVid && (sourceVid.currentSrc || sourceVid.src)) || mediaUrl;
        const startTime = sourceVid && Number.isFinite(sourceVid.currentTime) ? sourceVid.currentTime : 0;
        mediaBox.innerHTML = `
          <img class="filmstrip-hover-poster" src="${escapeHtml(cachedPoster)}" alt="${escapeHtml(title)}">
          <video src="${escapeHtml(cachedVidSrc)}" poster="${escapeHtml(cachedPoster)}" autoplay loop muted playsinline webkit-playsinline></video>
        `;
        const popupVid = mediaBox.querySelector('video');
        if (popupVid && startTime > 0) {
          popupVid.addEventListener('loadedmetadata', () => {
            try { popupVid.currentTime = startTime; } catch (_) {}
          }, { once: true });
        }
      } else {
        const fallbackSrc = format === 'gif' ? optGif(mediaUrl, 520) : optImg(mediaUrl, 560, 80);
        const cachedImgSrc = (sourceImg && (sourceImg.currentSrc || sourceImg.src)) || fallbackSrc;
        mediaBox.innerHTML = `<img src="${escapeHtml(cachedImgSrc)}" data-raw="${escapeHtml(mediaUrl)}" alt="${escapeHtml(title)}" onerror="window.__berkisahImgFallback(this)">`;
      }

      popup.classList.add('is-open');
    }

    strip.addEventListener('mouseover', (e) => {
      const item = e.target.closest('.filmstrip-item');
      if (!item || item === currentHovered) return;
      currentHovered = item;
      showPopup(item);
    });

    strip.addEventListener('mouseout', (e) => {
      if (!currentHovered) return;
      const related = e.relatedTarget;
      if (related && currentHovered.contains(related)) return;
      const nextItem = related && related.closest ? related.closest('.filmstrip-item') : null;
      if (nextItem) {
        currentHovered = nextItem;
        showPopup(nextItem);
        return;
      }
      hidePopup();
    });

    strip.addEventListener('click', hidePopup);
    window.addEventListener('scroll', hidePopup, { passive: true });
  }

  // ------------------------------------------------------------------------
  // 8. Simple Editorial Scroll Reveal
  // ------------------------------------------------------------------------
  let revealObserver = null;
  const prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function markElementRevealed(el) {
    if (!el || el.classList.contains('is-revealed')) return;
    const delayMs = parseInt(el.dataset.revealDelay || '0', 10) || 0;
    el.classList.add('is-revealed');
    window.setTimeout(() => {
      el.classList.add('is-settled');
    }, delayMs + 600);
  }

  function observeRevealBatch(elements, stepMs = 60, maxStagger = 6) {
    const list = Array.from(elements || []);
    if (!list.length) return;

    if (!revealObserver) {
      list.forEach((el) => el.classList.add('is-revealed', 'is-settled'));
      return;
    }

    list.forEach((el, idx) => {
      if (el.classList.contains('is-revealed')) return;
      const delay = (idx % maxStagger) * stepMs;
      el.dataset.revealDelay = String(delay);
      el.style.setProperty('--reveal-delay', `${delay}ms`);
      el.classList.add('reveal-item');

      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.94) {
        requestAnimationFrame(() => markElementRevealed(el));
      } else {
        revealObserver.observe(el);
      }
    });
  }

  function revealAboveOrInView() {
    if (!revealObserver) return;
    const cutoff = window.innerHeight * 0.96;
    document.querySelectorAll('.reveal-item:not(.is-revealed)').forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top <= cutoff) {
        markElementRevealed(el);
        revealObserver.unobserve(el);
      }
    });
  }

  function initScrollReveal() {
    if (prefersReducedMotion || !('IntersectionObserver' in window)) return;

    document.documentElement.classList.add('has-reveal');
    revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        markElementRevealed(entry.target);
        revealObserver.unobserve(entry.target);
      });
    }, {
      threshold: 0.05,
      rootMargin: '0px 0px -20px 0px'
    });

    let scrollRaf = 0;
    window.addEventListener('scroll', () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        revealAboveOrInView();
      });
    }, { passive: true });

    observeRevealBatch(document.querySelectorAll('#studio .studio-top, #studio .event-selector-strip, #studio .studio-mobile-tabs, #studio .studio-bottom-bar'), 55, 4);
    observeRevealBatch(document.querySelectorAll('#studio .output-card'), 70, 4);
    observeRevealBatch(document.querySelectorAll('#galeri .gallery-head, #galeri .gallery-toolbar, #galeri .gallery-actions-bottom'), 55, 3);
    observeRevealBatch(document.querySelectorAll('#kualitas .spec-card'), 70, 4);
    observeRevealBatch(document.querySelectorAll('.site-footer .footer-grid > *, .site-footer .footer-bottom'), 65, 5);
  }

  // ------------------------------------------------------------------------
  // Bootstrap
  // ------------------------------------------------------------------------
  initScrollReveal();
  renderHeroMarquee();
  renderStudioEventStrip();
  selectStudioSession(activeStudioSessionId);
  renderGalleryGrid();
  initStudioControls();
  initGalleryControls();
  initLightbox();
  initDrawer();
  initScrollState();
  initFilmstripHoverPopup();

  fetchLiveDisplaySessions();
})();
