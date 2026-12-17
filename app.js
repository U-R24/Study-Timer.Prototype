/* ==========================================================================
   Study Timer — Functional Pomodoro Prototype Logic
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'study_timer_state_v1';
  const RING_RADIUS = 102;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const SOUNDS = ['Classic', 'Soft Chime', 'Digital Bell', 'Silent'];

  const ACHIEVEMENTS = [
    {
      id: 'first_step',
      icon: '🌱',
      title: 'Langkah Pertama',
      desc: 'Selesaikan 1 sesi belajar pertama.',
      target: 1,
      metric: (s) => s.totalSessions,
    },
    {
      id: 'focus_rookie',
      icon: '📚',
      title: 'Fokus Pemula',
      desc: 'Selesaikan 5 sesi belajar.',
      target: 5,
      metric: (s) => s.totalSessions,
    },
    {
      id: 'pomodoro_warrior',
      icon: '⏱️',
      title: 'Pejuang Pomodoro',
      desc: 'Kumpulkan total 120 menit belajar.',
      target: 120,
      metric: (s) => s.totalMinutes,
    },
    {
      id: 'streak_3',
      icon: '🔥',
      title: 'Konsisten 3 Hari',
      desc: 'Capai Focus Streak 3 hari berturut-turut.',
      target: 3,
      metric: (s) => s.streak,
    },
    {
      id: 'concentration_master',
      icon: '🎓',
      title: 'Master Konsentrasi',
      desc: 'Selesaikan 15 sesi belajar.',
      target: 15,
      metric: (s) => s.totalSessions,
    },
    {
      id: 'true_scholar',
      icon: '🏆',
      title: 'Kutu Buku Sejati',
      desc: 'Kumpulkan total 300 menit belajar.',
      target: 300,
      metric: (s) => s.totalMinutes,
    },
  ];

  // Default state
  const defaultState = {
    settings: {
      studyMinutes: 25,
      breakMinutes: 5,
      autoSwitch: true,
      notifications: true,
      sound: 'Classic',
      theme: 'purple',
    },
    sessions: [], // Array of { date: 'YYYY-MM-DD', minutes: number }
    unlockedIds: [],
  };

  let state = loadState();
  let draftSettings = { ...state.settings };

  // Timer runtime state
  let mode = 'study'; // 'study' | 'break'
  let isRunning = false;
  let totalSeconds = state.settings.studyMinutes * 60;
  let remainingSeconds = totalSeconds;
  let endTimestamp = null;
  let tickInterval = null;
  let activeTimeframe = 'week';
  let editingDurationType = 'study';
  let toastTimeout = null;

  // DOM References
  const $ = (id) => document.getElementById(id);
  const screens = document.querySelectorAll('.screen');
  const bottomNav = $('bottomNav');
  const navItems = document.querySelectorAll('.nav-item');

  const ringProgress = $('ringProgress');
  const ringKnobGroup = $('ringKnobGroup');
  const timerDisplay = $('timerDisplay');
  const timerModeLabel = $('timerModeLabel');
  const timerModeIcon = $('timerModeIcon');
  const motivationText = $('motivationText');
  const todaySessionsCount = $('todaySessionsCount');
  const autoSwitchState = $('autoSwitchState');

  const modeStudyBtn = $('modeStudyBtn');
  const modeBreakBtn = $('modeBreakBtn');
  const startPauseBtn = $('startPauseBtn');
  const playIcon = $('playIcon');
  const pauseIcon = $('pauseIcon');

  // Initialize SVG ring
  ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;
  ringProgress.style.strokeDashoffset = '0';

  /* ------------------------------------------------------------------------
     Persistence
     ------------------------------------------------------------------------ */
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return structuredClone(defaultState);
      const parsed = JSON.parse(raw);
      return {
        settings: { ...defaultState.settings, ...(parsed.settings || {}) },
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
        unlockedIds: Array.isArray(parsed.unlockedIds) ? parsed.unlockedIds : [],
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  /* ------------------------------------------------------------------------
     Navigation
     ------------------------------------------------------------------------ */
  function showScreen(screenId, showBottomNav = true) {
    screens.forEach((s) => s.classList.toggle('active', s.id === screenId));
    bottomNav.classList.toggle('hidden', !showBottomNav);

    navItems.forEach((item) => {
      item.classList.toggle('active', item.dataset.target === screenId);
    });

    if (screenId === 'screenStats') renderStats();
    if (screenId === 'screenAchievement') renderAchievements();
    if (screenId === 'screenSettings') syncSettingsUI();
  }

  $('enterAppBtn').addEventListener('click', () => {
    showScreen('screenTimer', true);
  });

  navItems.forEach((item) => {
    item.addEventListener('click', () => showScreen(item.dataset.target, true));
  });

  $('openSettingsBtn').addEventListener('click', () => {
    draftSettings = { ...state.settings };
    showScreen('screenSettings', false);
  });

  $('backFromSettingsBtn').addEventListener('click', () => {
    applyTheme(state.settings.theme);
    showScreen('screenTimer', true);
  });

  /* ------------------------------------------------------------------------
     Timer Core
     ------------------------------------------------------------------------ */
  function getModeDurationSeconds(targetMode) {
    return (targetMode === 'study' ? state.settings.studyMinutes : state.settings.breakMinutes) * 60;
  }

  function formatTime(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    timerDisplay.textContent = formatTime(remainingSeconds);
    document.title = isRunning
      ? `${formatTime(remainingSeconds)} (${mode === 'study' ? 'Study' : 'Break'}) — Study Timer`
      : 'Study Timer — Pomodoro Focus App';

    const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    const offset = RING_CIRCUMFERENCE * (1 - progress);
    ringProgress.style.strokeDashoffset = String(offset);

    const angle = (1 - progress) * 360;
    ringKnobGroup.setAttribute('transform', `rotate(${angle} 120 120)`);

    playIcon.classList.toggle('hidden', isRunning);
    pauseIcon.classList.toggle('hidden', !isRunning);
    startPauseBtn.setAttribute('aria-label', isRunning ? 'Pause Timer' : 'Start Timer');

    const isStudy = mode === 'study';
    modeStudyBtn.classList.toggle('active', isStudy);
    modeBreakBtn.classList.toggle('active', !isStudy);
    modeStudyBtn.setAttribute('aria-selected', String(isStudy));
    modeBreakBtn.setAttribute('aria-selected', String(!isStudy));

    timerModeLabel.textContent = isStudy ? 'Study' : 'Break';
    motivationText.textContent = isStudy ? 'Stay focused!' : 'Take a breather!';
    timerModeIcon.innerHTML = isStudy
      ? `<svg width="34" height="34" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3L1 9l11 6 9-4.91V17h2V9L12 3zm0 13.73L4.95 12.88 5 17.5c0 1.93 3.13 3.5 7 3.5s7-1.57 7-3.5l.05-4.62L12 16.73z"/></svg>`
      : `<svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor"><path d="M18 8h1a4 4 0 0 1 0 8h-1v1a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V8h16zm0 6h1a2 2 0 0 0 0-4h-1v4zM6 2h2v3H6V2zm5 0h2v3h-2V2z"/></svg>`;

    const todayKey = getTodayISO();
    const todayCount = state.sessions.filter((s) => s.date === todayKey).length;
    todaySessionsCount.textContent = String(todayCount);
    autoSwitchState.textContent = state.settings.autoSwitch ? 'ON' : 'OFF';
  }

  function startTimer() {
    if (isRunning) return;
    isRunning = true;
    endTimestamp = Date.now() + remainingSeconds * 1000;
    tickInterval = setInterval(tick, 250);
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
    totalSeconds = getModeDurationSeconds(mode);
    remainingSeconds = totalSeconds;
    updateTimerUI();
  }

  function switchMode(newMode, autoStart = false) {
    pauseTimer();
    mode = newMode;
    totalSeconds = getModeDurationSeconds(mode);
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
    if (remainingSeconds <= 0) {
      handleSessionComplete();
    }
  }

  function handleSessionComplete() {
    pauseTimer();
    playSound(state.settings.sound);

    if (mode === 'study') {
      recordStudySession(state.settings.studyMinutes);
      notifyUser('Sesi Belajar Selesai! 🎉', `Hebat! Waktunya istirahat ${state.settings.breakMinutes} menit.`);
      if (state.settings.autoSwitch) {
        switchMode('break', true);
      } else {
        switchMode('break', false);
      }
    } else {
      notifyUser('Istirahat Selesai! 💪', `Siap kembali fokus belajar ${state.settings.studyMinutes} menit?`);
      if (state.settings.autoSwitch) {
        switchMode('study', true);
      } else {
        switchMode('study', false);
      }
    }
  }

  startPauseBtn.addEventListener('click', () => {
    if (isRunning) pauseTimer();
    else startTimer();
  });

  $('resetBtn').addEventListener('click', () => {
    resetTimer();
    showToast('🔄', 'Timer di-reset.');
  });

  $('skipBtn').addEventListener('click', () => {
    const next = mode === 'study' ? 'break' : 'study';
    switchMode(next, false);
    showToast(next === 'break' ? '☕' : '🎓', `Beralih ke mode ${next === 'break' ? 'Break' : 'Study'}.`);
  });

  modeStudyBtn.addEventListener('click', () => {
    if (mode !== 'study') switchMode('study', false);
  });

  modeBreakBtn.addEventListener('click', () => {
    if (mode !== 'break') switchMode('break', false);
  });

  /* ------------------------------------------------------------------------
     Notifications & Web Audio Sound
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
    if (
      state.settings.notifications &&
      'Notification' in window &&
      Notification.permission === 'granted'
    ) {
      try {
        new Notification(title, { body });
      } catch {
        // Ignore browser notification restrictions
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

      const playTone = (freq, start, dur, type = 'sine', gainVal = 0.16) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, now + start);
        gain.gain.setValueAtTime(0.001, now + start);
        gain.gain.exponentialRampToValueAtTime(gainVal, now + start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + start);
        osc.stop(now + start + dur + 0.02);
      };

      if (soundName === 'Classic') {
        playTone(659.25, 0, 0.25, 'sine');
        playTone(880, 0.22, 0.4, 'sine');
      } else if (soundName === 'Soft Chime') {
        playTone(523.25, 0, 0.35, 'triangle');
        playTone(659.25, 0.18, 0.35, 'triangle');
        playTone(783.99, 0.36, 0.5, 'triangle');
      } else if (soundName === 'Digital Bell') {
        playTone(987.77, 0, 0.15, 'square', 0.08);
        playTone(987.77, 0.2, 0.15, 'square', 0.08);
        playTone(1318.51, 0.4, 0.3, 'square', 0.08);
      }
    } catch {
      // Audio playback blocked before user gesture
    }
  }

  /* ------------------------------------------------------------------------
     Settings & Custom Duration Modal
     ------------------------------------------------------------------------ */
  function applyTheme(themeName) {
    document.body.setAttribute('data-theme', themeName);
  }

  function syncSettingsUI() {
    $('settingStudyVal').textContent = `${draftSettings.studyMinutes} min`;
    $('settingBreakVal').textContent = `${draftSettings.breakMinutes} min`;
    $('autoSwitchToggle').checked = draftSettings.autoSwitch;
    $('notifToggle').checked = draftSettings.notifications;
    $('settingSoundVal').textContent = draftSettings.sound;

    document.querySelectorAll('.theme-swatch').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeChoice === draftSettings.theme);
    });
  }

  function openDurationModal(type) {
    editingDurationType = type;
    const isStudy = type === 'study';
    $('durationModalTitle').textContent = isStudy ? 'Atur Durasi Belajar' : 'Atur Durasi Istirahat';
    $('durationInput').value = isStudy ? draftSettings.studyMinutes : draftSettings.breakMinutes;
    $('durationInput').max = isStudy ? '120' : '60';

    const presets = isStudy ? [15, 25, 45, 60] : [5, 10, 15, 20];
    document.querySelectorAll('#presetChips .preset-chip').forEach((chip, idx) => {
      chip.dataset.val = String(presets[idx]);
      chip.textContent = `${presets[idx]}m`;
    });

    $('durationModal').classList.remove('hidden');
  }

  $('editStudyDurationBtn').addEventListener('click', () => openDurationModal('study'));
  $('editBreakDurationBtn').addEventListener('click', () => openDurationModal('break'));

  $('stepperMinus').addEventListener('click', () => {
    const input = $('durationInput');
    input.value = String(Math.max(1, (parseInt(input.value, 10) || 1) - 1));
  });

  $('stepperPlus').addEventListener('click', () => {
    const input = $('durationInput');
    const max = editingDurationType === 'study' ? 120 : 60;
    input.value = String(Math.min(max, (parseInt(input.value, 10) || 1) + 1));
  });

  document.querySelectorAll('#presetChips .preset-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      $('durationInput').value = chip.dataset.val;
    });
  });

  $('cancelDurationBtn').addEventListener('click', () => {
    $('durationModal').classList.add('hidden');
  });

  $('applyDurationBtn').addEventListener('click', () => {
    const max = editingDurationType === 'study' ? 120 : 60;
    const val = Math.min(max, Math.max(1, parseInt($('durationInput').value, 10) || 25));
    if (editingDurationType === 'study') draftSettings.studyMinutes = val;
    else draftSettings.breakMinutes = val;
    $('durationModal').classList.add('hidden');
    syncSettingsUI();
  });

  $('autoSwitchToggle').addEventListener('change', (e) => {
    draftSettings.autoSwitch = e.target.checked;
  });

  $('notifToggle').addEventListener('change', (e) => {
    draftSettings.notifications = e.target.checked;
    if (e.target.checked && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  });

  $('cycleSoundBtn').addEventListener('click', () => {
    const idx = SOUNDS.indexOf(draftSettings.sound);
    draftSettings.sound = SOUNDS[(idx + 1) % SOUNDS.length];
    syncSettingsUI();
    playSound(draftSettings.sound);
  });

  document.querySelectorAll('.theme-swatch').forEach((btn) => {
    btn.addEventListener('click', () => {
      draftSettings.theme = btn.dataset.themeChoice;
      applyTheme(draftSettings.theme);
      syncSettingsUI();
    });
  });

  $('saveSettingsBtn').addEventListener('click', () => {
    state.settings = { ...draftSettings };
    saveState();
    applyTheme(state.settings.theme);
    if (!isRunning) {
      totalSeconds = getModeDurationSeconds(mode);
      remainingSeconds = totalSeconds;
    }
    updateTimerUI();
    showScreen('screenTimer', true);
    showToast('✅', 'Pengaturan berhasil disimpan!');
  });

  // Guide Modal
  $('openGuideBtn').addEventListener('click', () => $('guideModal').classList.remove('hidden'));
  $('closeGuideBtn').addEventListener('click', () => $('guideModal').classList.add('hidden'));

  /* ------------------------------------------------------------------------
     Statistics & Achievements
     ------------------------------------------------------------------------ */
  function getTodayISO(offsetDays = 0) {
    const d = new Date();
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function recordStudySession(minutes) {
    state.sessions.push({ date: getTodayISO(), minutes });
    const summary = computeSummary('all');
    let newlyUnlocked = null;

    ACHIEVEMENTS.forEach((ach) => {
      if (!state.unlockedIds.includes(ach.id) && ach.metric(summary) >= ach.target) {
        state.unlockedIds.push(ach.id);
        newlyUnlocked = ach;
      }
    });

    saveState();
    if (newlyUnlocked) {
      setTimeout(() => {
        showToast(newlyUnlocked.icon, `Achievement Terbuka: ${newlyUnlocked.title}!`);
      }, 1600);
    }
  }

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

  function computeSummary(timeframe) {
    const now = new Date();
    const filtered = state.sessions.filter((s) => {
      if (timeframe === 'all') return true;
      const d = new Date(s.date + 'T00:00:00');
      const diffDays = (now - d) / (1000 * 60 * 60 * 24);
      return timeframe === 'week' ? diffDays <= 7 : diffDays <= 30;
    });

    const totalMinutes = filtered.reduce((acc, s) => acc + s.minutes, 0);
    return {
      totalSessions: filtered.length,
      totalMinutes,
      streak: computeStreak(),
      filtered,
    };
  }

  function formatDurationHuman(mins) {
    if (mins < 60) return `${mins} min`;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }

  function renderStats() {
    const summary = computeSummary(activeTimeframe);
    $('statStreak').textContent = `${summary.streak} ${summary.streak === 1 ? 'day' : 'days'}`;
    $('statTotalTime').textContent = formatDurationHuman(summary.totalMinutes);
    $('statSessions').textContent = `${summary.totalSessions} times`;

    // Build Mon-Sun activity chart
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const totalsByDay = [0, 0, 0, 0, 0, 0, 0];
    summary.filtered.forEach((s) => {
      const jsDay = new Date(s.date + 'T00:00:00').getDay(); // 0=Sun..6=Sat
      const monIndex = jsDay === 0 ? 6 : jsDay - 1;
      totalsByDay[monIndex] += s.minutes;
    });

    const maxVal = Math.max(25, ...totalsByDay);
    const chartEl = $('barChart');
    chartEl.innerHTML = '';

    days.forEach((day, i) => {
      const mins = totalsByDay[i];
      const heightPct = Math.max(8, Math.round((mins / maxVal) * 100));
      const col = document.createElement('div');
      col.className = 'bar-col';
      col.innerHTML = `
        <div class="bar-fill" style="height: ${heightPct}%" title="${day}: ${mins} menit"></div>
        <span class="bar-day">${day}</span>
      `;
      col.addEventListener('click', () => {
        document.querySelectorAll('.bar-col').forEach((c) => c.classList.remove('active'));
        col.classList.add('active');
        $('chartTooltip').textContent = `${day}: ${mins} min`;
      });
      chartEl.appendChild(col);
    });
  }

  document.querySelectorAll('.tf-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tf-tab').forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      activeTimeframe = tab.dataset.tf;
      renderStats();
    });
  });

  $('seedDemoBtn').addEventListener('click', () => {
    state.sessions = [
      { date: getTodayISO(-4), minutes: 25 },
      { date: getTodayISO(-3), minutes: 25 },
      { date: getTodayISO(-2), minutes: 25 },
      { date: getTodayISO(-1), minutes: 25 },
      { date: getTodayISO(0), minutes: 25 },
      { date: getTodayISO(0), minutes: 10 },
    ];
    const summary = computeSummary('all');
    state.unlockedIds = ACHIEVEMENTS.filter((a) => a.metric(summary) >= a.target).map((a) => a.id);
    saveState();
    renderStats();
    updateTimerUI();
    showToast('📊', 'Data contoh berhasil dimuat!');
  });

  $('resetStatsBtn').addEventListener('click', () => {
    state.sessions = [];
    state.unlockedIds = [];
    saveState();
    renderStats();
    updateTimerUI();
    showToast('🗑️', 'Statistik telah di-reset.');
  });

  function renderAchievements() {
    const summary = computeSummary('all');
    const list = $('achievementList');
    list.innerHTML = '';

    let unlockedCount = 0;
    ACHIEVEMENTS.forEach((ach) => {
      const current = ach.metric(summary);
      const isUnlocked = state.unlockedIds.includes(ach.id) || current >= ach.target;
      if (isUnlocked && !state.unlockedIds.includes(ach.id)) {
        state.unlockedIds.push(ach.id);
      }
      if (isUnlocked) unlockedCount += 1;

      const pct = Math.min(100, Math.round((current / ach.target) * 100));
      const item = document.createElement('div');
      item.className = `ach-item ${isUnlocked ? 'unlocked' : ''}`;
      item.innerHTML = `
        <div class="ach-badge">${ach.icon}</div>
        <div class="ach-info">
          <div class="ach-title">${ach.title}</div>
          <div class="ach-desc">${ach.desc}</div>
          <div class="ach-bar"><div class="ach-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <div class="ach-status">${isUnlocked ? '✓ Terbuka' : `${Math.min(current, ach.target)}/${ach.target}`}</div>
      `;
      list.appendChild(item);
    });

    saveState();
    $('achUnlockedCount').textContent = String(unlockedCount);
    $('achTotalCount').textContent = String(ACHIEVEMENTS.length);
    $('achPercent').textContent = `${Math.round((unlockedCount / ACHIEVEMENTS.length) * 100)}%`;
  }

  // Live status bar clock
  function updateStatusClock() {
    const now = new Date();
    const h = now.getHours();
    const m = String(now.getMinutes()).padStart(2, '0');
    $('statusClock').textContent = `${h}:${m}`;
  }

  // Boot
  applyTheme(state.settings.theme);
  updateStatusClock();
  setInterval(updateStatusClock, 30000);
  updateTimerUI();
})();
