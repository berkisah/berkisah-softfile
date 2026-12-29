/* ==========================================================================
   Berkisah Photobooth — Landing Page Interactions
   ========================================================================== */

(function () {
  'use strict';

  const WA_NUMBER = '62895622679939';

  function buildWaLink(message) {
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  // ------------------------------------------------------------------------
  // 1. Hero Collage Marquee Strips
  // ------------------------------------------------------------------------
  const HERO_STRIPS = [
    { theme: 'maroon', tilt: 'l', label: 'MAROON VELVET', year: '2X6', palette: ['#9E4754', '#C4A265', '#7A2431'] },
    { theme: 'news', tilt: 'r', label: 'WEDDING TIMES', year: 'NEWS', palette: ['#D6C7B2', '#B7A48C', '#8C7861'] },
    { theme: 'cream', tilt: 'l', label: 'BEIGE EDITORIAL', year: '4R', palette: ['#5C1A24', '#9E4754', '#C4A265'], grid: 2 },
    { theme: 'dark', tilt: 'r', label: 'MIDNIGHT LUXE', year: '2X6', palette: ['#7A2431', '#C4A265', '#5C1A24'] },
    { theme: 'cream', tilt: 'l', label: 'IVORY BOTANICAL', year: '2X6', palette: ['#C4A265', '#9E4754', '#D8C7B2'] },
    { theme: 'maroon', tilt: 'r', label: 'CLASSIC OXBLOOD', year: '4R', palette: ['#EFE5D6', '#C4A265', '#9E4754'], grid: 2 },
    { theme: 'news', tilt: 'l', label: 'VINTAGE FILM', year: '35MM', palette: ['#6B4F4B', '#9E4754', '#C4A265'] },
    { theme: 'cream', tilt: 'r', label: 'CAMPUS EXPO', year: '2X6', palette: ['#5C1A24', '#C4A265', '#7A2431'] }
  ];

  function createStripMarkup(item) {
    const themeClass = item.theme === 'maroon'
      ? 'strip-card--maroon'
      : item.theme === 'news'
        ? 'strip-card--news'
        : item.theme === 'dark'
          ? 'strip-card--dark'
          : '';
    const tiltClass = item.tilt === 'l' ? 'strip-card--tilted-l' : 'strip-card--tilted-r';
    const isGrid2 = item.grid === 2;
    const framesClass = isGrid2 ? 'strip-frames--2' : 'strip-frames--3';
    const colors = isGrid2 ? [...item.palette, item.palette[0]] : item.palette;

    const slotsHtml = colors.map((bg, idx) => `
      <div class="strip-slot" style="background: linear-gradient(145deg, ${bg}, rgba(43,20,24,0.85));">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="rgba(250,244,235,0.72)" stroke-width="1.5" aria-hidden="true">
          ${idx % 2 === 0
            ? '<circle cx="9" cy="9" r="3"/><circle cx="15.5" cy="9.5" r="2.5"/><path d="M4 20a5 5 0 0 1 10 0"/><path d="M12 20a4.5 4.5 0 0 1 8 0"/>'
            : '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>'}
        </svg>
      </div>
    `).join('');

    return `
      <div class="strip-card ${themeClass} ${tiltClass}">
        <div class="strip-frames ${framesClass}">${slotsHtml}</div>
        <div class="strip-card-foot">
          <span>${item.label}</span>
          <span>${item.year}</span>
        </div>
      </div>
    `;
  }

  function renderHeroCollage() {
    const row1 = document.getElementById('hero-row-1');
    const row2 = document.getElementById('hero-row-2');
    if (!row1 || !row2) return;

    const track1 = HERO_STRIPS.map(createStripMarkup).join('');
    const track2 = [...HERO_STRIPS].reverse().map(createStripMarkup).join('');
    row1.innerHTML = `<div class="hero-marquee-track">${track1}</div><div class="hero-marquee-track">${track1}</div>`;
    row2.innerHTML = `<div class="hero-marquee-track">${track2}</div><div class="hero-marquee-track">${track2}</div>`;
  }

  // ------------------------------------------------------------------------
  // 2. Section 9 — Popular Frame Templates & Filter
  // ------------------------------------------------------------------------
  const TEMPLATES = [
    {
      name: 'Maroon Velvet Strip',
      category: 'Wedding',
      layout: '2x6 Photostrip · 3 Pose',
      bg: '#5C1A24',
      text: '#FAF4EB',
      accent: '#C4A265',
      slots: 3,
      desc: 'Bingkai beludru deep maroon dengan tipografi serif emas untuk resepsi wedding elegan.'
    },
    {
      name: 'The Wedding Times',
      category: 'Newspaper',
      layout: '4R Postcard · Editorial',
      bg: '#F2ECE1',
      text: '#2B1418',
      accent: '#6B4F4B',
      slots: 2,
      desc: 'Desain koran vintage ikonik lengkap dengan tajuk tanggal pernikahan dan cerita singkat pasangan.'
    },
    {
      name: 'Beige Minimalist Frame',
      category: 'Modern',
      layout: '2x6 Photostrip · 3 Pose',
      bg: '#FAF4EB',
      text: '#5C1A24',
      accent: '#D8C7B2',
      slots: 3,
      desc: 'Tata letak bersih bernuansa ivory-taupe dengan whitespace lega yang menonjolkan ekspresi tamu.'
    },
    {
      name: 'Warm Vintage Film',
      category: 'Vintage',
      layout: '2x6 Film Roll · 3 Pose',
      bg: '#3D2722',
      text: '#FAF4EB',
      accent: '#C4A265',
      slots: 3,
      desc: 'Bingkai bernuansa roll film analog 35mm hangat untuk suasana pesta malam dan acara komunitas.'
    },
    {
      name: 'Monogram Editorial 4R',
      category: 'Classic',
      layout: '4R Postcard · 4 Pose',
      bg: '#EFE5D6',
      text: '#3D0F16',
      accent: '#5C1A24',
      slots: 4,
      desc: 'Komposisi kolase 4 pose dengan monogram inisial pengantin atau logo perusahaan di bagian bawah.'
    },
    {
      name: 'Ivory Arch Botanical',
      category: 'Floral',
      layout: '2x6 Photostrip · 3 Pose',
      bg: '#FDF9F3',
      text: '#5C1A24',
      accent: '#9E4754',
      slots: 3,
      desc: 'Siluet lengkung arch lembut berpadu ornamen daun botani yang romantis untuk garden party.'
    },
    {
      name: 'Midnight Dark Edition',
      category: 'Modern',
      layout: '4R Postcard · Dark Luxe',
      bg: '#221114',
      text: '#FAF4EB',
      accent: '#C4A265',
      slots: 2,
      desc: 'Kontras gelap mewah dengan aksen champagne tipis, favorit untuk gala dinner dan corporate night.'
    },
    {
      name: 'Playful Birthday Pop',
      category: 'Cute',
      layout: '2x6 Photostrip · 3 Pose',
      bg: '#F8E6E0',
      text: '#5C1A24',
      accent: '#9E4754',
      slots: 3,
      desc: 'Nuansa ceria dengan detail tipografi playful untuk ulang tahun, bridal shower, dan acara kampus.'
    }
  ];

  function buildTemplateArtwork(tpl) {
    const slotCount = tpl.slots;
    const isGrid = slotCount === 4;
    const gridStyle = isGrid
      ? 'display:grid;grid-template-columns:1fr 1fr;gap:6px;flex:1;'
      : 'display:grid;grid-template-rows:repeat(' + slotCount + ',1fr);gap:6px;flex:1;';

    const slots = Array.from({ length: slotCount }, (_, i) => `
      <div style="border-radius:5px;background:linear-gradient(145deg, ${tpl.accent}55, ${tpl.text}22);border:1px solid ${tpl.accent}44;display:flex;align-items:center;justify-content:center;">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${tpl.text}" stroke-opacity="0.55" stroke-width="1.6">
          <circle cx="12" cy="8.5" r="3.2"/><path d="M5.5 19.5a6.5 6.5 0 0 1 13 0"/>
        </svg>
      </div>
    `).join('');

    return `
      <div class="template-artwork" style="background:${tpl.bg};color:${tpl.text};border:1px solid ${tpl.accent}55;">
        <div style="font-size:7px;letter-spacing:0.12em;text-transform:uppercase;text-align:center;opacity:0.8;margin-bottom:6px;font-weight:700;">
          ${tpl.category === 'Newspaper' ? 'THE WEDDING TIMES' : 'BERKISAH EDITION'}
        </div>
        <div style="${gridStyle}">${slots}</div>
        <div style="margin-top:7px;text-align:center;font-family:var(--font-display);font-size:0.75rem;font-weight:700;letter-spacing:0.02em;">
          ${tpl.name.split(' ')[0]} · 2026
        </div>
      </div>
    `;
  }

  function renderTemplates(filter) {
    const grid = document.getElementById('template-grid');
    if (!grid) return;

    grid.innerHTML = TEMPLATES.map((tpl, idx) => {
      const hidden = filter !== 'all' && tpl.category !== filter ? 'is-hidden' : '';
      return `
        <article class="template-card ${hidden}" data-template-index="${idx}" tabindex="0" role="button" aria-label="Pratinjau ${tpl.name}">
          <div class="template-preview">${buildTemplateArtwork(tpl)}</div>
          <div class="template-meta">
            <span class="template-name">${tpl.name}</span>
            <span class="template-cat">${tpl.category}</span>
          </div>
        </article>
      `;
    }).join('');
  }

  function initTemplateFilters() {
    const filterButtons = document.querySelectorAll('.filter-pill');
    const grid = document.getElementById('template-grid');

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderTemplates(btn.dataset.filter || 'all');
      });
    });

    if (grid) {
      grid.addEventListener('click', (e) => {
        const card = e.target.closest('.template-card');
        if (!card) return;
        openTemplateModal(Number(card.dataset.templateIndex));
      });
      grid.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          const card = e.target.closest('.template-card');
          if (!card) return;
          e.preventDefault();
          openTemplateModal(Number(card.dataset.templateIndex));
        }
      });
    }
  }

  // ------------------------------------------------------------------------
  // 3. Section 10 — Testimonials Marquee
  // ------------------------------------------------------------------------
  const REVIEWS = [
    {
      quote: '“Tamu wedding kami senang sekali karena cetakannya rapi dan scan QR-nya cepat untuk ambil foto sekaligus GIF.”',
      name: 'Nadia & Bagas',
      role: 'Wedding Couple · Semarang',
      initials: 'NB'
    },
    {
      quote: '“Warna frame custom-nya pas sekali dengan dekorasi resepsi kami yang serba maroon dan cream. Operatornya juga ramah dan sigap.”',
      name: 'Raras Pertiwi',
      role: 'Wedding Organizer',
      initials: 'RP'
    },
    {
      quote: '“Manajemen antrean di acara expo kampus jadi lancar, layar display jelas, dan softfile langsung rapi dalam satu galeri.”',
      name: 'Dimas Prakoso',
      role: 'Panitia Event Kampus',
      initials: 'DP'
    },
    {
      quote: '“Hasil lampunya terang merata tapi tetap natural di wajah. Acara gathering kantor terasa jauh lebih hidup.”',
      name: 'Sinta Wijaya',
      role: 'Corporate Event Host',
      initials: 'SW'
    },
    {
      quote: '“Suka banget ada fitur Live Photo & Boomerang di link QR-nya! Tidak perlu download aplikasi tambahan sama sekali.”',
      name: 'Aulia & Fajar',
      role: 'Intimate Engagement · Jogja',
      initials: 'AF'
    },
    {
      quote: '“Tim datang tepat waktu, setup ringkas dan estetik, hasil cetak Epson-nya tajam banget untuk kenang-kenangan tamu.”',
      name: 'Hendra Kusuma',
      role: 'Birthday & Private Party',
      initials: 'HK'
    }
  ];

  function createReviewCard(item) {
    const stars = Array.from({ length: 5 }, () =>
      '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>'
    ).join('');

    return `
      <article class="review-card">
        <div class="stars-row" aria-label="Rating 5 dari 5">${stars}</div>
        <p class="review-quote">${item.quote}</p>
        <div class="reviewer">
          <div class="reviewer-avatar" aria-hidden="true">${item.initials}</div>
          <div>
            <div class="reviewer-name">${item.name}</div>
            <div class="reviewer-role">${item.role}</div>
          </div>
        </div>
      </article>
    `;
  }

  function renderReviews() {
    const row1 = document.getElementById('reviews-row-1');
    const row2 = document.getElementById('reviews-row-2');
    if (!row1 || !row2) return;

    const html1 = REVIEWS.map(createReviewCard).join('');
    const html2 = [...REVIEWS].reverse().map(createReviewCard).join('');
    row1.innerHTML = html1 + html1;
    row2.innerHTML = html2 + html2;
  }

  // ------------------------------------------------------------------------
  // 4. Section 6 — Interactive Pricing Switcher
  // ------------------------------------------------------------------------
  const PRICING_MATRIX = {
    'open-air': {
      label: 'Event Booth (Open Air)',
      '2h': { essential: 'Rp1.800.000', signature: 'Rp2.200.000', note: '/ 2 jam' },
      '3h': { essential: 'Rp2.150.000', signature: 'Rp2.500.000', note: '/ 3 jam' },
      '4h': { essential: 'Rp2.500.000', signature: 'Rp2.900.000', note: '/ 4 jam+' }
    },
    'wooden': {
      label: 'Enclosed Wooden Booth',
      '2h': { essential: 'Rp2.300.000', signature: 'Rp2.750.000', note: '/ 2 jam' },
      '3h': { essential: 'Rp2.650.000', signature: 'Rp3.100.000', note: '/ 3 jam' },
      '4h': { essential: 'Rp3.000.000', signature: 'Rp3.500.000', note: '/ 4 jam+' }
    }
  };

  let activeBooth = 'open-air';
  let activeDuration = '2h';

  function updatePricingUI() {
    const data = PRICING_MATRIX[activeBooth][activeDuration];
    const boothLabel = PRICING_MATRIX[activeBooth].label;

    const elEssential = document.getElementById('price-essential');
    const elSignature = document.getElementById('price-signature');
    const elDurEss = document.getElementById('dur-essential');
    const elDurSig = document.getElementById('dur-signature');
    const elDurCorp = document.getElementById('dur-corporate');

    if (elEssential) elEssential.textContent = data.essential;
    if (elSignature) elSignature.textContent = data.signature;
    if (elDurEss) elDurEss.textContent = data.note;
    if (elDurSig) elDurSig.textContent = data.note;
    if (elDurCorp) elDurCorp.textContent = activeDuration === '4h' ? '/ 4 jam+' : data.note;

    const durText = activeDuration === '2h' ? '2 Jam' : activeDuration === '3h' ? '3 Jam' : '4 Jam+';
    document.querySelectorAll('.package-cta').forEach((cta) => {
      const pkg = cta.dataset.package || 'Paket Photobooth';
      const msg = `Halo Berkisah Photobooth, saya tertarik dengan ${pkg} (${boothLabel}, durasi ${durText}). Mohon info ketersediaan tanggalnya.`;
      cta.href = buildWaLink(msg);
      cta.target = '_blank';
      cta.rel = 'noopener noreferrer';
    });
  }

  function initPricingControls() {
    const boothBtns = document.querySelectorAll('[data-booth]');
    const durBtns = document.querySelectorAll('[data-duration]');

    boothBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeBooth = btn.dataset.booth;
        boothBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        updatePricingUI();
      });
    });

    durBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeDuration = btn.dataset.duration;
        durBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        updatePricingUI();
      });
    });

    updatePricingUI();
  }

  // ------------------------------------------------------------------------
  // 5. Section 8A — Interactive Phone Gallery Format Demo
  // ------------------------------------------------------------------------
  const FORMAT_META = {
    original: { badge: 'ORIGINAL HD', caption: 'Foto beresolusi penuh siap simpan' },
    gif: { badge: 'ANIMASI GIF', caption: 'Kompilasi 3 pose bergerak otomatis' },
    boomerang: { badge: 'BOOMERANG', caption: 'Video loop seru untuk Instagram Story' },
    live: { badge: 'LIVE PHOTO', caption: 'Momen hidup berdurasi singkat HD' }
  };

  function initPhoneDemo() {
    const tabs = document.querySelectorAll('.phone-tab');
    const badge = document.getElementById('phone-format-badge');
    const caption = document.getElementById('phone-format-caption');
    if (!tabs.length || !badge || !caption) return;

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.format || 'original';
        const info = FORMAT_META[key] || FORMAT_META.original;
        tabs.forEach((t) => t.classList.toggle('is-active', t === tab));
        badge.textContent = info.badge;
        caption.textContent = info.caption;
      });
    });
  }

  // ------------------------------------------------------------------------
  // 6. Modals (Template Preview + Footer Info Modals)
  // ------------------------------------------------------------------------
  const INFO_MODALS = {
    faq: {
      title: 'Pertanyaan Umum (FAQ)',
      html: `
        <div class="faq-item">
          <strong>Berapa lama waktu setup booth sebelum acara?</strong>
          Tim kami hadir 60–90 menit sebelum jam sewa dimulai untuk instalasi kamera DSLR, studio lighting, dan pengujian cetak.
        </div>
        <div class="faq-item">
          <strong>Bagaimana tamu mengunduh softfile foto?</strong>
          Setiap sesi langsung menghasilkan QR Code yang bisa dipindai lewat kamera ponsel tanpa perlu menginstal aplikasi.
        </div>
        <div class="faq-item">
          <strong>Apakah bisa request desain frame sesuai undangan?</strong>
          Bisa. Anda dapat mengirimkan palet warna, font, monogram, atau logo acara dan tim desain kami akan menyiapkan pratinjaunya.
        </div>
      `
    },
    'booking-flow': {
      title: 'Cara Booking Berkisah',
      html: `
        <div class="faq-item">
          <strong>1. Cek Ketersediaan Tanggal</strong>
          Hubungi admin via WhatsApp dengan tanggal, jam, lokasi venue, dan jenis acara Anda.
        </div>
        <div class="faq-item">
          <strong>2. Pilih Paket &amp; Kunci Jadwal (DP)</strong>
          Pilih tipe booth dan durasi, lalu lakukan pembayaran DP untuk mengunci tanggal acara Anda.
        </div>
        <div class="faq-item">
          <strong>3. Konsultasi Frame &amp; Hari-H</strong>
          Pilih atau kustomisasi desain frame sebelum acara, dan tim operator kami akan menangani semuanya di lokasi.
        </div>
      `
    },
    coverage: {
      title: 'Area Layanan',
      html: `
        <p>Berkisah Photobooth berbasis di <strong>Semarang</strong> dan melayani acara di seluruh <strong>Jawa Tengah &amp; Yogyakarta</strong> (Ungaran, Salatiga, Solo, Magelang, Kudus, Kendal, Pekalongan, dan DIY).</p>
        <p>Untuk lokasi di luar area Kota Semarang, silakan konsultasikan alamat venue agar tim kami dapat menghitung rincian transport secara transparan.</p>
      `
    },
    privacy: {
      title: 'Kebijakan Privasi',
      html: `
        <p>Data pemesanan seperti nama klien, tanggal acara, dan nomor kontak hanya digunakan untuk keperluan koordinasi operasional acara dan penerbitan invoice resmi Berkisah Photobooth.</p>
        <p>Galeri acara dapat diatur aksesnya sesuai kebutuhan penyelenggara acara.</p>
      `
    },
    terms: {
      title: 'Syarat &amp; Ketentuan Sewa',
      html: `
        <div class="faq-item">
          <strong>Kebutuhan Lokasi &amp; Listrik</strong>
          Venue menyediakan area minimal sekitar 2,5 × 2,5 meter (tergantung tipe booth) serta akses stopkontak listrik standar yang stabil.
        </div>
        <div class="faq-item">
          <strong>Reschedule &amp; Penambahan Jam</strong>
          Perubahan jadwal mengikuti ketersediaan tanggal. Penambahan durasi di lokasi dapat dilakukan selama jadwal berikutnya tersedia.
        </div>
      `
    },
    'cloud-policy': {
      title: 'Kebijakan Cloud Softfile',
      html: `
        <p>Seluruh softfile (Foto Original, GIF, Boomerang, dan Live Photo) disimpan di penyimpanan cloud Cloudflare R2 selama masa aktif paket (14 hingga 30 hari pasca-event).</p>
        <p>Kami menyarankan penyelenggara mengunduh arsip lengkap galeri sebelum masa retensi berakhir.</p>
      `
    }
  };

  function openModal(title, html) {
    const backdrop = document.getElementById('info-modal');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!backdrop || !titleEl || !bodyEl) return;

    titleEl.textContent = title;
    bodyEl.innerHTML = html;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const backdrop = document.getElementById('info-modal');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function openTemplateModal(index) {
    const tpl = TEMPLATES[index];
    if (!tpl) return;
    const msg = `Halo Berkisah Photobooth, saya tertarik menggunakan desain frame "${tpl.name}" (${tpl.category}). Mohon info paket dan ketersediaannya.`;
    openModal(tpl.name, `
      <div style="display:flex;justify-content:center;padding:18px;border-radius:16px;background:var(--bg-secondary);border:1px solid var(--border-subtle);">
        <div style="width:170px;height:250px;">${buildTemplateArtwork(tpl)}</div>
      </div>
      <p><strong>Kategori:</strong> ${tpl.category} · <strong>Format:</strong> ${tpl.layout}</p>
      <p>${tpl.desc}</p>
      <a href="${buildWaLink(msg)}" target="_blank" rel="noopener noreferrer" class="btn btn--primary btn--full" style="margin-top:6px;">
        Pesan dengan Frame Ini
      </a>
    `);
  }

  function initModals() {
    const closeBtn = document.getElementById('modal-close');
    const backdrop = document.getElementById('info-modal');

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });
    }

    document.querySelectorAll('[data-modal]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const key = trigger.dataset.modal;
        const info = INFO_MODALS[key];
        if (info) openModal(info.title, info.html);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeModal();
        closeDrawer();
      }
    });
  }

  // ------------------------------------------------------------------------
  // 7. Mobile Drawer
  // ------------------------------------------------------------------------
  function openDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const btn = document.getElementById('mobile-menu-open');
    if (!drawer) return;
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    if (btn) btn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeDrawer() {
    const drawer = document.getElementById('mobile-drawer');
    const btn = document.getElementById('mobile-menu-open');
    if (!drawer) return;
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  function initMobileDrawer() {
    const openBtn = document.getElementById('mobile-menu-open');
    const closeBtn = document.getElementById('mobile-menu-close');
    const backdrop = document.getElementById('mobile-drawer-backdrop');

    if (openBtn) openBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    document.querySelectorAll('.drawer-link').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });
  }

  // ------------------------------------------------------------------------
  // 8. Scroll Reveal & Animated Counters
  // ------------------------------------------------------------------------
  function animateCounter(el) {
    const target = Number(el.dataset.count || 0);
    const suffix = el.dataset.suffix || '';
    const formatId = el.dataset.format === 'id';
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const formatNum = (val) => (formatId ? val.toLocaleString('id-ID') : String(val)) + suffix;

    if (reduceMotion || target <= 0) {
      el.textContent = formatNum(target);
      return;
    }

    const duration = 1200;
    const start = performance.now();

    function frame(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(target * eased);
      el.textContent = formatNum(current);
      if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function initObservers() {
    const reveals = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('.stat-value[data-count]');

    if (!('IntersectionObserver' in window)) {
      reveals.forEach((el) => el.classList.add('is-visible'));
      counters.forEach((el) => animateCounter(el));
      return;
    }

    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    reveals.forEach((el) => revealObserver.observe(el));

    const counterObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.35 });

    counters.forEach((el) => counterObserver.observe(el));
  }

  // ------------------------------------------------------------------------
  // 9. Language Switcher (ID / EN)
  // ------------------------------------------------------------------------
  const I18N = {
    id: {
      nav_about: 'Tentang',
      nav_gallery: 'Galeri',
      nav_frames: 'Frame',
      nav_pricing: 'Harga',
      nav_ecosystem: 'Ekosistem Booth',
      nav_cta: 'Cek Tanggal',
      hero_eyebrow: 'Abadikan Setiap Cerita dalam Sekali Jepret',
      hero_headline: 'Photobooth Estetik & Cetak Instan untuk Setiap Momen Spesial',
      hero_sub: 'Hasil foto jernih kualitas DSLR studio, desain frame eksklusif, dan softfile digital lengkap (Foto Asli, GIF & Live Photo) langsung via scan QR.',
      hero_cta_primary: 'Booking Sekarang',
      hero_cta_secondary: 'Lihat Koleksi Frame',
      status_dslr: 'Kamera DSLR & Studio Lighting',
      status_scroll: 'Gulir untuk Menjelajah',
      status_qr: 'QR Softfile Instan',
      sec2_title_1: 'Kualitas Studio DSLR',
      sec2_title_2: '& Softfile Instan',
      sec2_sub: 'Tanpa ribet, tanpa antre panjang — tamu berpose, foto tercetak rapi, dan softfile langsung siap diunduh di ponsel.',
      feat1_title: 'Cetak Tajam & Unduh via QR',
      feat1_desc: 'Setiap sesi foto langsung menghasilkan cetakan foto beresolusi tinggi sekaligus tautan QR Code untuk mengunduh foto original, animasi GIF, Boomerang, dan Live Photo langsung dari browser ponsel tanpa instal aplikasi.',
      feat2_title: 'Desain Frame & Photostrip Eksklusif',
      feat2_desc: 'Pilih koleksi template siap pakai atau pesan desain frame kustom sesuai palet acara, logo brand, maupun konsep undangan — dari gaya editorial minimalis, newspaper vintage, hingga nuansa klasik maroon-beige.',
      audience_title: 'Untuk Siapa Berkisah?',
      stat_1: 'Event Terlaksana',
      stat_2: 'Momen Tertangkap',
      stat_3: 'Desain Frame Unik',
      pricing_title: 'Pilih Paket Anda',
      pricing_sub: 'Solusi lengkap untuk mengabadikan momen terbaik di acara Anda.'
    },
    en: {
      nav_about: 'About',
      nav_gallery: 'Gallery',
      nav_frames: 'Frames',
      nav_pricing: 'Pricing',
      nav_ecosystem: 'Booth System',
      nav_cta: 'Check Date',
      hero_eyebrow: 'Capture Every Story in a Single Snap',
      hero_headline: 'Aesthetic Photobooth & Instant Prints for Every Special Moment',
      hero_sub: 'Crisp studio DSLR photography, bespoke frame designs, and complete digital softfiles (Original Photo, GIF & Live Photo) via instant QR scan.',
      hero_cta_primary: 'Book Now',
      hero_cta_secondary: 'Explore Frame Collection',
      status_dslr: 'DSLR Camera & Studio Lighting',
      status_scroll: 'Scroll to Explore',
      status_qr: 'Instant QR Softfiles',
      sec2_title_1: 'Studio DSLR Quality',
      sec2_title_2: '& Instant Softfiles',
      sec2_sub: 'Effortless and queue-free — guests strike a pose, prints come out sharp, and digital copies are instantly ready on their phones.',
      feat1_title: 'Sharp Prints & Instant QR Download',
      feat1_desc: 'Every session produces high-resolution prints alongside an instant QR Code link to download original photos, animated GIFs, Boomerangs, and Live Photos straight from any mobile browser.',
      feat2_title: 'Exclusive Frame & Photostrip Designs',
      feat2_desc: 'Pick from ready-made templates or commission a custom frame tailored to your event palette, brand logo, or wedding invitation — from minimalist editorial to classic maroon-beige.',
      audience_title: 'Who Is Berkisah For?',
      stat_1: 'Events Handled',
      stat_2: 'Moments Captured',
      stat_3: 'Unique Frame Designs',
      pricing_title: 'Choose Your Package',
      pricing_sub: 'Complete photobooth solutions to preserve the best moments at your event.'
    }
  };

  function initLanguageToggle() {
    const buttons = document.querySelectorAll('.lang-btn');
    if (!buttons.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const lang = btn.dataset.lang === 'en' ? 'en' : 'id';
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        document.documentElement.lang = lang;

        const dict = I18N[lang];
        document.querySelectorAll('[data-i18n]').forEach((el) => {
          const key = el.dataset.i18n;
          if (dict[key]) {
            if (key === 'hero_cta_primary') {
              const svg = el.querySelector('svg');
              el.textContent = dict[key] + ' ';
              if (svg) el.appendChild(svg);
            } else {
              el.textContent = dict[key];
            }
          }
        });
      });
    });
  }

  // ------------------------------------------------------------------------
  // Bootstrap
  // ------------------------------------------------------------------------
  renderHeroCollage();
  renderTemplates('all');
  renderReviews();
  initTemplateFilters();
  initPricingControls();
  initPhoneDemo();
  initModals();
  initMobileDrawer();
  initObservers();
  initLanguageToggle();
})();
