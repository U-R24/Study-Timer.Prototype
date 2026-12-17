/* ==========================================================================
   Study Timer — Production Web App (Duolingo Style + Neuro-Focus Lab)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'study_timer_duo_v2';
  const RING_RADIUS = 102;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const SOUNDS = ['Classic', 'Soft Chime', 'Digital Bell', 'Silent'];

  const COACH_TIPS = [
    'Otak bekerja optimal dalam blok 25 menit sebelum butuh istirahat singkat!',
    'Istirahat 5 menit membantu sinapsis pulih agar konsentrasi tetap tajam.',
    'Jauhkan ponsel sejenak! Korteks prefrontal butuh fokus tunggal tanpa distraksi.',
    'Setiap sesi selesai memberimu +25 XP untuk naik level!',
    'Konsistensi kecil setiap hari jauh lebih kuat daripada belajar SKS semalam.'
  ];

  const ANALYSIS_QUESTIONS = [
    '1. Apakah penggunaan timer meningkatkan jumlah tugas yang diselesaikan?',
    '2. Apakah tingkat ketepatan jawaban meningkat?',
    '3. Apakah peserta merasa lebih mudah berkonsentrasi?',
    '4. Bagaimana timer membantu mengatur waktu belajar dan istirahat?',
    '5. Apakah timer selalu efektif bagi setiap orang?'
  ];

  const ACHIEVEMENTS = [
    { id: 'first_step', icon: '🌱', title: 'Langkah Pertama', desc: 'Selesaikan 1 sesi fokus.', target: 1, metric: (s) => s.totalSessions },
    { id: 'focus_rookie', icon: '📚', title: 'Fokus Pemula', desc: 'Selesaikan 5 sesi belajar.', target: 5, metric: (s) => s.totalSessions },
    { id: 'pomodoro_warrior', icon: '⏱️', title: 'Pejuang Pomodoro', desc: 'Kumpulkan 120 menit belajar.', target: 120, metric: (s) => s.totalMinutes },
    { id: 'streak_3', icon: '🔥', title: 'Streak 3 Hari', desc: 'Belajar 3 hari berturut-turut.', target: 3, metric: (s) => s.streak },
    { id: 'concentration_master', icon: '🦉', title: 'Master Konsentrasi', desc: 'Selesaikan 15 sesi belajar.', target: 15, metric: (s) => s.totalSessions },
    { id: 'true_scholar', icon: '🏆', title: 'Kutu Buku Sejati', desc: 'Kumpulkan 300 menit belajar.', target: 300, metric: (s) => s.totalMinutes }
  ];

  const SAMPLE_RESPONDENTS = [
    { name: 'Andi', before: 2, after: 4 },
    { name: 'Budi', before: 3, after: 5 },
    { name: 'Citra', before: 2, after: 4 },
    { name: 'Dewi', before: 3, after: 3 },
    { name: 'Eko', before: 2, after: 5 }
  ];

  const defaultState = {
    settings: {
      studyMinutes: 25,
      breakMinutes: 5,
      autoSwitch: true,
      notifications: true,
      sound: 'Classic',
      theme: 'purple'
    },
    xp: 0,
    sessions: [],
    unlockedIds: [],
    checks: { del1: true },
    respondents: [
      { name: 'Responden 1', before: 2, after: 4 },
      { name: 'Responden 2', before: 3, after: 5 },
      { name: 'Responden 3', before: 2, after: 4 },
      { name: 'Responden 4', before: 3, after: 4 },
      { name: 'Responden 5', before: 2, after: 5 }
    ],
    conclusion: '',
    qaAnswers: ['', '', '', '', '']
  };

  let state = loadState();
  let mode = 'study';
  let isRunning = false;
  let totalSeconds = state.settings.studyMinutes * 60;
  let remainingSeconds = totalSeconds;
  let endTimestamp = null;
  let tickInterval = null;
  let activeTimeframe = 'week';
  let toastTimeout = null;
  let tipIndex = 0;

  const $ = (id) => document.getElementById(id);
  const ringProgress = $('ringProgress');
  const ringKnobGroup = $('ringKnobGroup');
  const startPauseBtn = $('startPauseBtn');
  const startPauseLabel = $('startPauseLabel');

  ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;

  /* ------------------------------------------------------------------------
     Storage
     ------------------------------------------------------------------------ */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        ...structuredClone(defaultState),
        ...parsed,
        settings: { ...defaultState.settings, ...(parsed.settings || {}) },
        checks: { ...defaultState.checks, ...(parsed.checks || {}) }
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }

  /* ------------------------------------------------------------------------
     Navigation
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === target));
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n === btn));
      if (target === 'screenProgress') renderProgress();
      if (target === 'screenLab') renderLab();
    });
  });

  /* ------------------------------------------------------------------------
     Timer Core
     ------------------------------------------------------------------------ */
  function getTodayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateHeaderStats() {
    const streak = computeStreak();
    const level = Math.floor(state.xp / 100) + 1;
    $('topStreakCount').textContent = String(streak);
    $('topXpCount').textContent = `${state.xp} XP`;
    $('userLevel').textContent = String(level);
  }

  function updateTimerUI() {
    $('timerDisplay').textContent = formatTime(remainingSeconds);
    document.title = isRunning
      ? `${formatTime(remainingSeconds)} (${mode === 'study' ? 'Fokus' : 'Istirahat'}) — Study Timer`
      : 'Study Timer — Fokus Belajar Ala Duolingo';

    const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
    ringKnobGroup.setAttribute('transform', `rotate(${(1 - progress) * 360} 120 120)`);

    const isStudy = mode === 'study';
    $('modeStudyBtn').classList.toggle('active', isStudy);
    $('modeBreakBtn').classList.toggle('active', !isStudy);
    $('timerModeLabel').textContent = isStudy ? 'STUDY' : 'BREAK';
    $('xpRewardTag').textContent = isStudy ? '+25 XP saat selesai' : 'Waktu pemulihan otak';

    startPauseLabel.textContent = isRunning ? 'JEDA' : 'MULAI';
    startPauseBtn.classList.toggle('paused-mode', isRunning);

    const todayKey = getTodayISO();
    $('todaySessionsCount').textContent = String(state.sessions.filter((s) => s.date === todayKey).length);
    $('autoSwitchState').textContent = state.settings.autoSwitch ? 'ON' : 'OFF';
    updateHeaderStats();
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    endTimestamp = Date.now() + remainingSeconds * 1000;
    tickInterval = setInterval(tick, 250);
    tipIndex = (tipIndex + 1) % COACH_TIPS.length;
    $('mascotMessage').textContent = COACH_TIPS[tipIndex];
    updateTimerUI();
  }

  function pauseTimer() {
    if (!isRunning) return;
    isRunning = false;
    clearInterval(tickInterval);
    tickInterval = null;
    if (endTimestamp) {
      remainingSeconds = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
    }
    endTimestamp = null;
    updateTimerUI();
  }

  function resetTimer() {
    pauseTimer();
    totalSeconds = (mode === 'study' ? state.settings.studyMinutes : state.settings.breakMinutes) * 60;
    remainingSeconds = totalSeconds;
    updateTimerUI();
  }

  function switchMode(newMode, autoStart = false) {
    pauseTimer();
    mode = newMode;
    totalSeconds = (mode === 'study' ? state.settings.studyMinutes : state.settings.breakMinutes) * 60;
    remainingSeconds = totalSeconds;
    updateTimerUI();
    if (autoStart) startTimer();
  }

  function tick() {
    const left = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
    if (left !== remainingSeconds) {
      remainingSeconds = left;
      updateTimerUI();
    }
    if (remainingSeconds <= 0) handleSessionComplete();
  }

  function handleSessionComplete() {
    pauseTimer();
    playSound(state.settings.sound);

    if (mode === 'study') {
      state.xp += 25;
      state.sessions.push({ date: getTodayISO(), minutes: state.settings.studyMinutes });
      checkAchievements();
      saveState();
      notifyUser('Sesi Belajar Selesai! +25 XP 🎉', `Waktunya istirahat ${state.settings.breakMinutes} menit.`);
      $('mascotMessage').textContent = 'Keren! Kamu dapat +25 XP. Sekarang biarkan otakmu beristirahat sejenak!';
      switchMode('break', state.settings.autoSwitch);
    } else {
      notifyUser('Istirahat Selesai! 💪', `Siap lanjut fokus ${state.settings.studyMinutes} menit?`);
      $('mascotMessage').textContent = 'Otak sudah segar kembali! Ayo mulai sesi fokus berikutnya.';
      switchMode('study', state.settings.autoSwitch);
    }
  }

  startPauseBtn.addEventListener('click', () => (isRunning ? pauseTimer() : startTimer()));
  $('resetBtn').addEventListener('click', () => {
    resetTimer();
    showToast('🔄', 'Timer di-reset.');
  });
  $('skipBtn').addEventListener('click', () => {
    const next = mode === 'study' ? 'break' : 'study';
    switchMode(next, false);
    showToast(next === 'break' ? '☕' : '🎓', `Beralih ke mode ${next === 'break' ? 'Istirahat' : 'Fokus'}.`);
  });
  $('modeStudyBtn').addEventListener('click', () => mode !== 'study' && switchMode('study', false));
  $('modeBreakBtn').addEventListener('click', () => mode !== 'break' && switchMode('break', false));

  /* ------------------------------------------------------------------------
     Notifications & Duolingo-style Sound
     ------------------------------------------------------------------------ */
  function showToast(icon, text) {
    $('toastIcon').textContent = icon;
    $('toastText').textContent = text;
    const banner = $('toastBanner');
    banner.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => banner.classList.remove('show'), 3600);
  }

  function notifyUser(title, body) {
    showToast('🔔', `${title} ${body}`);
    if (state.settings.notifications && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch {
        // Ignore
      }
    }
  }

  function playSound(soundName) {
    if (soundName === 'Silent') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      const ctx = new AudioCtx();
      const now = ctx.currentTime;
      const tone = (freq, start, dur, type = 'triangle', vol = 0.16) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(vol, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (soundName === 'Classic') {
        tone(523.25, 0, 0.16);
        tone(659.25, 0.14, 0.16);
        tone(783.99, 0.28, 0.32);
      } else if (soundName === 'Soft Chime') {
        tone(587.33, 0, 0.25, 'sine');
        tone(880, 0.2, 0.4, 'sine');
      } else if (soundName === 'Digital Bell') {
        tone(987.77, 0, 0.14, 'square', 0.07);
        tone(1318.51, 0.18, 0.25, 'square', 0.07);
      }
    } catch {
      // Ignore
    }
  }

  /* ------------------------------------------------------------------------
     Settings Modal
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    document.body.setAttribute('data-theme', theme);
  }

  $('openSettingsBtn').addEventListener('click', () => {
    $('inputStudyMin').value = String(state.settings.studyMinutes);
    $('inputBreakMin').value = String(state.settings.breakMinutes);
    $('autoSwitchToggle').checked = state.settings.autoSwitch;
    $('notifToggle').checked = state.settings.notifications;
    $('settingSoundVal').textContent = `${state.settings.sound} ›`;
    document.querySelectorAll('.theme-swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === state.settings.theme);
    });
    $('settingsModal').classList.remove('hidden');
  });

  $('closeSettingsBtn').addEventListener('click', () => {
    applyTheme(state.settings.theme);
    $('settingsModal').classList.add('hidden');
  });

  $('cycleSoundBtn').addEventListener('click', () => {
    const idx = SOUNDS.indexOf(state.settings.sound);
    state.settings.sound = SOUNDS[(idx + 1) % SOUNDS.length];
    $('settingSoundVal').textContent = `${state.settings.sound} ›`;
    playSound(state.settings.sound);
  });

  document.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.theme-swatch').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyTheme(btn.dataset.themeChoice);
    });
  });

  $('saveSettingsBtn').addEventListener('click', () => {
    const studyMin = Math.min(120, Math.max(1, parseInt($('inputStudyMin').value, 10) || 25));
    const breakMin = Math.min(60, Math.max(1, parseInt($('inputBreakMin').value, 10) || 5));
    const activeSwatch = document.querySelector('.theme-swatch.active');

    state.settings.studyMinutes = studyMin;
    state.settings.breakMinutes = breakMin;
    state.settings.autoSwitch = $('autoSwitchToggle').checked;
    state.settings.notifications = $('notifToggle').checked;
    if (activeSwatch) state.settings.theme = activeSwatch.dataset.themeChoice;

    if (state.settings.notifications && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    saveState();
    applyTheme(state.settings.theme);
    if (!isRunning) resetTimer();
    else updateTimerUI();
    $('settingsModal').classList.add('hidden');
    showToast('✅', 'Pengaturan tersimpan!');
  });

  /* ------------------------------------------------------------------------
     Tab 2: Sains & Proyek Checklists
     ------------------------------------------------------------------------ */
  document.querySelectorAll('[data-check]').forEach((cb) => {
    const key = cb.dataset.check;
    cb.checked = Boolean(state.checks[key]);
    cb.addEventListener('change', () => {
      state.checks[key] = cb.checked;
      saveState();
    });
  });

  /* ------------------------------------------------------------------------
     Tab 3: Lab Uji Fokus (Bagian B & C)
     ------------------------------------------------------------------------ */
  function getKeterangan(delta) {
    if (delta > 0) return { text: 'Meningkat', cls: 'status-up' };
    if (delta === 0) return { text: 'Tetap', cls: 'status-same' };
    return { text: 'Menurun', cls: 'status-down' };
  }

  function renderLab() {
    const tbody = $('labTableBody');
    tbody.innerHTML = '';

    let increasedCount = 0;
    let totalBefore = 0;
    let totalAfter = 0;

    state.respondents.forEach((r, idx) => {
      const before = Math.min(5, Math.max(1, Number(r.before) || 1));
      const after = Math.min(5, Math.max(1, Number(r.after) || 1));
      const delta = after - before; // Rumus =C2-B2
      const ket = getKeterangan(delta); // Rumus =IF(D2>0,"Meningkat",IF(D2=0,"Tetap","Menurun"))

      if (delta > 0) increasedCount += 1;
      totalBefore += before;
      totalAfter += after;

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${idx + 1}</td>
        <td><input class="lab-input-name" type="text" value="${escapeHtml(r.name)}" data-idx="${idx}" data-field="name" /></td>
        <td><input class="lab-input-score" type="number" min="1" max="5" value="${before}" data-idx="${idx}" data-field="before" /></td>
        <td><input class="lab-input-score" type="number" min="1" max="5" value="${after}" data-idx="${idx}" data-field="after" /></td>
        <td><span class="delta-badge">${delta > 0 ? `+${delta}` : delta}</span></td>
        <td><span class="status-pill ${ket.cls}">${ket.text}</span></td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('input').forEach((inp) => {
      inp.addEventListener('change', () => {
        const idx = Number(inp.dataset.idx);
        const field = inp.dataset.field;
        if (field === 'name') {
          state.respondents[idx].name = inp.value.trim() || `Responden ${idx + 1}`;
        } else {
          state.respondents[idx][field] = Math.min(5, Math.max(1, parseInt(inp.value, 10) || 1));
        }
        saveState();
        renderLab();
      });
    });

    // Render Grouped Column Chart
    const chartEl = $('labColumnChart');
    chartEl.innerHTML = '';
    state.respondents.forEach((r) => {
      const bPct = Math.round((r.before / 5) * 100);
      const aPct = Math.round((r.after / 5) * 100);
      const group = document.createElement('div');
      group.className = 'col-group';
      group.innerHTML = `
        <div class="col-bars">
          <div class="col-bar before" style="height:${bPct}%"><span>${r.before}</span></div>
          <div class="col-bar after" style="height:${aPct}%"><span>${r.after}</span></div>
        </div>
        <div class="col-name" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</div>
      `;
      chartEl.appendChild(group);
    });

    // Auto Summary
    const avgB = (totalBefore / 5).toFixed(1);
    const avgA = (totalAfter / 5).toFixed(1);
    $('labAutoSummary').textContent =
      `Dari 5 responden, ${increasedCount} responden mengalami peningkatan fokus. Rata-rata skor naik dari ${avgB} menjadi ${avgA} (skala 1–5).`;

    // Conclusion
    const conclusionEl = $('labConclusion');
    conclusionEl.value = state.conclusion || '';
    conclusionEl.oninput = () => {
      state.conclusion = conclusionEl.value;
      saveState();
    };

    // Analysis Questions (Part C)
    const qaEl = $('qaList');
    qaEl.innerHTML = '';
    ANALYSIS_QUESTIONS.forEach((q, idx) => {
      const wrap = document.createElement('div');
      wrap.className = 'qa-item';
      wrap.innerHTML = `
        <label>${q}</label>
        <textarea class="duo-textarea" rows="2" placeholder="Tulis jawaban analisismu..." data-q="${idx}">${escapeHtml(state.qaAnswers[idx] || '')}</textarea>
      `;
      qaEl.appendChild(wrap);
    });

    qaEl.querySelectorAll('textarea').forEach((ta) => {
      ta.addEventListener('input', () => {
        state.qaAnswers[Number(ta.dataset.q)] = ta.value;
        saveState();
      });
    });
  }

  $('fillSampleLabBtn').addEventListener('click', () => {
    state.respondents = structuredClone(SAMPLE_RESPONDENTS);
    if (!state.conclusion) {
      state.conclusion =
        'Penggunaan Study Timer (25 menit fokus, 5 menit istirahat) membantu mayoritas responden meningkatkan konsentrasi dan mengurangi kelelahan belajar.';
    }
    saveState();
    renderLab();
    showToast('🔬', 'Data contoh 5 responden dimuat!');
  });

  $('exportCsvBtn').addEventListener('click', () => {
    const rows = [
      ['Nama Responden', 'Skor Fokus Sebelum (1-5)', 'Skor Fokus Sesudah (1-5)', 'Perubahan Skor', 'Keterangan']
    ];
    state.respondents.forEach((r, idx) => {
      const rowNum = idx + 2;
      rows.push([
        `"${r.name.replace(/"/g, '""')}"`,
        r.before,
        r.after,
        `=C${rowNum}-B${rowNum}`,
        `"=IF(D${rowNum}>0,""Meningkat"",IF(D${rowNum}=0,""Tetap"",""Menurun""))"`
      ]);
    });
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Data_Uji_Fokus_Study_Timer.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('📥', 'File CSV (dengan rumus Excel) berhasil diunduh!');
  });

  $('printReportBtn').addEventListener('click', () => {
    window.print();
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ------------------------------------------------------------------------
     Tab 4: Progress & Achievements
     ------------------------------------------------------------------------ */
  function computeStreak() {
    const dateSet = new Set(state.sessions.map((s) => s.date));
    if (dateSet.size === 0) return 0;
    let streak = 0;
    let offset = dateSet.has(getTodayISO(0)) ? 0 : -1;
    while (dateSet.has(getTodayISO(offset))) {
      streak += 1;
      offset -= 1;
    }
    return streak;
  }

  function computeSummary(tf) {
    const now = new Date();
    const filtered = state.sessions.filter((s) => {
      if (tf === 'all') return true;
      const d = new Date(s.date + 'T00:00:00');
      const diff = (now - d) / (1000 * 60 * 60 * 24);
      return tf === 'week' ? diff <= 7 : diff <= 30;
    });
    return {
      totalSessions: filtered.length,
      totalMinutes: filtered.reduce((acc, s) => acc + s.minutes, 0),
      streak: computeStreak(),
      filtered
    };
  }

  function checkAchievements() {
    const summary = computeSummary('all');
    ACHIEVEMENTS.forEach((ach) => {
      if (!state.unlockedIds.includes(ach.id) && ach.metric(summary) >= ach.target) {
        state.unlockedIds.push(ach.id);
        setTimeout(() => showToast(ach.icon, `Badge Terbuka: ${ach.title}!`), 1500);
      }
    });
  }

  function renderProgress() {
    const summary = computeSummary(activeTimeframe);
    $('statStreak').textContent = `${summary.streak} hari`;
    $('statTotalTime').textContent =
      summary.totalMinutes >= 60
        ? `${Math.floor(summary.totalMinutes / 60)}j ${summary.totalMinutes % 60}m`
        : `${summary.totalMinutes} mnt`;
    $('statSessions').textContent = `${summary.totalSessions}x`;

    const days = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
    const totals = [0, 0, 0, 0, 0, 0, 0];
    summary.filtered.forEach((s) => {
      const jsDay = new Date(s.date + 'T00:00:00').getDay();
      totals[jsDay === 0 ? 6 : jsDay - 1] += s.minutes;
    });

    const maxVal = Math.max(25, ...totals);
    const chart = $('barChart');
    chart.innerHTML = '';
    days.forEach((day, i) => {
      const mins = totals[i];
      const h = Math.max(8, Math.round((mins / maxVal) * 100));
      const col = document.createElement('div');
      col.className = 'bar-col';
      col.innerHTML = `<div class="bar-fill" style="height:${h}%"></div><span class="bar-day">${day}</span>`;
      col.addEventListener('click', () => ($('chartTooltip').textContent = `${day}: ${mins} mnt`));
      chart.appendChild(col);
    });

    const allSummary = computeSummary('all');
    const achList = $('achievementList');
    achList.innerHTML = '';
    let unlocked = 0;

    ACHIEVEMENTS.forEach((ach) => {
      const cur = ach.metric(allSummary);
      const isUnlocked = state.unlockedIds.includes(ach.id) || cur >= ach.target;
      if (isUnlocked) unlocked += 1;
      const pct = Math.min(100, Math.round((cur / ach.target) * 100));
      const item = document.createElement('div');
      item.className = `ach-item ${isUnlocked ? 'unlocked' : ''}`;
      item.innerHTML = `
        <div class="ach-badge">${ach.icon}</div>
        <div class="ach-info">
          <div class="ach-title">${ach.title}</div>
          <div class="ach-desc">${ach.desc}</div>
          <div class="ach-bar"><div class="ach-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="ach-status">${isUnlocked ? '✓ Terbuka' : `${Math.min(cur, ach.target)}/${ach.target}`}</div>
      `;
      achList.appendChild(item);
    });

    $('achUnlockedCount').textContent = String(unlocked);
    $('achTotalCount').textContent = String(ACHIEVEMENTS.length);
  }

  document.querySelectorAll('.tf-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tf-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeTimeframe = tab.dataset.tf;
      renderProgress();
    });
  });

  $('seedDemoBtn').addEventListener('click', () => {
    state.sessions = [
      { date: getTodayISO(-4), minutes: 25 },
      { date: getTodayISO(-3), minutes: 25 },
      { date: getTodayISO(-2), minutes: 25 },
      { date: getTodayISO(-1), minutes: 25 },
      { date: getTodayISO(0), minutes: 25 },
      { date: getTodayISO(0), minutes: 10 }
    ];
    state.xp = 150;
    checkAchievements();
    saveState();
    renderProgress();
    updateTimerUI();
    showToast('📊', 'Data contoh sesi belajar dimuat!');
  });

  $('resetStatsBtn').addEventListener('click', () => {
    state.sessions = [];
    state.xp = 0;
    state.unlockedIds = [];
    saveState();
    renderProgress();
    updateTimerUI();
    showToast('🗑️', 'Statistik telah di-reset.');
  });

  // Boot
  applyTheme(state.settings.theme);
  updateTimerUI();
  renderLab();
})();
