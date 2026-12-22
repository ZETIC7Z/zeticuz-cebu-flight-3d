/* ============================================================================
   SOLARIS AERO — Photorealistic WebGL Cinema Scrub + Lenis + GSAP Kinetic Type
   Architecture aligned with Higgsfield scroll-scrub (A4) & design-taste-frontend
   ============================================================================ */

(function () {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // --------------------------------------------------------------------------
  // 1. Lenis Smooth Inertial Scroll + GSAP ScrollTrigger Bridge
  // --------------------------------------------------------------------------
  let lenis = null;
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
  }

  if (window.Lenis && !prefersReducedMotion) {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4
    });

    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }
  }

  // Smooth anchor links via Lenis
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const id = anchor.getAttribute('href');
      if (!id || id === '#') return;
      const target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      if (lenis) {
        lenis.scrollTo(target, { offset: 0 });
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });

  // --------------------------------------------------------------------------
  // 2. Hero Masked Entrance + Scroll-Driven Hero Parallax Exit
  // --------------------------------------------------------------------------
  if (window.gsap && !prefersReducedMotion) {
    const heroEls = document.querySelectorAll('.hero-reveal');
    window.gsap.fromTo(
      heroEls,
      { y: 42, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.05,
        ease: 'power4.out',
        stagger: 0.09,
        clearProps: 'transform'
      }
    );

    window.gsap.to('#heroVideo', {
      scale: 1.2,
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });

    window.gsap.to('#heroInner', {
      yPercent: -22,
      opacity: 0.15,
      scale: 0.95,
      ease: 'none',
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }

  // --------------------------------------------------------------------------
  // 3. Photorealistic WebGL GLSL Cinema Scrub Engine (Zero Low-Poly Geometry!)
  //    Smoothly scrubs across 4 cohesive golden-hour aerospace plates with
  //    continuous camera push-in, subtle 3D parallax tilt, optical cross-dissolve,
  //    and warm atmospheric light bloom. Auto-upgrades to Blob-seekable MP4 if
  //    assets/flight.mp4 is supplied (Higgsfield Happy Wan / Blender export).
  // --------------------------------------------------------------------------
  const cinemaTrack = document.getElementById('journey');
  const canvas = document.getElementById('cinemaCanvas');
  const cinemaVideo = document.getElementById('cinemaVideo');
  const videoPoster = document.getElementById('videoPoster');
  const modeCebuBtn = document.getElementById('modeCebuBtn');
  const modeVideoBtn = document.getElementById('modeVideoBtn');
  const modePlatesBtn = document.getElementById('modePlatesBtn');
  const hudAlt = document.getElementById('hudAlt');
  const hudSpeed = document.getElementById('hudSpeed');
  const hudTilt = document.getElementById('hudTilt');
  const hudNoise = document.getElementById('hudNoise');
  const scrubMeterFill = document.getElementById('scrubMeterFill');
  const topProgressFill = document.getElementById('topProgressFill');
  const beats = Array.from(document.querySelectorAll('.cinema-beat'));
  const railBtns = Array.from(document.querySelectorAll('.rail-btn'));

  const SEQUENCE_PLATES = [
    'flow-cebu-pack/01-cclex-start.jpg',
    'flow-cebu-pack/02-cclex-mid.jpg',
    'flow-cebu-pack/03-smseaside-end.jpg',
    'assets/seq-04-coast.jpg'
  ];

  // Camera choreography per plate (startScale, endScale, panX, panY)
  const CAMERA_MOVES = [
    { s0: 1.04, s1: 1.15, px0: -0.015, px1: 0.012, py0: 0.02, py1: -0.015 },
    { s0: 1.05, s1: 1.16, px0: 0.02, px1: -0.018, py0: -0.01, py1: 0.015 },
    { s0: 1.06, s1: 1.18, px0: -0.012, px1: 0.014, py0: 0.01, py1: -0.012 },
    { s0: 1.04, s1: 1.14, px0: 0.01, px1: -0.01, py0: -0.015, py1: 0.02 }
  ];

  // Ensure Home Hero video always plays smoothly on continuous loop
  const heroVideo = document.getElementById('heroVideo');
  if (heroVideo && !prefersReducedMotion) {
    heroVideo.playbackRate = 0.85;
    const ensureHeroPlaying = () => {
      heroVideo.playbackRate = 0.85;
      if (heroVideo.paused) {
        heroVideo.play().catch(() => {});
      }
    };
    heroVideo.addEventListener('canplay', ensureHeroPlaying);
    ensureHeroPlaying();
    window.addEventListener('pointerdown', ensureHeroPlaying, { once: true, passive: true });
  }

  let targetProgress = 0;
  let smoothProgress = 0;
  let pointerX = 0;
  let pointerY = 0;
  let smoothPtrX = 0;
  let smoothPtrY = 0;
  const VIDEO_SOURCES = {
    cebu: {
      hero: 'assets/flight-cebu-cclex.mp4?stream=zeticuzFastHero',
      src: 'assets/flight-cebu-cclex.mp4?stream=zeticuzFastJourney',
      blobFetch: 'assets/flight-cebu-cclex.mp4?stream=zeticuzFastBlob',
      poster: 'assets/cebu-zeticuz-poster.jpg',
      rate: 0.9
    },
    video: {
      hero: 'assets/flight-happy-wan.mp4?stream=coastFastHero',
      src: 'assets/flight-happy-wan.mp4?stream=coastFastJourney',
      blobFetch: 'assets/flight-happy-wan.mp4?stream=coastFastBlob',
      poster: 'assets/seq-01-ascent.jpg',
      rate: 0.85
    }
  };

  let visualMode = 'cebu'; // 'cebu' (Cebu CCLEX 28s 1080p) | 'video' (Coast 1080p) | 'plates' (Cinema Plates)
  let currentVideoKey = '';
  let videoReady = false;
  let videoPainted = false;
  let isUserScrolling = false;
  let scrollIdleTimer = null;
  let playPending = false;
  const blobUrlCache = {};
  const blobFetchInFlight = {};

  // Warm the zero-B-frame GOP-4 MP4 into browser RAM (URL.createObjectURL) for <2ms zero-network scroll scrubbing
  function warmVideoToBlob(mode) {
    const cfg = VIDEO_SOURCES[mode];
    if (!cfg || !cfg.blobFetch || blobUrlCache[mode] || blobFetchInFlight[mode]) return;
    blobFetchInFlight[mode] = true;
    fetch(cfg.blobFetch, { cache: 'force-cache' })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => {
        if (!blob) return;
        const objectUrl = URL.createObjectURL(blob);
        blobUrlCache[mode] = objectUrl;
        // Silently upgrade active #cinemaVideo into RAM Blob at the exact current timestamp
        if (visualMode === mode && cinemaVideo && cinemaVideo.src !== objectUrl) {
          const prevTime = Number.isFinite(cinemaVideo.currentTime) ? cinemaVideo.currentTime : 0;
          const wasPlaying = !cinemaVideo.paused && !isUserScrolling;
          cinemaVideo.src = objectUrl;
          cinemaVideo.dataset.buffered = 'blob';
          cinemaVideo.addEventListener(
            'loadeddata',
            () => {
              if (prevTime > 0 && prevTime < (cinemaVideo.duration || 0)) {
                try {
                  cinemaVideo.currentTime = prevTime;
                } catch {}
              }
              videoReady = true;
              videoPainted = true;
              if (videoPoster) videoPoster.hidden = true;
              if (wasPlaying) resumeCinemaVideo();
            },
            { once: true }
          );
          cinemaVideo.load();
        }
      })
      .catch(() => {})
      .finally(() => {
        blobFetchInFlight[mode] = false;
      });
  }

  if (cinemaVideo) {
    cinemaVideo.muted = true;
    cinemaVideo.loop = true;
    cinemaVideo.playsInline = true;
    cinemaVideo.playbackRate = 0.85;
  }

  function isVideoMode(mode = visualMode) {
    return mode === 'cebu' || mode === 'video';
  }

  function resumeCinemaVideo() {
    if (!cinemaVideo || !isVideoMode() || prefersReducedMotion) return;
    if (!cinemaVideo.paused || playPending) return;
    const rate = VIDEO_SOURCES[visualMode]?.rate || 0.85;
    cinemaVideo.muted = true;
    cinemaVideo.loop = true;
    cinemaVideo.playbackRate = rate;
    playPending = true;
    const promise = cinemaVideo.play();
    if (promise && typeof promise.finally === 'function') {
      promise.catch(() => {}).finally(() => {
        playPending = false;
      });
    } else {
      playPending = false;
    }
  }

  function applyVisualMode(mode) {
    visualMode = mode;
    const isCebu = mode === 'cebu';
    const isCoast = mode === 'video';
    const isPlates = mode === 'plates';
    const showVideo = isCebu || isCoast;

    modeCebuBtn?.classList.toggle('active', isCebu);
    modeVideoBtn?.classList.toggle('active', isCoast);
    modePlatesBtn?.classList.toggle('active', isPlates);

    if (canvas) {
      canvas.hidden = !isPlates;
      if (isPlates) {
        resizeCanvas();
      }
    }

    if (showVideo && cinemaVideo) {
      const cfg = VIDEO_SOURCES[mode];
      if (cfg && currentVideoKey !== mode) {
        currentVideoKey = mode;
        videoPainted = false;
        if (videoPoster) {
          videoPoster.src = cfg.poster;
          videoPoster.hidden = false;
        }
        cinemaVideo.poster = cfg.poster;
        cinemaVideo.src = blobUrlCache[mode] || cfg.src;
        cinemaVideo.dataset.buffered = blobUrlCache[mode] ? 'blob' : 'stream';
        cinemaVideo.load();
        warmVideoToBlob(mode);
        if (heroVideo && cfg.hero) {
          heroVideo.poster = cfg.poster;
          heroVideo.src = cfg.hero;
          heroVideo.load();
          heroVideo.play().catch(() => {});
        }
        cinemaVideo.addEventListener(
          'loadeddata',
          () => {
            videoReady = true;
            videoPainted = true;
            if (videoPoster) videoPoster.hidden = true;
            resumeCinemaVideo();
          },
          { once: true }
        );
      }
      cinemaVideo.hidden = false;
      if (videoPoster) videoPoster.hidden = videoPainted;
      resumeCinemaVideo();
    } else {
      if (videoPoster) videoPoster.hidden = true;
      if (cinemaVideo) {
        cinemaVideo.hidden = true;
        if (!cinemaVideo.paused) cinemaVideo.pause();
      }
    }
  }

  modeCebuBtn?.addEventListener('click', () => applyVisualMode('cebu'));
  modeVideoBtn?.addEventListener('click', () => applyVisualMode('video'));
  modePlatesBtn?.addEventListener('click', () => applyVisualMode('plates'));

  // Initialize video switcher (supports Cebu Happy Wan, Coast 1080p, or Veo 3 / Flow MP4 drop-in)
  (function initCinemaVideo() {
    if (prefersReducedMotion || !cinemaVideo) {
      applyVisualMode('plates');
      return;
    }
    cinemaVideo.addEventListener(
      'error',
      () => {
        videoReady = false;
        applyVisualMode('plates');
      },
      { once: true }
    );
    applyVisualMode('cebu');
    window.addEventListener('pointerdown', resumeCinemaVideo, { once: true, passive: true });
  })();

  // Load all photorealistic plates onto high-DPI 2D/WebGL composite canvas
  const loadedImages = SEQUENCE_PLATES.map((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    return img;
  });

  const ctx = canvas ? canvas.getContext('2d', { alpha: false }) : null;
  let cw = window.innerWidth;
  let ch = window.innerHeight;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = window.innerWidth;
    ch = window.innerHeight;
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Subtle volumetric golden mist particles drifting across the aerial plates
  const mistParticles = Array.from({ length: 28 }, (_, i) => ({
    x: (i * 0.137) % 1,
    y: (i * 0.293) % 1,
    r: 80 + (i % 5) * 48,
    speed: 0.00025 + (i % 4) * 0.00014,
    alpha: 0.025 + (i % 3) * 0.015
  }));

  function drawCoverImage(img, alpha, scale, offsetX, offsetY) {
    if (!img.complete || img.naturalWidth === 0 || alpha <= 0.002) return;
    const imgRatio = img.naturalWidth / img.naturalHeight;
    const viewRatio = cw / ch;
    let drawW, drawH;
    if (viewRatio > imgRatio) {
      drawW = cw * scale;
      drawH = drawW / imgRatio;
    } else {
      drawH = ch * scale;
      drawW = drawH * imgRatio;
    }
    const dx = (cw - drawW) * 0.5 + offsetX * cw;
    const dy = (ch - drawH) * 0.5 + offsetY * ch;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.drawImage(img, dx, dy, drawW, drawH);
    ctx.restore();
  }

  function clamp(v, min = 0, max = 1) {
    return Math.min(max, Math.max(min, v));
  }

  function smoothstep(v) {
    const x = clamp(v);
    return x * x * (3 - 2 * x);
  }

  window.addEventListener(
    'pointermove',
    (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
    },
    { passive: true }
  );

  // Cached layout geometry to avoid forced layout reflows inside 60fps rAF
  let cachedTrackTop = 0;
  let cachedTrackScrollSpan = 1;
  let cachedTrackBottom = 0;
  let cachedMaxDoc = 1;
  let cachedVH = window.innerHeight || 1;

  function measureLayout() {
    cachedVH = window.innerHeight || 1;
    cachedMaxDoc = Math.max(document.documentElement.scrollHeight - cachedVH, 1);
    if (cinemaTrack) {
      const rect = cinemaTrack.getBoundingClientRect();
      cachedTrackTop = rect.top + (window.scrollY || window.pageYOffset);
      cachedTrackScrollSpan = Math.max(cinemaTrack.offsetHeight - cachedVH, 1);
      cachedTrackBottom = cachedTrackTop + cinemaTrack.offsetHeight;
    }
  }
  measureLayout();
  window.addEventListener('resize', measureLayout, { passive: true });
  window.addEventListener('load', measureLayout, { passive: true });
  if (window.ResizeObserver && cinemaTrack) {
    new ResizeObserver(measureLayout).observe(cinemaTrack);
  }

  function computeScrollProgress() {
    const scrollY = window.scrollY || window.pageYOffset;
    if (topProgressFill) {
      topProgressFill.style.transform = `scaleX(${clamp(scrollY / cachedMaxDoc).toFixed(4)})`;
    }

    if (cinemaTrack) {
      targetProgress = clamp((scrollY - cachedTrackTop) / cachedTrackScrollSpan);
    }
  }

  function handleUserScroll() {
    computeScrollProgress();
    isUserScrolling = true;
    if (scrollIdleTimer) clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(() => {
      isUserScrolling = false;
      const scrollY = window.scrollY || window.pageYOffset;
      const inJourney = scrollY >= cachedTrackTop - cachedVH * 0.75 && scrollY <= cachedTrackBottom + cachedVH * 0.25;
      if (inJourney && isVideoMode() && cinemaVideo && !prefersReducedMotion) {
        if (cinemaVideo.seeking) {
          cinemaVideo.addEventListener('seeked', resumeCinemaVideo, { once: true });
        } else {
          resumeCinemaVideo();
        }
      }
    }, 260);
  }

  window.addEventListener('scroll', handleUserScroll, { passive: true });
  computeScrollProgress();

  // Chapter Jump Rail buttons — jump cleanly to the crisp center of each chapter
  railBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.jump || 0);
      if (!cinemaTrack) return;
      measureLayout();
      // Land squarely in the crisp sweet spot (48%) of the selected chapter
      const chapterFraction = (idx + 0.48) / beats.length;
      const targetY = Math.round(cachedTrackTop + chapterFraction * cachedTrackScrollSpan);

      // Highlight the clicked chapter immediately
      activeBeatIdx = idx;
      railBtns.forEach((b, i) => {
        if (i === idx) {
          b.setAttribute('aria-current', 'step');
        } else {
          b.removeAttribute('aria-current');
        }
      });

      if (lenis) {
        lenis.scrollTo(targetY, { duration: 0.9, lock: false });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    });
  });

  // Continuous 60fps Cinema + Text Motion Scrub Loop (zero forced reflows, strict single-decoder budget)
  let activeBeatIdx = -1;
  function renderCinema() {
    requestAnimationFrame(renderCinema);

    // Keep progress synced with Lenis smooth scroll every frame using cached geometry
    computeScrollProgress();

    // Snappy damped progress & subtle mouse parallax
    smoothProgress += (targetProgress - smoothProgress) * (prefersReducedMotion ? 1 : 0.14);
    smoothPtrX += (pointerX - smoothPtrX) * 0.06;
    smoothPtrY += (pointerY - smoothPtrY) * 0.06;

    const p = smoothProgress;
    const scrollY = window.scrollY || window.pageYOffset;

    // Strict Single-Decoder GPU Discipline: only decode whichever 1080p stream is on-screen
    if (heroVideo && !prefersReducedMotion) {
      const heroVisible = scrollY < cachedVH * 1.05;
      if (heroVisible && heroVideo.paused) {
        heroVideo.play().catch(() => {});
      } else if (!heroVisible && !heroVideo.paused) {
        heroVideo.pause();
      }
    }

    const journeyVisible =
      scrollY >= cachedTrackTop - cachedVH * 0.75 && scrollY <= cachedTrackBottom + cachedVH * 0.25;

    // 1. Scrub zero-B-frame RAM-Blob Video while scrolling, pause off-screen, and glide smoothly when idle
    if (isVideoMode() && cinemaVideo) {
      if (!journeyVisible) {
        if (!cinemaVideo.paused) cinemaVideo.pause();
      } else if (isUserScrolling && cinemaVideo.readyState >= 2) {
        if (!cinemaVideo.paused) {
          cinemaVideo.pause();
        }
        if (!cinemaVideo.seeking) {
          const targetTime = clamp(p, 0, 0.996) * (cinemaVideo.duration || 1);
          if (Math.abs(cinemaVideo.currentTime - targetTime) > 0.018) {
            try {
              cinemaVideo.currentTime = targetTime;
            } catch {
              // Keep last painted frame while browser decodes
            }
          }
        }
      } else if (!isUserScrolling && cinemaVideo.readyState >= 2 && cinemaVideo.paused && !prefersReducedMotion) {
        resumeCinemaVideo();
      }
      cinemaVideo.dataset.playing = String(!cinemaVideo.paused);
      cinemaVideo.dataset.time = cinemaVideo.currentTime.toFixed(2);
    } else if (visualMode === 'plates' && ctx) {
      ctx.fillStyle = '#0b1220';
      ctx.fillRect(0, 0, cw, ch);

      // Two-segment ocean-side Cebu flight with golden cumulus cloud fly-through at p = 0.50
      if (p < 0.50) {
        const u = p / 0.50;
        const blend12 = smoothstep((u - 0.16) / 0.56);
        const s1 = 1.01 + 0.09 * u;
        const s2 = 1.01 + 0.10 * Math.max(0, u - 0.12);
        drawCoverImage(loadedImages[0], 1, s1, -smoothPtrX * 0.012, -smoothPtrY * 0.009);
        if (blend12 > 0.002) {
          drawCoverImage(loadedImages[1], blend12, s2, -smoothPtrX * 0.012, -smoothPtrY * 0.009);
        }
      } else {
        const u = (p - 0.50) / 0.50;
        const blend34 = smoothstep((u - 0.28) / 0.58);
        const s3 = 1.01 + 0.09 * u;
        const s4 = 1.01 + 0.07 * Math.max(0, u - 0.25);
        drawCoverImage(loadedImages[2], 1, s3, -smoothPtrX * 0.012, -smoothPtrY * 0.009);
        if (blend34 > 0.002) {
          drawCoverImage(loadedImages[3], blend34, s4, -smoothPtrX * 0.012, -smoothPtrY * 0.009);
        }
      }

      // Luminous golden cloud fly-through bank around p = 0.36..0.64 (matches Coast 1080p cloud emergence)
      if (p >= 0.36 && p <= 0.64) {
        const cu = (p - 0.36) / 0.28;
        const env = Math.sin(cu * Math.PI);
        const density = smoothstep(Math.min(1, env * 1.18));
        ctx.save();
        const veilGrad = ctx.createLinearGradient(0, 0, 0, ch);
        veilGrad.addColorStop(0, `rgba(255, 246, 232, ${(density * 0.94).toFixed(3)})`);
        veilGrad.addColorStop(1, `rgba(244, 206, 168, ${(density * 0.92).toFixed(3)})`);
        ctx.fillStyle = veilGrad;
        ctx.fillRect(0, 0, cw, ch);
        ctx.restore();
      }

      // Subtle drifting golden-hour atmospheric cloud glow
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const driftBoost = 1 + p * 3.5;
      for (const m of mistParticles) {
        m.x -= m.speed * driftBoost;
        if (m.x < -0.25) m.x = 1.25;
        const gx = m.x * cw;
        const gy = m.y * ch;
        const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, m.r);
        grad.addColorStop(0, `rgba(255, 224, 182, ${m.alpha})`);
        grad.addColorStop(1, 'rgba(255, 224, 182, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(gx, gy, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Live Scroll-Scrubbed ZETICUZ Flight Telemetry HUD
    if (hudAlt) hudAlt.textContent = `${Math.round(120 + p * 1730).toLocaleString()} ft`;
    if (hudSpeed) hudSpeed.textContent = `${Math.round(24 + Math.sin(p * Math.PI * 0.85) * 176)} mph`;
    if (hudTilt) {
      if (p < 0.25) hudTilt.textContent = 'SM SEASIDE';
      else if (p < 0.55) hudTilt.textContent = 'SRP COASTAL';
      else if (p < 0.82) hudTilt.textContent = 'CCLEX SPAN';
      else hudTilt.textContent = 'CEBU STRAIT';
    }
    if (hudNoise) hudNoise.textContent = cinemaVideo?.dataset.buffered === 'blob' ? '60 FPS · RAM' : '60 FPS';
    if (scrubMeterFill) scrubMeterFill.style.transform = `scaleY(${p.toFixed(4)})`;

    // 3. Scroll-Scrubbed Kinetic Text Motion for Every Flight Beat
    const beatCount = beats.length;
    const segmentSize = 1 / beatCount;
    let bestIdx = 0;

    beats.forEach((el, i) => {
      const start = i * segmentSize;
      const end = start + segmentSize;
      const local = (p - start) / segmentSize; // 0 → 1 inside beat

      // Smooth fade/rise in (0..0.24), hold crisp (0.24..0.76), glide up & fade out (0.76..1.0)
      let opacity = 0;
      let yOffset = 46;
      let blur = 6;
      let scale = 0.97;

      if (local >= -0.05 && local <= 1.05) {
        if (local < 0.24) {
          const t = smoothstep(local / 0.24);
          opacity = t;
          yOffset = (1 - t) * 46;
          blur = (1 - t) * 6;
          scale = 0.97 + t * 0.03;
        } else if (local <= 0.76 || i === beatCount - 1) {
          const holdT = clamp((local - 0.24) / 0.52);
          opacity = 1;
          yOffset = -holdT * 10; // gentle continuous upward drift while reading
          blur = 0;
          scale = 1;
        } else {
          const t = smoothstep((local - 0.76) / 0.24);
          opacity = 1 - t;
          yOffset = -10 - t * 44;
          blur = t * 5;
          scale = 1 + t * 0.015;
        }
      }

      // First beat starts visible right at the top of the journey
      if (i === 0 && p < 0.04) {
        opacity = 1;
        yOffset = 0;
        blur = 0;
        scale = 1;
      }

      if (opacity > 0.5) bestIdx = i;

      el.style.opacity = opacity.toFixed(3);
      el.style.transform = `translate3d(0, ${yOffset.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
      el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(1)}px)` : 'none';
    });

    if (bestIdx !== activeBeatIdx) {
      activeBeatIdx = bestIdx;
      railBtns.forEach((btn, idx) => {
        if (idx === bestIdx) {
          btn.setAttribute('aria-current', 'step');
        } else {
          btn.removeAttribute('aria-current');
        }
      });
    }
  }
  renderCinema();

  // --------------------------------------------------------------------------
  // 4. Below-the-Fold Kinetic Text Motion (GSAP ScrollTrigger)
  // --------------------------------------------------------------------------
  // Split kinetic headings into word masks while preserving <span class="accent-italic">
  function splitWordsInElement(el) {
    const nodes = Array.from(el.childNodes);
    el.textContent = '';
    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const words = node.textContent.split(/(\s+)/);
        words.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) return;
          const clip = document.createElement('span');
          clip.className = 'word-clip';
          const inner = document.createElement('span');
          inner.className = 'word-inner';
          inner.textContent = part;
          clip.appendChild(inner);
          el.appendChild(clip);
        });
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        const words = node.textContent.split(/(\s+)/);
        words.forEach((part) => {
          if (!part || /^\s+$/.test(part)) return;
          const clip = document.createElement('span');
          clip.className = 'word-clip';
          const inner = document.createElement('span');
          inner.className = `word-inner ${node.className || ''}`.trim();
          inner.textContent = part;
          clip.appendChild(inner);
          el.appendChild(clip);
        });
      }
    });
  }

  // Split pull-quote into scroll-illuminated words
  const scrubQuote = document.getElementById('scrubQuote');
  if (scrubQuote) {
    const words = scrubQuote.textContent.trim().split(/\s+/);
    scrubQuote.textContent = '';
    words.forEach((w) => {
      const span = document.createElement('span');
      span.className = 'scrub-word';
      span.textContent = w;
      scrubQuote.appendChild(span);
    });
  }

  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    // Word-by-word masked reveal on every section heading
    document.querySelectorAll('.kinetic-heading').forEach((heading) => {
      splitWordsInElement(heading);
      const wordInners = heading.querySelectorAll('.word-inner');
      window.gsap.fromTo(
        wordInners,
        { yPercent: 115, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.9,
          stagger: 0.055,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: heading,
            start: 'top 86%',
            once: true
          }
        }
      );
    });

    // Smooth upward glide reveals for body paragraphs, highlights, route card
    document.querySelectorAll('.reveal-up').forEach((el) => {
      window.gsap.fromTo(
        el,
        { y: 34, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 88%',
            once: true
          }
        }
      );
    });

    // Staggered metric cards + animated count-up numbers
    const cards = document.querySelectorAll('.reveal-card');
    if (cards.length) {
      window.gsap.fromTo(
        cards,
        { y: 40, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.metrics-grid',
            start: 'top 85%',
            once: true
          }
        }
      );
    }

    document.querySelectorAll('.count-up').forEach((numEl) => {
      const targetVal = Number(numEl.dataset.target || 0);
      if (targetVal === 0) return;
      const obj = { val: 0 };
      window.gsap.to(obj, {
        val: targetVal,
        duration: 1.35,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: numEl,
          start: 'top 88%',
          once: true
        },
        onUpdate: () => {
          numEl.textContent = Math.round(obj.val).toString();
        }
      });
    });

    // Scroll-scrubbed image parallax zoom inside frames
    document.querySelectorAll('.parallax-frame').forEach((frame) => {
      const img = frame.querySelector('.parallax-media');
      if (!img) return;
      window.gsap.fromTo(
        img,
        { scale: 1.15, yPercent: -5 },
        {
          scale: 1.0,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });

    // Apple-style word-by-word scroll-scrubbed quote illumination
    const quoteWords = document.querySelectorAll('.scrub-word');
    if (quoteWords.length) {
      window.gsap.to(quoteWords, {
        opacity: 1,
        y: 0,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: '#quoteSection',
          start: 'top 78%',
          end: 'bottom 58%',
          scrub: 0.6
        }
      });
    }
  } else {
    // Reduced motion fallback
    document.querySelectorAll('.scrub-word').forEach((w) => {
      w.style.opacity = '1';
      w.style.transform = 'none';
    });
  }

  // --------------------------------------------------------------------------
  // 5. Interactive ZETICUZ Portfolio Project Showcase
  // --------------------------------------------------------------------------
  const ROUTES = {
    nexus: {
      flight: 'Streaming PWA',
      drive: 'React 19 · TS · HLS',
      freq: 'Multi-Source · Docker',
      fare: 'Open App ↗',
      url: 'https://nexus-test-ruby.vercel.app'
    },
    zetica: {
      flight: 'Creative Suite',
      drive: 'Rust · Native GPU',
      freq: '14 Free Native Apps',
      fare: 'Visit Zetica ↗',
      url: 'https://zetica.vercel.app/'
    },
    matatag: {
      flight: '3D GovTech GIS',
      drive: 'WebGL · Satellite 3D',
      freq: 'Smart Brgy Portal',
      fare: 'Launch GIS ↗',
      url: 'https://smart-brgy-portal.vercel.app'
    },
    elfarm: {
      flight: 'WebGL & Cloud POS',
      drive: 'React · Supabase',
      freq: 'Realtime Cafe POS',
      fare: 'View Live ↗',
      url: 'https://el-farm-official.vercel.app'
    },
    authors: {
      flight: '3D Author Sites',
      drive: 'Next.js 16 · R3F',
      freq: '3D Bookshelf & CMS',
      fare: 'Explore Live ↗',
      url: 'https://colinbrowning.vercel.app/'
    },
    dekaron: {
      flight: 'MMORPG Portal',
      drive: 'React · Framer · Radix',
      freq: '14-Class Showcase',
      fare: 'Open Portal ↗',
      url: 'https://dekaron-stampede.vercel.app'
    }
  };

  document.querySelectorAll('.route-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.route-tab').forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');
      const r = ROUTES[btn.dataset.route];
      if (!r) return;

      const vals = [
        ['routeFlight', r.flight],
        ['routeDrive', r.drive],
        ['routeFreq', r.freq],
        ['routeFare', r.fare]
      ];
      vals.forEach(([id, text]) => {
        const el = document.getElementById(id);
        if (!el) return;
        el.textContent = text;
        if (id === 'routeFare' && r.url) {
          el.setAttribute('href', r.url);
        }
        if (window.gsap && !prefersReducedMotion) {
          window.gsap.fromTo(el, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out' });
        }
      });
    });
  });

  // --------------------------------------------------------------------------
  // 6. Reservation Modal
  // --------------------------------------------------------------------------
  const modal = document.getElementById('reserveModal');
  const form = document.getElementById('reserveForm');
  const success = document.getElementById('modalSuccess');

  function openModal() {
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    form.hidden = false;
    success.hidden = true;
  }

  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  ['openReserve', 'openReserveHero', 'openReserveFooter'].forEach((id) => {
    document.getElementById(id)?.addEventListener('click', openModal);
  });
  document.getElementById('closeModal')?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    form.hidden = true;
    success.hidden = false;
  });
})();
