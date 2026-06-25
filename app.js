/* ==========================================================================
   EkoKintsugi Customer Experience - Step-by-Step Manufacturing Journey Logic
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide Icons
  lucide.createIcons();

  // Sounds
  const sndClick = document.getElementById('snd-click');
  const sndSuccess = document.getElementById('snd-success');

  const playClickSnd = () => {
    if (sndClick) {
      sndClick.currentTime = 0;
      sndClick.play().catch(() => {});
    }
  };

  const playSuccessSnd = () => {
    if (sndSuccess) {
      sndSuccess.currentTime = 0;
      sndSuccess.play().catch(() => {});
    }
  };

  // State Management
  const state = {
    userRole: null, // 'hero' or 'partner'
    // Briefing Timer
    briefingDuration: 30, // seconds
    briefingProgress: 0, 
    isBriefingPlaying: true,
    activeSlide: 1,
    totalSlides: 6,
    slideInterval: 5, // 5 seconds per slide (30s total)
    briefingUnlocked: {
      1: true,
      2: true,
      3: true,
      4: true,
      5: true,
      6: true
    },
    
    // Slide Interaction Data
    slide2: {
      scraps: [],
      bin: { x: 0, y: 0, w: 140, h: 70 },
      collectedCount: 0
    },
    slide3: {
      scraps: [],
      trimmedCount: 0
    },
    slide4: {
      shards: [],
      drawPath: [],
      isDrawing: false,
      joinProgress: 0
    },
    slide5: {
      needles: [],
      stitchCount: 0,
      stitches: [],
      showBag: false,
      bagScale: 0
    },
    slide6: {
      seedTapped: false,
      treeGrown: false,
      sproutProgress: 0
    },

    // Impact Sandbox User Inputs
    inputs: {
      bags: 1,
      shoes: 0,
      jackets: 0,
      wallets: 0
    },
    
    // Calculated Impact
    impact: {
      co2: 0,
      waste: 0,
      trees: 0,
      credits: 0.000
    },

    // Agra Map grid
    mapGrid: {
      cols: 8,
      rows: 6,
      cellSize: 45,
      paddingX: 40,
      paddingY: 30,
      plots: [],
      selectedPlot: null
    },

    // Wallet Ledger
    ledger: [],

    // Hotspot Data for Product Spec Audit
    hotspots: {
      leather: {
        title: 'Reclaimed Leather Scraps',
        icon: 'shopping-bag',
        description: 'Premium factory offcuts color-sorted and assembled. Eliminates landfill decomposition, avoiding high methane and carbon emissions.',
        metric: '1.1 KG Waste Diverted per bag'
      },
      seams: {
        title: 'Kintsugi Gold Bio-Resin',
        icon: 'sparkles',
        description: 'Seamed with organic sap-based resin tinted with golden mica minerals, providing durable, flexible, and toxic-free structural mosaic bonds.',
        metric: '100% Non-Toxic Circular Adhesives'
      },
      hemp: {
        title: 'Organic Hemp Stitching',
        icon: 'git-commit',
        description: 'Tightly woven using organic hemp thread, sourced locally and cultivated with zero pesticides, replacing polyester synthetic threads.',
        metric: 'Biodegradable Plant Fibers'
      },
      brass: {
        title: 'Recycled Solid Brass Lock',
        icon: 'lock',
        description: 'Fitted with custom locks and D-rings forged entirely from melted scrap brass fittings, cutting production energy consumption by 80%.',
        metric: '95% Carbon Avoidance in metalwork'
      }
    }
  };

  // ==========================================================================
  // Loader Setup
  // ==========================================================================
  const loader = document.getElementById('loader');
  setTimeout(() => {
    loader.style.opacity = 0;
    setTimeout(() => {
      loader.classList.add('hidden');
      initTheaterCanvas();
      startBriefingTimer();
    }, 500);
  }, 1000);


  // ==========================================================================
  // Story Briefing Sequencer
  // ==========================================================================
  const theater = document.getElementById('briefing-theater');
  const appContainer = document.getElementById('app-container');
  const playPauseBtn = document.getElementById('play-pause-btn');
  const progressBar = document.getElementById('briefing-progress');
  const timerDisplay = document.getElementById('timer-display');
  const skipBtn = document.getElementById('skip-btn');
  const replayBtn = document.getElementById('replay-btn');
  const slides = document.querySelectorAll('.story-slide');
  const dots = document.querySelectorAll('.dot');
  
  let timerId = null;

  const startBriefingTimer = () => {
    if (timerId) clearInterval(timerId);
    state.isBriefingPlaying = true;
    updatePlayPauseIcon();
    
    timerId = setInterval(() => {
      if (state.isBriefingPlaying) {
        const curSlide = state.activeSlide;
        const isActionCompleted = state.briefingUnlocked[curSlide];

        if (isActionCompleted) {
          state.briefingProgress += 0.1;
          
          if (state.briefingProgress >= state.briefingDuration) {
            state.briefingProgress = state.briefingDuration;
            clearInterval(timerId);
            completeBriefing();
          }
          updateBriefingUI();
        } else {
          // Locked - hold progress at the border of the slide
          const maxTime = curSlide * state.slideInterval;
          const minTime = maxTime - 0.5;
          if (state.briefingProgress > minTime) {
            state.briefingProgress = minTime;
            updateBriefingUI();
          }
        }
      }
    }, 100);
  };

  const pauseBriefingTimer = () => {
    state.isBriefingPlaying = false;
    updatePlayPauseIcon();
  };

  const updatePlayPauseIcon = () => {
    if (playPauseBtn) {
      playPauseBtn.innerHTML = state.isBriefingPlaying 
        ? '<i data-lucide="pause"></i>' 
        : '<i data-lucide="play"></i>';
      lucide.createIcons({ attrs: { class: 'w-4 h-4' } });
    }
  };

  const updateBriefingUI = () => {
    const pct = (state.briefingProgress / state.briefingDuration) * 100;
    progressBar.style.width = `${pct}%`;

    const secs = Math.floor(state.briefingProgress);
    timerDisplay.textContent = `00:${secs.toString().padStart(2, '0')}`;

    const newSlide = Math.min(
      Math.floor(state.briefingProgress / state.slideInterval) + 1,
      state.totalSlides
    );
    if (newSlide !== state.activeSlide) {
      changeSlide(newSlide);
    }
  };

  const changeSlide = (slideNum) => {
    state.activeSlide = slideNum;
    
    slides.forEach(slide => slide.classList.remove('active'));
    const targetSlide = document.querySelector(`.story-slide[data-slide="${slideNum}"]`);
    if (targetSlide) targetSlide.classList.add('active');
    
    dots.forEach(dot => dot.classList.remove('active'));
    const targetDot = document.querySelector(`.dot[data-go="${slideNum}"]`);
    if (targetDot) targetDot.classList.add('active');

    resetSlideInteractions(slideNum);
  };

  const seekBriefing = (slideNum) => {
    playClickSnd();
    let canSeek = true;
    for (let s = 1; s < slideNum; s++) {
      if (!state.briefingUnlocked[s]) {
        canSeek = false;
        break;
      }
    }
    
    if (canSeek) {
      state.briefingProgress = (slideNum - 1) * state.slideInterval;
      changeSlide(slideNum);
      updateBriefingUI();
      if (!state.isBriefingPlaying) {
        startBriefingTimer();
      }
    } else {
      alert("Please complete this step's interactive task to unlock the next phase of the journey!");
    }
  };

  if (playPauseBtn) {
    playPauseBtn.addEventListener('click', () => {
      playClickSnd();
      if (state.isBriefingPlaying) {
        pauseBriefingTimer();
      } else {
        startBriefingTimer();
      }
    });
  }

  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      const slideToGo = parseInt(dot.getAttribute('data-go'));
      seekBriefing(slideToGo);
    });
  });

  const completeBriefing = () => {
    if (timerId) clearInterval(timerId);
    
    // Auto-unlock final step if briefing completes
    state.briefingUnlocked[6] = true;

    theater.style.opacity = 0;
    setTimeout(() => {
      theater.classList.add('hidden');
      const roleSelection = document.getElementById('role-selection');
      if (roleSelection) {
        roleSelection.classList.remove('hidden');
        roleSelection.style.opacity = 1;
      }
    }, 600);
  };

  // Role Selection Logic
  const roleHeroBtn = document.getElementById('role-hero-btn');
  const rolePartnerBtn = document.getElementById('role-partner-btn');

  const selectRole = (role) => {
    playClickSnd();
    state.userRole = role;
    
    const roleSelection = document.getElementById('role-selection');
    if (roleSelection) {
      roleSelection.style.opacity = 0;
      setTimeout(() => {
        roleSelection.classList.add('hidden');
        applyRoleUI(role);
        
        appContainer.classList.remove('hidden');
        appContainer.style.opacity = 1;
        
        calculateImpact();
        initMapGrid();
        drawMap();
      }, 500);
    }
  };

  if (roleHeroBtn) roleHeroBtn.addEventListener('click', () => selectRole('hero'));
  if (rolePartnerBtn) rolePartnerBtn.addEventListener('click', () => selectRole('partner'));

  const applyRoleUI = (role) => {
    // Sliders
    const sBags = document.getElementById('slider-bags');
    const sShoes = document.getElementById('slider-shoes');
    const sJackets = document.getElementById('slider-jackets');
    const sWallets = document.getElementById('slider-wallets');

    if (role === 'hero') {
      document.getElementById('mobile-header-role').textContent = 'EVERYDAY HERO';
      document.getElementById('sidebar-hub-title').textContent = 'HERO HUB';
      document.getElementById('user-card-name').textContent = 'Everyday Hero';
      document.getElementById('user-card-role').textContent = 'CITIZEN #HERO';
      
      document.getElementById('calc-panel-title').textContent = 'Hero Impact Simulator';
      document.getElementById('calc-panel-desc').textContent = 'See the direct environmental impact of the recycled products you rescue.';
      
      document.getElementById('card-citizen-lbl').textContent = 'EVERYDAY HERO';
      document.getElementById('card-citizen-name').textContent = 'PROUD SUPPORTER';

      const rewardsHeader = document.getElementById('rewards-header');
      if (rewardsHeader) rewardsHeader.textContent = 'REDEEM STORE DISCOUNTS';

      document.getElementById('reward1-title').textContent = '10% Store Discount';
      document.getElementById('reward1-desc').textContent = 'Claim a 10% promo coupon code';
      document.getElementById('reward1-btn').textContent = 'REDEEM (0.020 CC)';

      document.getElementById('reward2-title').textContent = 'Agra Reserve Tree Tag';
      document.getElementById('reward2-desc').textContent = 'Add a customized name tag';
      document.getElementById('reward2-btn').textContent = 'REDEEM (0.050 CC)';

      // Set slider max for Hero
      if(sBags) { sBags.max = 10; sBags.step = 1; }
      if(sShoes) { sShoes.max = 10; sShoes.step = 1; }
      if(sJackets) { sJackets.max = 5; sJackets.step = 1; }
      if(sWallets) { sWallets.max = 15; sWallets.step = 1; }

    } else if (role === 'partner') {
      document.getElementById('mobile-header-role').textContent = 'CORPORATE #PARTNER';
      document.getElementById('sidebar-hub-title').textContent = 'PARTNER PORTAL';
      document.getElementById('user-card-name').textContent = 'Wholesale Partner';
      document.getElementById('user-card-role').textContent = 'B2B ACCOUNT';
      
      document.getElementById('calc-panel-title').textContent = 'ESG & Bulk Order Audit';
      document.getElementById('calc-panel-desc').textContent = 'Calculate large-scale carbon avoidance and corporate sustainability metrics for bulk orders.';

      document.getElementById('card-citizen-lbl').textContent = 'CORPORATE ID';
      document.getElementById('card-citizen-name').textContent = 'WHOLESALE PARTNER';

      const rewardsHeader = document.getElementById('rewards-header');
      if (rewardsHeader) rewardsHeader.textContent = 'REDEEM PARTNER BENEFITS';

      document.getElementById('reward1-title').textContent = 'Tier 2 Bulk Pricing';
      document.getElementById('reward1-desc').textContent = 'Unlock next tier wholesale discount';
      document.getElementById('reward1-btn').textContent = 'REDEEM (5.000 CC)';

      document.getElementById('reward2-title').textContent = 'B2B ESG Certificate';
      document.getElementById('reward2-desc').textContent = 'Official carbon reduction credential';
      document.getElementById('reward2-btn').textContent = 'REDEEM (10.000 CC)';

      // Set slider max for Partner
      if(sBags) { sBags.max = 500; sBags.step = 10; }
      if(sShoes) { sShoes.max = 500; sShoes.step = 10; }
      if(sJackets) { sJackets.max = 200; sJackets.step = 5; }
      if(sWallets) { sWallets.max = 1000; sWallets.step = 20; }
    }
  };

  if (skipBtn) skipBtn.addEventListener('click', () => { 
    playClickSnd(); 
    if (state.ledger.length === 0) {
      state.impact.credits = 0.050;
      state.ledger.push({ id: 'tx-001', date: '2026-06-03 13:21', type: 'gain', desc: 'Onboarding Briefing Complete', amount: 0.050 });
      updateWalletBalanceDisplays();
      updateLedgerUI();
    }
    completeBriefing(); 
  });

  if (replayBtn) {
    replayBtn.addEventListener('click', () => {
      playClickSnd();
      appContainer.style.opacity = 0;
      setTimeout(() => {
        appContainer.classList.add('hidden');
        theater.classList.remove('hidden');
        theater.style.opacity = 1;
        state.briefingProgress = 0;
        state.activeSlide = 1;
        
        // Reset interactive locks
        state.briefingUnlocked[2] = true;
        state.briefingUnlocked[3] = true;
        state.briefingUnlocked[4] = true;
        state.briefingUnlocked[5] = true;
        state.briefingUnlocked[6] = true;

        changeSlide(1);
        updateBriefingUI();
        startBriefingTimer();
      }, 500);
    });
  }


  // ==========================================================================
  // Interactive Briefing Canvas Engine (5 Physical Steps)
  // ==========================================================================
  const canvas = document.getElementById('theater-particles');
  let ctx = null;
  let animId = null;

  const initTheaterCanvas = () => {
    if (!canvas) return;
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    setupInteractionListeners();
    resetSlideInteractions(1);
    animate();
  };

  const resizeCanvas = () => {
    if (canvas) {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
  };

  const resetSlideInteractions = (slideNum) => {
    const w = canvas ? canvas.width : window.innerWidth;
    const h = canvas ? canvas.height : window.innerHeight;

    if (slideNum === 1) {
      // Intro: Elegant glowing constellation
      state.slide2.scraps = [];
      for (let i = 0; i < 60; i++) {
        state.slide2.scraps.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: Math.random() * 1.5 + 0.5,
          color: `rgba(197, 168, 128, ${Math.random() * 0.5 + 0.1})`,
          pulseOffset: Math.random() * Math.PI * 2
        });
      }
    } 
    else if (slideNum === 2) {
      // Step 1: Rescue (Holographic bin & organic offcuts)
      state.slide2.scraps = [];
      state.slide2.collectedCount = 0;
      
      const binR = 60;
      state.slide2.bin = {
        x: w / 2,
        y: h * 0.7,
        r: binR,
        pulse: 0
      };

      const colors = ['#5e3a1f', '#8b5a2b', '#3e2723', '#2a4d3f', '#1c2e26'];
      for (let i = 0; i < 15; i++) {
        // Create organic polygon points
        const points = [];
        const numPts = 5 + Math.floor(Math.random() * 4);
        for(let p=0; p<numPts; p++){
          const a = (p / numPts) * Math.PI * 2;
          const r = 10 + Math.random() * 10;
          points.push({x: Math.cos(a)*r, y: Math.sin(a)*r});
        }

        state.slide2.scraps.push({
          x: w * 0.1 + Math.random() * w * 0.8,
          y: h * 0.1 + Math.random() * h * 0.4,
          points: points,
          color: colors[Math.floor(Math.random() * colors.length)],
          collected: false,
          vx: 0,
          vy: 0,
          rotation: Math.random() * Math.PI,
          rotSpeed: (Math.random() - 0.5) * 0.05,
          trail: []
        });
      }
    } 
    else if (slideNum === 3) {
      // Step 2: Trim (Morphing blobs to gold-rimmed hexagons)
      state.slide3.scraps = [];
      state.slide3.trimmedCount = 0;
      
      const colors = ['#8b5a2b', '#5e3a1f', '#2a4d3f'];
      for (let i = 0; i < 6; i++) {
        const row = Math.floor(i / 3);
        const col = i % 3;
        
        // Base blob points
        const blob = [];
        const hex = [];
        for(let p=0; p<6; p++){
          const a = (p/6) * Math.PI * 2;
          blob.push({x: Math.cos(a)*(25 + Math.random()*15), y: Math.sin(a)*(25 + Math.random()*15)});
          hex.push({x: Math.cos(a)*30, y: Math.sin(a)*30});
        }

        state.slide3.scraps.push({
          x: w * 0.25 + col * (w * 0.25),
          y: h * 0.35 + row * (h * 0.2),
          blobPts: blob,
          hexPts: hex,
          trimmed: false,
          morphProgress: 0,
          color: colors[Math.floor(Math.random() * colors.length)],
          angle: Math.random() * Math.PI,
          particles: []
        });
      }
    } 
    else if (slideNum === 4) {
      // Step 3: Join (Kintsugi glowing bloom)
      state.slide4.drawPath = [];
      state.slide4.joinProgress = 0;
      state.slide4.shards = [];
      
      const centerX = w > 768 ? w * 0.65 : w / 2;
      const centerY = h * 0.45;
      
      for (let i = 0; i < 6; i++) {
        const angle = (i * Math.PI) / 3;
        state.slide4.shards.push({
          x: centerX + Math.cos(angle) * 75,
          y: centerY + Math.sin(angle) * 75,
          angle: angle,
          color: '#5e3a1f'
        });
      }
    } 
    else if (slideNum === 5) {
      // Step 4: Stitch (Glowing needles & elegant tracing)
      state.slide5.stitchCount = 0;
      state.slide5.showBag = false;
      state.slide5.bagScale = 0;
      state.slide5.traceProgress = 0;
      
      const centerX = w > 768 ? w * 0.65 : w / 2;
      const centerY = h * 0.45;
      
      state.slide5.needles = [
        { x: centerX - 80, y: centerY - 80, clicked: false, ring: 0 },
        { x: centerX + 80, y: centerY - 80, clicked: false, ring: 0 },
        { x: centerX + 80, y: centerY + 80, clicked: false, ring: 0 },
        { x: centerX - 80, y: centerY + 80, clicked: false, ring: 0 }
      ];
      state.slide5.stitches = [];
    } 
    else if (slideNum === 6) {
      // Step 5: Impact (Glowing tree & particles)
      state.slide6.seedTapped = false;
      state.slide6.treeGrown = false;
      state.slide6.sproutProgress = 0;
      state.slide6.particles = [];
      for(let i=0; i<30; i++) {
        state.slide6.particles.push({
          x: (w > 768 ? w * 0.65 : w / 2) + (Math.random()-0.5)*80,
          y: (h*0.55) - 30 - Math.random()*80,
          vx: (Math.random()-0.5)*0.5,
          vy: -Math.random()*1.5 - 0.5,
          life: Math.random(),
          active: false
        });
      }
    }
  };

  // Interaction handlers (Touch + Mouse)
  const setupInteractionListeners = () => {
    // Theater canvas is completely non-interactive during briefing
  };

  // Canvas Anim Loops
  const animate = () => {
    if (!ctx || !canvas) return;
    animId = requestAnimationFrame(animate);

    const w = canvas.width;
    const h = canvas.height;

    // Mood background color shifts
    if (state.activeSlide === 2) {
      ctx.fillStyle = '#111512'; // dark recycle waste look
    } else {
      ctx.fillStyle = '#0c1d13'; // premium emerald
    }
    ctx.fillRect(0, 0, w, h);

    // SLIDE 1: Cover drift
    if (state.activeSlide === 1) {
      state.slide2.scraps.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx = -p.vx;
        if (p.y < 0 || p.y > h) p.vy = -p.vy;
        p.pulseOffset += 0.02;

        ctx.shadowBlur = 8;
        ctx.shadowColor = 'var(--accent)';
        ctx.fillStyle = p.color;
        
        const r = p.radius + Math.sin(p.pulseOffset) * 0.5;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r > 0 ? r : 0, 0, Math.PI * 2);
        ctx.fill();

        // Connect nearby particles
        state.slide2.scraps.forEach(p2 => {
          const d = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (d < 60) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(197, 168, 128, ${0.15 * (1 - d/60)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });
      ctx.shadowBlur = 0;
    }

    // SLIDE 2: Step 1 (Rescue bin and offcuts)
    if (state.activeSlide === 2) {
      const bin = state.slide2.bin;
      bin.pulse += 0.05;

      // Draw holographic circular bin
      ctx.shadowBlur = 15;
      ctx.shadowColor = 'var(--accent)';
      ctx.strokeStyle = `rgba(197, 168, 128, ${0.6 + Math.sin(bin.pulse)*0.2})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bin.x, bin.y, bin.r, 0, Math.PI * 2);
      ctx.stroke();
      
      const grad = ctx.createRadialGradient(bin.x, bin.y, 0, bin.x, bin.y, bin.r);
      grad.addColorStop(0, 'rgba(197, 168, 128, 0.2)');
      grad.addColorStop(1, 'rgba(197, 168, 128, 0.0)');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.fillStyle = 'var(--accent)';
      ctx.font = '10px Space Mono';
      ctx.textAlign = 'center';
      ctx.fillText('CIRCULAR PORTAL', bin.x, bin.y + 4);
      ctx.shadowBlur = 0;

      // Draw and attract organic offcuts
      state.slide2.scraps.forEach(s => {
        if (!s.collected) {
          const dx = bin.x - s.x;
          const dy = bin.y - s.y;
          const dist = Math.hypot(dx, dy);
          
          if (dist > 20) {
            s.vx += (dx / dist) * 0.15;
            s.vy += (dy / dist) * 0.15;
            // dampening
            s.vx *= 0.95;
            s.vy *= 0.95;
            
            s.x += s.vx;
            s.y += s.vy;
            s.rotation += s.rotSpeed;

            s.trail.push({x: s.x, y: s.y});
            if (s.trail.length > 5) s.trail.shift();
          } else {
            s.collected = true;
            state.slide2.collectedCount++;
            playClickSnd();
          }

          if (s.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(s.trail[0].x, s.trail[0].y);
            for(let i=1; i<s.trail.length; i++) ctx.lineTo(s.trail[i].x, s.trail[i].y);
            ctx.strokeStyle = s.color;
            ctx.lineWidth = 2;
            ctx.stroke();
          }

          ctx.save();
          ctx.translate(s.x, s.y);
          ctx.rotate(s.rotation);
          ctx.fillStyle = s.color;
          ctx.beginPath();
          ctx.moveTo(s.points[0].x, s.points[0].y);
          for(let p=1; p<s.points.length; p++) ctx.lineTo(s.points[p].x, s.points[p].y);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      });
    }

    // SLIDE 3: Step 2 (Trimming raw scraps)
    if (state.activeSlide === 3) {
      // Auto-trim fragments over time
      const slide3Time = (state.briefingProgress - 10) / state.slideInterval;
      state.slide3.scraps.forEach((s, idx) => {
        if (!s.trimmed && slide3Time > (idx + 1) / 7) {
          s.trimmed = true;
          state.slide3.trimmedCount++;
          playClickSnd();
          
          // emit spark particles
          for(let i=0; i<8; i++){
            s.particles.push({
              x: s.x, y: s.y,
              vx: (Math.random()-0.5)*4,
              vy: (Math.random()-0.5)*4,
              life: 1.0
            });
          }
        }
        
        if (s.trimmed && s.morphProgress < 1.0) {
          s.morphProgress += 0.1;
        }
      });

      state.slide3.scraps.forEach(s => {
        ctx.fillStyle = s.color;
        ctx.beginPath();
        
        if (!s.trimmed) {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
          ctx.lineWidth = 1;
          const a = s.angle;
          for (let i = 0; i < 6; i++) {
            const bx = Math.cos(a)*s.blobPts[i].x - Math.sin(a)*s.blobPts[i].y;
            const by = Math.sin(a)*s.blobPts[i].x + Math.cos(a)*s.blobPts[i].y;
            if (i === 0) ctx.moveTo(s.x + bx, s.y + by);
            else ctx.lineTo(s.x + bx, s.y + by);
          }
        } else {
          // interpolate between blob and hex
          ctx.strokeStyle = `rgba(197, 168, 128, ${0.2 + s.morphProgress*0.8})`;
          ctx.lineWidth = 1 + s.morphProgress;
          ctx.shadowBlur = 10 * s.morphProgress;
          ctx.shadowColor = 'var(--accent)';
          
          const a = s.angle;
          for (let i = 0; i < 6; i++) {
            const bx = Math.cos(a)*s.blobPts[i].x - Math.sin(a)*s.blobPts[i].y;
            const by = Math.sin(a)*s.blobPts[i].x + Math.cos(a)*s.blobPts[i].y;
            const hx = Math.cos(a)*s.hexPts[i].x - Math.sin(a)*s.hexPts[i].y;
            const hy = Math.sin(a)*s.hexPts[i].x + Math.cos(a)*s.hexPts[i].y;
            
            const px = s.x + bx + (hx - bx) * s.morphProgress;
            const py = s.y + by + (hy - by) * s.morphProgress;
            
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // particles
        for(let i=s.particles.length-1; i>=0; i--){
          let p = s.particles[i];
          p.x += p.vx; p.y += p.vy;
          p.life -= 0.05;
          if(p.life <= 0) s.particles.splice(i,1);
          else {
            ctx.fillStyle = `rgba(197, 168, 128, ${p.life})`;
            ctx.fillRect(p.x, p.y, 2, 2);
          }
        }
      });
    }

    // SLIDE 4: Step 3 (Gold Resin Fusion)
    if (state.activeSlide === 4) {
      const centerX = w > 768 ? w * 0.65 : w / 2;
      const centerY = h * 0.45;
      
      const slide4Time = (state.briefingProgress - 15) / state.slideInterval;
      if (slide4Time > 0) {
        const angle = slide4Time * Math.PI * 3.5;
        const radius = 50 + Math.sin(angle * 2) * 20;
        const px = centerX + Math.cos(angle) * radius;
        const py = centerY + Math.sin(angle) * radius;
        
        if (state.slide4.drawPath.length === 0 || Math.hypot(px - state.slide4.drawPath[state.slide4.drawPath.length-1].x, py - state.slide4.drawPath[state.slide4.drawPath.length-1].y) > 8) {
          if (slide4Time < 0.9) {
            state.slide4.drawPath.push({ x: px, y: py });
            state.slide4.joinProgress = Math.min(slide4Time / 0.8, 1);
          }
        }
      }

      const gap = 20 * (1 - state.slide4.joinProgress);

      state.slide4.shards.forEach((shard, idx) => {
        const offsetAngle = shard.angle;
        const sx = centerX + Math.cos(offsetAngle) * (45 + gap);
        const sy = centerY + Math.sin(offsetAngle) * (45 + gap);

        const grad = ctx.createRadialGradient(sx, sy, 10, sx, sy, 60);
        grad.addColorStop(0, '#5e3a1f');
        grad.addColorStop(1, '#2f1a0b');
        ctx.fillStyle = grad;
        
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
          const a = offsetAngle - Math.PI/6 + (i * Math.PI)/18;
          const r = (i === 0 || i === 3) ? 25 : 60;
          const px = sx + Math.cos(a) * r;
          const py = sy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = `rgba(197, 168, 128, ${0.1 + state.slide4.joinProgress*0.4})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      });

      if (state.slide4.drawPath.length > 1) {
        ctx.strokeStyle = '#e6c888';
        ctx.lineWidth = 4 + Math.sin(Date.now()/150)*2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.shadowColor = '#d4af37';
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.moveTo(state.slide4.drawPath[0].x, state.slide4.drawPath[0].y);
        for (let i = 1; i < state.slide4.drawPath.length; i++) {
          ctx.lineTo(state.slide4.drawPath[i].x, state.slide4.drawPath[i].y);
        }
        ctx.stroke();
        
        ctx.shadowBlur = 0;
      }
    }

    // SLIDE 5: Step 4 (Stitching & crafting bag)
    if (state.activeSlide === 5) {
      const centerX = w > 768 ? w * 0.65 : w / 2;
      const centerY = h * 0.45;

      const slide5Time = (state.briefingProgress - 20) / state.slideInterval;
      if (slide5Time > 0) {
        state.slide5.needles.forEach((n, idx) => {
          if (!n.clicked && slide5Time > (idx + 1) / 5) {
            n.clicked = true;
            state.slide5.stitchCount++;
            playClickSnd();
            state.slide5.stitches.push({ x: n.x, y: n.y });
            
            if (state.slide5.stitchCount >= 4) {
              state.slide5.showBag = true;
            }
          }
          if (n.clicked && n.ring < 30) n.ring += 1.5;
        });

        if (state.slide5.showBag && state.slide5.bagScale < 1.0) {
          state.slide5.bagScale += 0.05;
        }
        if (state.slide5.showBag && state.slide5.traceProgress < 1.0) {
          state.slide5.traceProgress += 0.02;
        }
      }

      if (!state.slide5.showBag) {
        const grad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, 80);
        grad.addColorStop(0, '#8b5a2b');
        grad.addColorStop(1, '#3e2723');
        ctx.fillStyle = grad;
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, 80, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(197, 168, 128, 0.3)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        if (state.slide5.stitches.length > 0) {
          ctx.strokeStyle = '#e6c888';
          ctx.lineWidth = 2.5;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'var(--accent)';
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.moveTo(state.slide5.stitches[0].x, state.slide5.stitches[0].y);
          for (let i = 1; i < state.slide5.stitches.length; i++) {
            ctx.lineTo(state.slide5.stitches[i].x, state.slide5.stitches[i].y);
          }
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.shadowBlur = 0;
        }

        state.slide5.needles.forEach(n => {
          if (!n.clicked) {
            ctx.fillStyle = 'var(--accent)';
            ctx.shadowBlur = 10;
            ctx.shadowColor = 'var(--accent)';
            ctx.beginPath();
            ctx.arc(n.x, n.y, 6, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = 'rgba(197, 168, 128, 0.6)';
            ctx.lineWidth = 1.5;
            const sc = 1.0 + Math.sin(Date.now() / 150) * 0.3;
            ctx.beginPath();
            ctx.arc(n.x, n.y, 14 * sc, 0, Math.PI * 2);
            ctx.stroke();
          } else if (n.ring < 30) {
            ctx.strokeStyle = `rgba(197, 168, 128, ${1.0 - n.ring/30})`;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(n.x, n.y, n.ring, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      } 
      else {
        const sc = state.slide5.bagScale;
        const trace = state.slide5.traceProgress;
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(sc, sc);

        ctx.strokeStyle = 'var(--accent)';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = 'var(--accent)';
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        
        // bag path
        const path = new Path2D();
        path.arc(0, -20, 50, Math.PI, 0);
        path.moveTo(-60, -10);
        path.lineTo(60, -10);
        path.lineTo(60, 50);
        path.quadraticCurveTo(60, 70, 40, 70);
        path.lineTo(-40, 70);
        path.quadraticCurveTo(-60, 70, -60, 50);
        path.closePath();

        ctx.fillStyle = 'rgba(12, 29, 19, 0.8)';
        ctx.fill(path);

        // draw partial stroke for trace effect
        ctx.setLineDash([800]);
        ctx.lineDashOffset = 800 * (1 - trace);
        ctx.stroke(path);
        ctx.setLineDash([]);
        
        if (trace > 0.8) {
          ctx.strokeStyle = 'rgba(197, 168, 128, 0.7)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(-60, 20);
          ctx.lineTo(-20, 10);
          ctx.lineTo(10, 45);
          ctx.lineTo(60, 30);
          ctx.stroke();
          
          ctx.fillStyle = 'var(--accent)';
          ctx.shadowBlur = 8;
          ctx.fillRect(-10, 25, 20, 16);
        }

        ctx.restore();
      }
    }

    // SLIDE 6: Step 5 (Agra Forestry Sprout Seed)
    if (state.activeSlide === 6) {
      const centerX = w > 768 ? w * 0.65 : w / 2;
      const centerY = h * 0.55;

      const slide6Time = (state.briefingProgress - 25) / state.slideInterval;
      if (slide6Time > 0.2 && !state.slide6.seedTapped) {
        state.slide6.seedTapped = true;
        playSuccessSnd();
        
        if (state.ledger.length === 0) {
          state.impact.credits = 0.050;
          state.ledger.unshift({
            id: 'tx-onboarding',
            date: new Date().toISOString().replace('T', ' ').substring(0, 16),
            type: 'gain',
            desc: 'Onboarding Briefing Complete',
            amount: 0.050
          });
          updateWalletBalanceDisplays();
          updateLedgerUI();
        }
      }

      if (state.slide6.seedTapped && !state.slide6.treeGrown) {
        state.slide6.sproutProgress += 0.015;
        if (state.slide6.sproutProgress >= 1.0) {
          state.slide6.sproutProgress = 1.0;
          state.slide6.treeGrown = true;
          playSuccessSnd();
        }
      }

      if (!state.slide6.seedTapped) {
        ctx.fillStyle = '#55d594';
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#55d594';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(85, 213, 148, 0.4)';
        ctx.lineWidth = 2;
        const scale = 1.0 + Math.sin(Date.now() / 200) * 0.2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, 24 * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      } 
      else {
        const p = state.slide6.sproutProgress;
        
        ctx.strokeStyle = '#c5a880';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#c5a880';
        ctx.lineWidth = 4 * p;
        ctx.lineCap = 'round';
        
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + 30);
        ctx.quadraticCurveTo(centerX - 10*p, centerY + 10 - 20*p, centerX, centerY + 30 - 60 * p);
        ctx.stroke();
        ctx.shadowBlur = 0;

        if (p > 0.5) {
          const lp = (p - 0.5) * 2; // leaf progress 0 to 1
          ctx.fillStyle = 'rgba(85, 213, 148, 0.9)';
          ctx.shadowBlur = 15;
          ctx.shadowColor = 'rgba(85, 213, 148, 0.8)';
          ctx.beginPath();
          ctx.arc(centerX, centerY - 25*lp, 20*lp, 0, Math.PI * 2);
          ctx.arc(centerX - 15*lp, centerY - 15*lp, 15*lp, 0, Math.PI * 2);
          ctx.arc(centerX + 15*lp, centerY - 15*lp, 15*lp, 0, Math.PI * 2);
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        
        if (state.slide6.treeGrown) {
          state.slide6.particles.forEach(pt => {
            if(!pt.active && Math.random() < 0.05) pt.active = true;
            if(pt.active) {
              pt.y += pt.vy;
              pt.x += pt.vx;
              pt.life -= 0.01;
              if (pt.life <= 0) {
                pt.y = centerY - 30;
                pt.x = centerX + (Math.random()-0.5)*40;
                pt.life = 1.0;
              }
              ctx.fillStyle = `rgba(85, 213, 148, ${pt.life})`;
              ctx.beginPath();
              ctx.arc(pt.x, pt.y, 2, 0, Math.PI * 2);
              ctx.fill();
            }
          });
        }
      }
    }
  };


  // ==========================================================================
  // Synchronized Dashboard Navigation (Desktop + Mobile tab bars)
  // ==========================================================================
  const desktopNavs = document.querySelectorAll('.nav-item');
  const mobileNavs = document.querySelectorAll('.mobile-nav-item');
  const panels = document.querySelectorAll('.tab-panel');

  const switchTab = (tabName) => {
    desktopNavs.forEach(nav => {
      nav.classList.remove('active');
      if (nav.getAttribute('data-tab') === tabName) nav.classList.add('active');
    });

    mobileNavs.forEach(nav => {
      nav.classList.remove('active');
      if (nav.getAttribute('data-tab') === tabName) nav.classList.add('active');
    });

    panels.forEach(p => {
      p.classList.remove('active');
      if (p.getAttribute('id') === `tab-${tabName}`) p.classList.add('active');
    });

    if (tabName === 'map') {
      setTimeout(() => drawMap(), 100);
    }
  };

  desktopNavs.forEach(nav => {
    nav.addEventListener('click', () => {
      playClickSnd();
      switchTab(nav.getAttribute('data-tab'));
    });
  });

  mobileNavs.forEach(nav => {
    nav.addEventListener('click', () => {
      playClickSnd();
      switchTab(nav.getAttribute('data-tab'));
    });
  });


  // ==========================================================================
  // TAB 1: Sandbox Environmental Calculator
  // ==========================================================================
  const sliderBags = document.getElementById('slider-bags');
  const sliderShoes = document.getElementById('slider-shoes');
  const sliderJackets = document.getElementById('slider-jackets');
  const sliderWallets = document.getElementById('slider-wallets');

  const valBags = document.getElementById('val-bags');
  const valShoes = document.getElementById('val-shoes');
  const valJackets = document.getElementById('val-jackets');
  const valWallets = document.getElementById('val-wallets');

  const metricCo2 = document.getElementById('metric-co2');
  const metricWaste = document.getElementById('metric-waste');
  const metricTrees = document.getElementById('metric-trees');
  const metricCredits = document.getElementById('metric-credits');

  const eqDriving = document.getElementById('eq-driving');
  const eqBottles = document.getElementById('eq-bottles');
  const eqCharge = document.getElementById('eq-charge');

  const handleSliderChange = (e, valElement, key) => {
    const val = parseInt(e.target.value);
    valElement.textContent = val;
    state.inputs[key] = val;
    calculateImpact();
  };

  sliderBags.addEventListener('input', (e) => handleSliderChange(e, valBags, 'bags'));
  sliderShoes.addEventListener('input', (e) => handleSliderChange(e, valShoes, 'shoes'));
  sliderJackets.addEventListener('input', (e) => handleSliderChange(e, valJackets, 'jackets'));
  sliderWallets.addEventListener('input', (e) => handleSliderChange(e, valWallets, 'wallets'));

  const calculateImpact = () => {
    const rawCo2 = (state.inputs.bags * 4.8) + (state.inputs.shoes * 4.4) + (state.inputs.jackets * 9.8) + (state.inputs.wallets * 1.2);
    const rawWaste = (state.inputs.bags * 1.1) + (state.inputs.shoes * 0.9) + (state.inputs.jackets * 2.2) + (state.inputs.wallets * 0.15);
    const rawTrees = rawCo2 > 0 ? Math.ceil(rawCo2 / 2.0) : 0;
    
    animateTicker(metricCo2, state.impact.co2, rawCo2, 1, 'KG');
    animateTicker(metricWaste, state.impact.waste, rawWaste, 1, 'KG');
    animateTicker(metricTrees, state.impact.trees, rawTrees, 0, 'UNITS');

    // Base credits (0.050 reward) + sandbox calculation
    const rawCredits = 0.050 + (rawCo2 / 10.0);
    animateTicker(metricCredits, state.impact.credits, rawCredits, 3, 'CC');

    const drivingMiles = rawCo2 * 2.5;
    const plasticBottles = rawWaste * 45;
    const smartphoneHours = rawCo2 * 1200;

    eqDriving.textContent = `${drivingMiles.toFixed(1)} miles`;
    eqBottles.textContent = `${Math.round(plasticBottles)} bottles`;
    eqCharge.textContent = `${Math.round(smartphoneHours).toLocaleString()} hours`;

    state.impact.co2 = rawCo2;
    state.impact.waste = rawWaste;
    state.impact.trees = rawTrees;
    state.impact.credits = rawCredits;

    updateWalletBalanceDisplays();
  };

  const animateTicker = (element, start, end, decimals = 0, suffix = '') => {
    let current = start;
    const duration = 400; // ms
    const steps = 15;
    const increment = (end - start) / steps;
    const intervalTime = duration / steps;
    let stepCount = 0;

    const tickerTimer = setInterval(() => {
      current += increment;
      stepCount++;
      
      if (stepCount >= steps) {
        clearInterval(tickerTimer);
        current = end;
      }
      
      element.innerHTML = `${current.toFixed(decimals)} <span class="unit">${suffix}</span>`;
    }, intervalTime);
  };


  // ==========================================================================
  // TAB 2: Interactive Reforestation Map (Tree Tracker)
  // ==========================================================================
  const mapCanvas = document.getElementById('reforest-map-canvas');
  const inspectorContent = document.getElementById('inspector-content');
  const plantSeedBtn = document.getElementById('plant-seed-btn');
  let ctxMap = null;

  const initMapGrid = () => {
    if (!mapCanvas) return;
    ctxMap = mapCanvas.getContext('2d');
    
    state.mapGrid.plots = [];
    const zones = ['Zone A-12', 'Zone B-14', 'Zone C-03', 'Zone D-08'];
    const products = ['Mosaic Satchel', 'Patchwork Runner', 'Eco-Utility Jacket', 'Classic Bifold'];

    for (let r = 0; r < state.mapGrid.rows; r++) {
      for (let c = 0; c < state.mapGrid.cols; c++) {
        let plotStatus = 'empty';
        let plantedDate = '';
        let treeId = '';
        let orderRef = '';
        
        const rand = Math.random();
        if (rand < 0.10) {
          plotStatus = 'tree';
          plantedDate = '2026-04-18';
          treeId = `EK-TR-${Math.floor(1000 + Math.random() * 9000)}`;
          orderRef = `ord-${Math.random().toString(36).substring(2, 7)}`;
        } else if (rand < 0.20) {
          plotStatus = 'sapling';
          plantedDate = '2026-05-12';
          treeId = `EK-TR-${Math.floor(1000 + Math.random() * 9000)}`;
          orderRef = `ord-${Math.random().toString(36).substring(2, 7)}`;
        } else if (rand < 0.25) {
          plotStatus = 'seed';
          plantedDate = '2026-06-01';
          treeId = `EK-TR-${Math.floor(1000 + Math.random() * 9000)}`;
          orderRef = `ord-${Math.random().toString(36).substring(2, 7)}`;
        }

        state.mapGrid.plots.push({
          col: c,
          row: r,
          status: plotStatus,
          coordinate: `${String.fromCharCode(65 + r)}-${c + 1}`,
          zone: zones[Math.floor(Math.random() * zones.length)],
          date: plantedDate,
          id: treeId,
          fundedBy: plotStatus !== 'empty' ? products[Math.floor(Math.random() * products.length)] : '',
          order: orderRef,
          growProgress: 1.0
        });
      }
    }
  };

  const drawMap = () => {
    if (!ctxMap || !mapCanvas) return;
    
    const cellS = state.mapGrid.cellSize;
    const px = state.mapGrid.paddingX;
    const py = state.mapGrid.paddingY;

    ctxMap.clearRect(0, 0, mapCanvas.width, mapCanvas.height);
    
    ctxMap.strokeStyle = 'rgba(197, 168, 128, 0.05)';
    ctxMap.lineWidth = 1;
    for (let c = 0; c <= state.mapGrid.cols; c++) {
      ctxMap.beginPath();
      ctxMap.moveTo(px + c * cellS, py);
      ctxMap.lineTo(px + c * cellS, py + state.mapGrid.rows * cellS);
      ctxMap.stroke();
    }
    for (let r = 0; r <= state.mapGrid.rows; r++) {
      ctxMap.beginPath();
      ctxMap.moveTo(px, py + r * cellS);
      ctxMap.lineTo(px + state.mapGrid.cols * cellS, py + r * cellS);
      ctxMap.stroke();
    }

    ctxMap.fillStyle = 'rgba(197, 168, 128, 0.4)';
    ctxMap.font = '10px Space Mono';
    ctxMap.textAlign = 'center';
    ctxMap.textBaseline = 'middle';
    
    for (let c = 0; c < state.mapGrid.cols; c++) {
      ctxMap.fillText((c + 1).toString(), px + c * cellS + cellS / 2, py - 12);
    }
    for (let r = 0; r < state.mapGrid.rows; r++) {
      ctxMap.fillText(String.fromCharCode(65 + r), px - 15, py + r * cellS + cellS / 2);
    }

    state.mapGrid.plots.forEach(plot => {
      const cx = px + plot.col * cellS + cellS / 2;
      const cy = py + plot.row * cellS + cellS / 2;

      if (state.mapGrid.selectedPlot === plot) {
        ctxMap.strokeStyle = 'var(--accent)';
        ctxMap.lineWidth = 1.5;
        ctxMap.strokeRect(px + plot.col * cellS + 3, py + plot.row * cellS + 3, cellS - 6, cellS - 6);
      }

      if (plot.status === 'tree') {
        ctxMap.fillStyle = '#b09168';
        ctxMap.fillRect(cx - 1.5, cy + 2, 3, 10);
        ctxMap.fillStyle = 'rgba(42, 157, 143, 0.85)';
        ctxMap.beginPath();
        ctxMap.arc(cx, cy - 2, 10 * plot.growProgress, 0, Math.PI * 2);
        ctxMap.fill();
      } 
      else if (plot.status === 'sapling') {
        ctxMap.fillStyle = '#b09168';
        ctxMap.fillRect(cx - 1, cy + 4, 2, 6);
        ctxMap.fillStyle = 'rgba(197, 168, 128, 0.9)';
        ctxMap.beginPath();
        ctxMap.ellipse(cx - 2, cy + 2, 3 * plot.growProgress, 1.5 * plot.growProgress, -Math.PI / 4, 0, Math.PI * 2);
        ctxMap.ellipse(cx + 2, cy + 2, 3 * plot.growProgress, 1.5 * plot.growProgress, Math.PI / 4, 0, Math.PI * 2);
        ctxMap.fill();
      } 
      else if (plot.status === 'seed') {
        ctxMap.fillStyle = '#d8f3dc';
        ctxMap.beginPath();
        ctxMap.arc(cx, cy + 6, 3 * plot.growProgress, 0, Math.PI * 2);
        ctxMap.fill();
      }
      else {
        ctxMap.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctxMap.beginPath();
        ctxMap.arc(cx, cy, 1.5, 0, Math.PI * 2);
        ctxMap.fill();
      }
    });
  };

  const getClickedPlot = (clientX, clientY) => {
    if (!mapCanvas) return null;
    const rect = mapCanvas.getBoundingClientRect();
    const scaleX = mapCanvas.width / rect.width;
    const scaleY = mapCanvas.height / rect.height;
    
    const clickX = (clientX - rect.left) * scaleX;
    const clickY = (clientY - rect.top) * scaleY;

    const px = state.mapGrid.paddingX;
    const py = state.mapGrid.paddingY;
    const cellS = state.mapGrid.cellSize;

    if (clickX < px || clickX > px + state.mapGrid.cols * cellS || clickY < py || clickY > py + state.mapGrid.rows * cellS) {
      return null;
    }

    const col = Math.floor((clickX - px) / cellS);
    const row = Math.floor((clickY - py) / cellS);

    return state.mapGrid.plots.find(p => p.col === col && p.row === row);
  };

  const inspectPlot = (plot) => {
    if (!plot) return;
    
    if (plot.status === 'empty') {
      inspectorContent.innerHTML = `
        <div class="inspector-details">
          <div class="insp-row"><span class="insp-lbl">COORDINATE</span><span class="insp-val font-mono">${plot.coordinate}</span></div>
          <div class="insp-row"><span class="insp-lbl">STATUS</span><span class="insp-val font-mono">UNOCCUPIED</span></div>
          <p class="text-xs text-muted mt-3">Plot vacant. Tap 'Plant Seed' below to sponsor circular reforestation at this plot.</p>
        </div>
      `;
    } else {
      const statusTitle = plot.status.toUpperCase();
      let statusClass = `status-${plot.status}`;
      
      inspectorContent.innerHTML = `
        <div class="inspector-details">
          <div class="insp-row"><span class="insp-lbl">PLOT</span><span class="insp-val font-mono">${plot.coordinate}</span></div>
          <div class="insp-row"><span class="insp-lbl">GROWTH STATE</span><span class="insp-val ${statusClass} font-mono">${statusTitle}</span></div>
          <div class="insp-row"><span class="insp-lbl">REFOREST ZONE</span><span class="insp-val">${plot.zone}</span></div>
          <div class="insp-row"><span class="insp-lbl">TREE ID</span><span class="insp-val font-mono">${plot.id}</span></div>
          <div class="insp-row"><span class="insp-lbl">FUNDED VIA</span><span class="insp-val font-serif text-xs">${plot.fundedBy}</span></div>
          <div class="insp-row"><span class="insp-lbl">PLANTED DATE</span><span class="insp-val font-mono">${plot.date}</span></div>
        </div>
      `;
    }
  };

  if (mapCanvas) {
    const mapAction = (e, clientX, clientY) => {
      const plot = getClickedPlot(clientX, clientY);
      if (plot) {
        e.preventDefault();
        playClickSnd();
        state.mapGrid.selectedPlot = plot;
        inspectPlot(plot);
        drawMap();
      }
    };

    mapCanvas.addEventListener('click', (e) => {
      mapAction(e, e.clientX, e.clientY);
    });

    mapCanvas.addEventListener('touchstart', (e) => {
      if (e.touches.length > 0) {
        const t = e.touches[0];
        mapAction(e, t.clientX, t.clientY);
      }
    });
  }

  if (plantSeedBtn) {
    plantSeedBtn.addEventListener('click', () => {
      const plot = state.mapGrid.selectedPlot;
      if (!plot) {
        alert('Please tap an Empty Plot coordinate on the grid first!');
        return;
      }

      if (plot.status !== 'empty') {
        alert('Plot coordinate is occupied. Please select an empty slot.');
        return;
      }

      if (state.impact.credits < 0.010) {
        alert('Insufficient CC balance. Earn carbon credits by simulating circular accessory volumes on the Calculator tab first!');
        return;
      }

      state.impact.credits -= 0.010;
      updateWalletBalanceDisplays();
      playSuccessSnd();

      const newTx = {
        id: `tx-${Math.floor(1000 + Math.random() * 9000)}`,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        type: 'spend',
        desc: `Planted Seed at Plot ${plot.coordinate}`,
        amount: 0.010
      };
      state.ledger.unshift(newTx);
      updateLedgerUI();

      plot.status = 'seed';
      plot.date = new Date().toISOString().substring(0, 10);
      plot.id = `EK-TR-${Math.floor(1000 + Math.random() * 9000)}`;
      plot.fundedBy = 'QR Customer Exchange';
      plot.growProgress = 0.2;
      
      inspectPlot(plot);
      drawMap();

      let step = 0;
      const growthInterval = setInterval(() => {
        plot.growProgress += 0.2;
        if (plot.growProgress >= 1.0) {
          plot.growProgress = 1.0;
          step++;
          
          if (step === 1) {
            plot.status = 'sapling';
            plot.growProgress = 0.3;
            playSuccessSnd();
          } else if (step === 2) {
            plot.status = 'tree';
            plot.growProgress = 0.4;
            playSuccessSnd();
            clearInterval(growthInterval);
          }
        }
        inspectPlot(plot);
        drawMap();
      }, 400);
    });
  }


  // ==========================================================================
  // TAB 3: Green Credit Wallet
  // ==========================================================================
  const cardCreditsDisplay = document.getElementById('card-credits-display');
  const walletCard = document.getElementById('eco-credit-card');
  const ledgerHistoryList = document.getElementById('ledger-history-list');

  const updateWalletBalanceDisplays = () => {
    if (cardCreditsDisplay) {
      cardCreditsDisplay.textContent = state.impact.credits.toFixed(3);
    }
  };

  if (walletCard) {
    walletCard.addEventListener('mousemove', (e) => {
      const rect = walletCard.getBoundingClientRect();
      const x = e.clientX - rect.left - rect.width/2;
      const y = e.clientY - rect.top - rect.height/2;
      const rotY = (x / (rect.width/2)) * 12;
      const rotX = -(y / (rect.height/2)) * 12;
      walletCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
    });

    walletCard.addEventListener('mouseleave', () => {
      walletCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
    });

    walletCard.addEventListener('click', () => {
      playClickSnd();
      const currentTransform = walletCard.style.transform;
      if (currentTransform.includes('rotateY(180deg)')) {
        walletCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
      } else {
        walletCard.style.transform = 'rotateX(0deg) rotateY(180deg)';
      }
    });
  }

  const updateLedgerUI = () => {
    if (!ledgerHistoryList) return;
    ledgerHistoryList.innerHTML = '';

    if (state.ledger.length === 0) {
      ledgerHistoryList.innerHTML = '<p class="text-muted italic text-center p-4">No logged transactions</p>';
      return;
    }

    state.ledger.forEach(item => {
      const isGain = item.type === 'gain';
      const op = isGain ? '+' : '-';
      const itemClass = isGain ? 'gain' : 'spend';
      
      const el = document.createElement('div');
      el.className = `ledger-item ${itemClass}`;
      el.innerHTML = `
        <div class="ledger-details">
          <span class="ledger-date">[${item.date}]</span>
          <span class="ledger-desc">${item.desc}</span>
        </div>
        <span class="ledger-amount">${op}${item.amount.toFixed(3)} CC</span>
      `;
      ledgerHistoryList.appendChild(el);
    });
  };

  const redeemBtns = document.querySelectorAll('.redeem-btn');
  redeemBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const cost = parseFloat(btn.getAttribute('data-cost'));
      const reward = btn.getAttribute('data-reward');
      const label = btn.parentElement.querySelector('h4').textContent;

      if (state.impact.credits < cost) {
        alert('Insufficient CC balance to redeem. Simulate circular accessory quantities inside the Sandbox tab to accumulate credits first!');
        return;
      }

      playClickSnd();
      const confirmRedeem = confirm(`Exchange ${cost.toFixed(3)} CC for "${label}"?`);
      if (confirmRedeem) {
        state.impact.credits -= cost;
        updateWalletBalanceDisplays();
        playSuccessSnd();

        const newTx = {
          id: `tx-${Math.floor(1000 + Math.random() * 9000)}`,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16),
          type: 'spend',
          desc: `Redeemed: ${label}`,
          amount: cost
        };
        state.ledger.unshift(newTx);
        updateLedgerUI();

        let code = '';
        if (reward.includes('MOCK')) {
          code = reward.split('-')[0] + '-' + Math.floor(100000 + Math.random() * 900000);
        }
        alert(`REDEEMED SUCCESSFULLY!\n\nUse coupon code:\n${code}\nat checkout. Code saved to history.`);
      }
    });
  });


  // ==========================================================================
  // TAB 4: Product Blueprint schematic Hotspots
  // ==========================================================================
  const hotspots = document.querySelectorAll('.hotspot');
  const hotspotDisplay = document.getElementById('hotspot-display');

  hotspots.forEach(spot => {
    spot.addEventListener('click', () => {
      playClickSnd();
      const hsKey = spot.getAttribute('data-hotspot');
      const data = state.hotspots[hsKey];

      if (!data) return;

      hotspotDisplay.innerHTML = `
        <div class="blueprint-details-card">
          <span class="panel-badge font-mono">SPEC AUDIT</span>
          <h4 class="font-serif"><i data-lucide="${data.icon}" class="inline w-4 h-4 mr-1 text-gold"></i> ${data.title}</h4>
          <p class="text-sm mt-3">${data.description}</p>
          <span class="bp-metric-badge font-mono">${data.metric.toUpperCase()}</span>
        </div>
      `;
      lucide.createIcons();
    });
  });

});
