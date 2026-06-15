// app.js

document.addEventListener('DOMContentLoaded', () => {
  // --- SECTION 1: GLOBAL CO2 TICKER ---
  const globalCounterEl = document.getElementById('global-co2-counter');
  let startTime = Date.now();
  // 40 billion tonnes per year = ~1268.39 tonnes per second
  const co2PerMs = 1268.3917 / 1000;

  function updateGlobalCounter() {
    const elapsedMs = Date.now() - startTime;
    const co2Emitted = elapsedMs * co2PerMs;
    // Format to 2 decimal places with comma separation
    globalCounterEl.textContent = co2Emitted.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
    requestAnimationFrame(updateGlobalCounter);
  }
  updateGlobalCounter();

  // --- VARIABLES FOR CALCULATION ---
  let lifestyleCO2 = 0;
  let digitalCO2 = 0;
  let swapSavings = 0;
  let netFootprint = 0;

  // --- SECTION 2: LIFESTYLE TILES & JAR FILL ---
  const lifestyleTiles = document.querySelectorAll('.tile-card');
  const jarFillEl = document.getElementById('jar-fill');
  const jarWaveBack = document.querySelector('.wave-back');
  const jarWaveFront = document.querySelector('.wave-svg:not(.wave-back)');
  const totalLifestyleEl = document.getElementById('total-lifestyle-co2');
  const ratingTagEl = document.getElementById('jar-rating-tag');

  function calculateLifestyle() {
    let total = 0;
    lifestyleTiles.forEach(tile => {
      if (tile.classList.contains('selected')) {
        total += parseFloat(tile.dataset.val);
      }
    });
    lifestyleCO2 = total;
    totalLifestyleEl.textContent = lifestyleCO2.toFixed(1);
    
    // Update Jar Animation Level
    // Max lifestyle points is 21.0. Map 0-21.0 to 10%-100% height
    const maxVal = 21.0;
    const percentage = Math.min((lifestyleCO2 / maxVal) * 90 + 10, 100);
    jarFillEl.style.height = `${percentage}%`;

    // Adjust colors and ratings based on emissions
    if (lifestyleCO2 < 5) {
      // Clean green-blue profile
      jarFillEl.style.background = 'linear-gradient(0deg, #047857 0%, #10b981 100%)';
      jarWaveFront.style.fill = '#10b981';
      jarWaveBack.style.fill = 'rgba(4, 120, 87, 0.5)';
      ratingTagEl.textContent = 'LOW FOOTPRINT';
      ratingTagEl.style.color = 'var(--accent-green)';
      ratingTagEl.style.backgroundColor = 'rgba(16, 185, 129, 0.05)';
      ratingTagEl.style.borderColor = 'rgba(16, 185, 129, 0.15)';
    } else if (lifestyleCO2 <= 15) {
      // Moderate orange profile
      jarFillEl.style.background = 'linear-gradient(0deg, #d97706 0%, #f59e0b 100%)';
      jarWaveFront.style.fill = '#f59e0b';
      jarWaveBack.style.fill = 'rgba(217, 119, 6, 0.5)';
      ratingTagEl.textContent = 'MODERATE';
      ratingTagEl.style.color = 'var(--accent-orange)';
      ratingTagEl.style.backgroundColor = 'rgba(245, 158, 11, 0.05)';
      ratingTagEl.style.borderColor = 'rgba(245, 158, 11, 0.15)';
    } else {
      // High red-orange profile
      jarFillEl.style.background = 'linear-gradient(0deg, #dc2626 0%, #ef4444 100%)';
      jarWaveFront.style.fill = '#ef4444';
      jarWaveBack.style.fill = 'rgba(220, 38, 38, 0.5)';
      ratingTagEl.textContent = 'HIGH IMPACT';
      ratingTagEl.style.color = 'var(--accent-red)';
      ratingTagEl.style.backgroundColor = 'rgba(239, 68, 68, 0.05)';
      ratingTagEl.style.borderColor = 'rgba(239, 68, 68, 0.15)';
    }

    updateFinalSummary();
  }

  // Set default selected states
  lifestyleTiles.forEach(tile => {
    tile.classList.add('selected'); // Start as active
    tile.addEventListener('click', () => {
      tile.classList.toggle('selected');
      const statusEl = tile.querySelector('.status-lbl');
      if (tile.classList.contains('selected')) {
        statusEl.textContent = 'Selected';
      } else {
        statusEl.textContent = 'Disabled';
      }
      calculateLifestyle();
    });
  });

  // --- SECTION 3: DIGITAL SHOCK CALCULATOR ---
  const aiSlider = document.getElementById('val-ai');
  const aiLbl = document.getElementById('lbl-ai');
  const aiCo2 = document.getElementById('co2-ai');
  const aiEq = document.getElementById('eq-ai');

  const streamSlider = document.getElementById('val-stream');
  const streamLbl = document.getElementById('lbl-stream');
  const streamCo2 = document.getElementById('co2-stream');
  const streamEq = document.getElementById('eq-stream');

  const emailSlider = document.getElementById('val-email');
  const emailLbl = document.getElementById('lbl-email');
  const emailCo2 = document.getElementById('co2-email');
  const emailEq = document.getElementById('eq-email');

  function calculateDigital() {
    // 1 AI query = 0.004 kg
    const aiVal = parseInt(aiSlider.value);
    const aiImpact = aiVal * 0.004;
    aiLbl.textContent = aiVal;
    aiCo2.textContent = `${aiImpact.toFixed(2)} kg`;
    aiEq.textContent = `Equal to driving ${(aiImpact * 10).toFixed(1)}km`;

    // 1 hour streaming = 0.18 kg
    const streamVal = parseInt(streamSlider.value);
    const streamImpact = streamVal * 0.18;
    streamLbl.textContent = streamVal;
    streamCo2.textContent = `${streamImpact.toFixed(2)} kg`;
    streamEq.textContent = `Equal to boiling ${(streamVal * 1.25).toFixed(2)}L water`;

    // 1 email = 0.004 kg
    const emailVal = parseInt(emailSlider.value);
    const emailImpact = emailVal * 0.004;
    emailLbl.textContent = emailVal;
    emailCo2.textContent = `${emailImpact.toFixed(2)} kg`;
    emailEq.textContent = `Equal to driving ${(emailImpact * 4).toFixed(1)}km`;

    digitalCO2 = aiImpact + streamImpact + emailImpact;
    updateFinalSummary();
  }

  aiSlider.addEventListener('input', calculateDigital);
  streamSlider.addEventListener('input', calculateDigital);
  emailSlider.addEventListener('input', calculateDigital);

  // --- SECTION 4: THE FLIP (EMPOWERING SWAPS) ---
  const commuteOptions = document.querySelectorAll('#swap-commute .flip-option');
  const mealsOptions = document.querySelectorAll('#swap-meals .flip-option');

  const badgeCommute = document.getElementById('badge-commute');
  const badgeMeals = document.getElementById('badge-meals');
  const savingsCommuteEl = document.getElementById('savings-commute');
  const savingsMealsEl = document.getElementById('savings-meals');

  function calculateSwaps() {
    let savings = 0;

    // Commute logic
    const commuteActive = document.querySelector('#swap-commute .flip-option.active');
    const commuteVal = commuteActive.dataset.swap;
    if (commuteVal === 'clean') {
      badgeCommute.textContent = 'Empowered Swap Active';
      badgeCommute.className = 'flip-badge-clean';
      const commuteSavings = 6.2 - 0.4;
      savingsCommuteEl.textContent = `${commuteSavings.toFixed(1)} kg`;
      savings += commuteSavings;
    } else {
      badgeCommute.textContent = 'Dirty Habit Active';
      badgeCommute.className = 'flip-badge-dirty';
      savingsCommuteEl.textContent = '0.0 kg';
    }

    // Meals logic
    const mealsActive = document.querySelector('#swap-meals .flip-option.active');
    const mealsVal = mealsActive.dataset.swap;
    if (mealsVal === 'clean') {
      badgeMeals.textContent = 'Empowered Swap Active';
      badgeMeals.className = 'flip-badge-clean';
      const mealsSavings = 5.4 - 0.8;
      savingsMealsEl.textContent = `${mealsSavings.toFixed(1)} kg`;
      savings += mealsSavings;
    } else {
      badgeMeals.textContent = 'Dirty Habit Active';
      badgeMeals.className = 'flip-badge-dirty';
      savingsMealsEl.textContent = '0.0 kg';
    }

    swapSavings = savings;
    updateFinalSummary();
  }

  // Setup click toggles for options
  function setupSwapListeners(optionsList) {
    optionsList.forEach(opt => {
      opt.addEventListener('click', () => {
        optionsList.forEach(o => o.classList.remove('active'));
        opt.classList.add('active');
        calculateSwaps();
      });
    });
  }

  setupSwapListeners(commuteOptions);
  setupSwapListeners(mealsOptions);

  // --- SECTION 5: SHAREABLE PLEDGE CARD UPDATER ---
  const pledgeSelect = document.getElementById('pledge-choice');
  const badgePledgeTxt = document.getElementById('badge-pledge-txt');
  const badgeScoreVal = document.getElementById('badge-score-val');
  const badgeRatingLbl = document.getElementById('badge-rating-lbl');
  const badgeDigitalVal = document.getElementById('badge-digital-val');
  const badgeSavingsVal = document.getElementById('badge-savings-val');

  pledgeSelect.addEventListener('change', () => {
    // Get text of selected option
    const selectedText = pledgeSelect.options[pledgeSelect.selectedIndex].text;
    badgePledgeTxt.textContent = selectedText;
  });

  function updateFinalSummary() {
    // Net daily carbon footprint
    netFootprint = Math.max((lifestyleCO2 + digitalCO2) - swapSavings, 0.1);
    
    // Update live badge card values
    badgeScoreVal.textContent = netFootprint.toFixed(1);
    badgeDigitalVal.textContent = `${digitalCO2.toFixed(2)} kg`;
    badgeSavingsVal.textContent = `${swapSavings.toFixed(2)} kg`;

    // Dynamic rating logic
    if (netFootprint < 6.0) {
      badgeRatingLbl.textContent = 'CLEAN footprint';
      badgeRatingLbl.style.color = 'var(--accent-green)';
    } else if (netFootprint <= 18.0) {
      badgeRatingLbl.textContent = 'MODERATE footprint';
      badgeRatingLbl.style.color = 'var(--accent-orange)';
    } else {
      badgeRatingLbl.textContent = 'HIGH footprint';
      badgeRatingLbl.style.color = 'var(--accent-red)';
    }
  }

  // Run initial calculations on load
  calculateLifestyle();
  calculateDigital();
  calculateSwaps();

  // --- HTML CANVAS SNAPSHOT BADGE GENERATOR ---
  const downloadBtn = document.getElementById('btn-download');

  downloadBtn.addEventListener('click', () => {
    // Generate Canvas
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 900;
    const ctx = canvas.getContext('2d');

    // 1. Draw Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, 600, 900);
    bgGrad.addColorStop(0, '#11141c');
    bgGrad.addColorStop(1, '#08090d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 600, 900);

    // 2. Decorative elements (neon glows)
    // Top-right glow
    const radialGlow = ctx.createRadialGradient(500, 100, 50, 500, 100, 300);
    radialGlow.addColorStop(0, 'rgba(16, 185, 129, 0.15)');
    radialGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = radialGlow;
    ctx.fillRect(0, 0, 600, 900);

    // Border Frame
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
    ctx.lineWidth = 15;
    ctx.strokeRect(7.5, 7.5, 585, 885);

    ctx.strokeStyle = 'rgba(16, 185, 129, 0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 560, 860);

    // 3. Draw Header Logo
    ctx.fillStyle = '#9ca3af';
    ctx.font = 'bold 22px Outfit, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('CARBON PULSE', 50, 75);

    // Logo Dot
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(540, 68, 6, 0, Math.PI * 2);
    ctx.fill();

    // Glow for dot
    ctx.shadowColor = '#10b981';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(540, 68, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0; // reset shadow

    // 4. Main Carbon Score Display
    ctx.fillStyle = '#f3f4f6';
    ctx.font = 'bold 24px Plus Jakarta Sans, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('DAILY INVISIBLE IMPACT', 300, 190);

    // Huge score digits
    // Score color based on category
    let scoreColor = '#f59e0b'; // moderate
    let ratingString = 'MODERATE FOOTPRINT';
    if (netFootprint < 6.0) {
      scoreColor = '#10b981';
      ratingString = 'CLEAN FOOTPRINT';
    } else if (netFootprint > 18.0) {
      scoreColor = '#ef4444';
      ratingString = 'HIGH FOOTPRINT';
    }

    ctx.fillStyle = scoreColor;
    ctx.font = 'bold 110px Share Tech Mono, monospace';
    ctx.fillText(netFootprint.toFixed(1), 300, 310);

    // Score subtitle unit
    ctx.fillStyle = '#9ca3af';
    ctx.font = '500 22px Outfit, sans-serif';
    ctx.fillText('kg CO₂ / day', 300, 360);

    // Score badge rating text
    ctx.fillStyle = scoreColor;
    ctx.font = 'bold 20px Outfit, sans-serif';
    ctx.fillText(ratingString, 300, 410);

    // 5. Divider
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(80, 460);
    ctx.lineTo(520, 460);
    ctx.stroke();

    // 6. Grid Stats
    ctx.textAlign = 'left';
    ctx.fillStyle = '#6b7280';
    ctx.font = 'bold 14px Outfit, sans-serif';
    ctx.fillText('DIGITAL COST', 90, 500);
    ctx.fillText('SWAP SAVINGS', 330, 500);

    ctx.fillStyle = '#f3f4f6';
    ctx.font = 'bold 24px Share Tech Mono, monospace';
    ctx.fillText(`${digitalCO2.toFixed(2)} kg`, 90, 535);

    ctx.fillStyle = '#10b981';
    ctx.fillText(`${swapSavings.toFixed(2)} kg`, 330, 535);

    // 7. Pledge Panel (Green box)
    ctx.fillStyle = 'rgba(16, 185, 129, 0.03)';
    ctx.fillRect(80, 600, 440, 160);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.2)';
    ctx.strokeRect(80, 600, 440, 160);

    // Pledge border-left accent
    ctx.fillStyle = '#10b981';
    ctx.fillRect(80, 600, 5, 160);

    // Pledge content header
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 15px Outfit, sans-serif';
    ctx.fillText('MY GREEN PLEDGE', 105, 635);

    // Pledge selected text
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'italic 18px Outfit, sans-serif';
    
    // Draw multiline wrap text
    const selectedPledge = pledgeSelect.options[pledgeSelect.selectedIndex].text;
    wrapText(ctx, `"${selectedPledge}"`, 105, 680, 400, 26);

    // 8. Footer credits
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6b7280';
    ctx.font = '13px Outfit, sans-serif';
    ctx.fillText('Calculated with Carbon Pulse badge generator.', 300, 825);
    ctx.fillText('Make small swaps. Track your invisible footprint.', 300, 845);

    // 9. Trigger download
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = 'carbon_snapshot.png';
    link.href = dataUrl;
    link.click();
  });

  // Helper function to wrap text on Canvas
  function wrapText(context, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + ' ';
      let metrics = context.measureText(testLine);
      let testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        context.fillText(line, x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    context.fillText(line, x, currentY);
  }
});
