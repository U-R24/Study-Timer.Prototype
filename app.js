/* ==========================================================================
   Study Timer — Duolingo Style + Hamu Mascot + Dark Mode + Quiz Runner
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'study_timer_hamu_v3';
  const RING_RADIUS = 102;
  const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;
  const SOUNDS = ['Classic', 'Soft Chime', 'Digital Bell', 'Silent'];

  const HAMU_TIPS = [
    'Cicit! Aku Hamu! Ayo fokus 25 menit biar XP kamu makin tinggi!',
    'Istirahat 5 menit bikin otakmu segar lagi sebelum lanjut belajar.',
    'Jauhkan distraksi sebentar ya—Hamu ikut nemenin kamu belajar!',
    'Selesai 1 sesi = +25 XP! Ayo kejar level berikutnya!',
    'Habis fokus, coba kerjain Latihan Soal ICT, Research, atau IPA kelas 9!'
  ];

  const QUIZ_BANK = {
    ict: {
      label: 'UNIT 1 • ICT',
      tagClass: 'tag-blue',
      questions: [
        {
          q: 'Rumus spreadsheet yang tepat untuk menampilkan "Meningkat" jika nilai sel D2 lebih dari 0, "Tetap" jika 0, dan "Menurun" jika kurang dari 0 adalah...',
          options: [
            '=SUM(D2>0,"Meningkat","Menurun")',
            '=IF(D2>0,"Meningkat",IF(D2=0,"Tetap","Menurun"))',
            '=COUNTIF(D2,"Meningkat")',
            '=AVERAGE(D2,0)'
          ],
          answer: 1,
          exp: 'Fungsi IF bertingkat memeriksa kondisi D2>0 terlebih dahulu, lalu D2=0, dan sisanya "Menurun".'
        },
        {
          q: 'Dalam pemrograman dan pemecahan masalah, urutan langkah logis dan sistematis untuk menyelesaikan tugas disebut...',
          options: ['Browser', 'Algoritma', 'Hardware', 'Domain'],
          answer: 1,
          exp: 'Algoritma adalah langkah-langkah logis yang terstruktur untuk menyelesaikan suatu masalah.'
        },
        {
          q: 'Protokol web yang mengenkripsi pertukaran data antara browser dan server agar lebih aman adalah...',
          options: ['HTTP', 'FTP', 'HTTPS', 'SMTP'],
          answer: 2,
          exp: 'HTTPS (Hypertext Transfer Protocol Secure) menambahkan enkripsi SSL/TLS.'
        },
        {
          q: 'Upaya penipuan digital dengan menyamar sebagai pihak tepercaya untuk mencuri kata sandi disebut...',
          options: ['Phishing', 'Debugging', 'Rendering', 'Caching'],
          answer: 0,
          exp: 'Phishing memancing korban agar memberikan data sensitif lewat tautan atau pesan palsu.'
        },
        {
          q: 'Bagian kode web yang berfungsi mengatur tampilan warna, ukuran huruf, dan tata letak (layout) adalah...',
          options: ['SQL', 'CSS', 'JSON', 'DNS'],
          answer: 1,
          exp: 'CSS (Cascading Style Sheets) mengatur gaya visual halaman web, sedangkan HTML mengatur strukturnya.'
        }
      ]
    },
    research: {
      label: 'UNIT 2 • STUDENT RESEARCH',
      tagClass: 'tag-purple',
      questions: [
        {
          q: 'Dalam penelitian "Pengaruh Penggunaan Timer Belajar terhadap Fokus Siswa", yang menjadi variabel bebas adalah...',
          options: [
            'Skor fokus siswa',
            'Penggunaan timer belajar',
            'Jumlah soal ujian',
            'Nama responden'
          ],
          answer: 1,
          exp: 'Variabel bebas adalah faktor yang sengaja diberikan/diubah untuk melihat pengaruhnya.'
        },
        {
          q: 'Dugaan sementara yang dirumuskan peneliti sebelum melakukan pengujian data disebut...',
          options: ['Hipotesis', 'Daftar Pustaka', 'Abstrak', 'Lampiran'],
          answer: 0,
          exp: 'Hipotesis adalah jawaban sementara yang akan diuji kebenarannya melalui eksperimen.'
        },
        {
          q: 'Mengapa peneliti perlu mencatat skor sebelum dan sesudah perlakuan pada responden yang sama?',
          options: [
            'Agar tabel terlihat penuh',
            'Untuk mengukur perubahan (selisih) secara objektif',
            'Supaya tidak perlu membuat grafik',
            'Agar semua nilai menjadi 5'
          ],
          answer: 1,
          exp: 'Data sebelum-sesudah memungkinkan kita menghitung selisih perubahan skor secara terukur.'
        },
        {
          q: 'Grafik yang paling tepat untuk membandingkan skor fokus sebelum dan sesudah pada 5 responden adalah...',
          options: ['Column Chart (Grafik Batang)', 'Diagram Venn', 'Peta Konsep', 'Flowchart'],
          answer: 0,
          exp: 'Column Chart memudahkan perbandingan nilai antar kategori/responden secara berdampingan.'
        },
        {
          q: 'Langkah terakhir setelah mengumpulkan data dan menganalisis grafik dalam penelitian siswa adalah...',
          options: [
            'Menghapus data lama',
            'Menarik kesimpulan berdasarkan bukti data',
            'Mengganti nama responden',
            'Mengubah rumus agar selalu meningkat'
          ],
          answer: 1,
          exp: 'Kesimpulan harus disusun secara jujur sesuai hasil pengamatan dan analisis data.'
        }
      ]
    },
    ipa: {
      label: 'UNIT 3 • IPA KELAS 9',
      tagClass: 'tag-green',
      questions: [
        {
          q: 'Bagian otak yang berperan utama dalam mengatur perhatian, fokus, dan pengambilan keputusan saat belajar adalah...',
          options: ['Korteks Prefrontal', 'Sumsum Tulang Belakang', 'Medula Oblongata', 'Saraf Sensorik Kaki'],
          answer: 0,
          exp: 'Korteks prefrontal di bagian depan otak berfungsi sebagai pusat kendali fokus dan fungsi eksekutif.'
        },
        {
          q: 'Unit terkecil penyusun sistem saraf yang berfungsi menghantarkan impuls listrik adalah...',
          options: ['Nefron', 'Neuron', 'Alveolus', 'Trombosit'],
          answer: 1,
          exp: 'Neuron (sel saraf) menghantarkan impuls dari reseptor ke sistem saraf pusat dan efektor.'
        },
        {
          q: 'Pada pewarisan sifat (Hukum Mendel), persilangan antara individu bergenotipe Aa dengan Aa akan menghasilkan rasio genotipe...',
          options: ['1 : 1', '3 : 1', '1 : 2 : 1', '2 : 1'],
          answer: 2,
          exp: 'Persilangan monohibrid heterozigot (Aa × Aa) menghasilkan AA : Aa : aa = 1 : 2 : 1.'
        },
        {
          q: 'Berdasarkan Hukum Ohm, jika hambatan R = 10 Ω dan arus listrik I = 2 A, maka besar tegangan listrik (V) adalah...',
          options: ['5 Volt', '12 Volt', '20 Volt', '0,2 Volt'],
          answer: 2,
          exp: 'Rumus Hukum Ohm: V = I × R = 2 A × 10 Ω = 20 Volt.'
        },
        {
          q: 'Contoh penerapan bioteknologi konvensional dalam kehidupan sehari-hari adalah pembuatan...',
          options: ['Tempe menggunakan Rhizopus oryzae', 'Tanaman transgenik anti hama', 'Kloning domba Dolly', 'Insulin rekombinan'],
          answer: 0,
          exp: 'Tempe memanfaatkan fermentasi jamur Rhizopus oryzae secara tradisional (bioteknologi konvensional).'
        }
      ]
    }
  };

  const ACHIEVEMENTS = [
    { id: 'first_step', icon: '🌱', title: 'Langkah Pertama', desc: 'Selesaikan 1 sesi fokus.', target: 1, metric: (s) => s.totalSessions },
    { id: 'focus_rookie', icon: '📚', title: 'Fokus Pemula', desc: 'Selesaikan 5 sesi belajar.', target: 5, metric: (s) => s.totalSessions },
    { id: 'pomodoro_warrior', icon: '⏱️', title: 'Pejuang Pomodoro', desc: 'Kumpulkan 120 menit belajar.', target: 120, metric: (s) => s.totalMinutes },
    { id: 'streak_3', icon: '🔥', title: 'Streak 3 Hari', desc: 'Belajar 3 hari berturut-turut.', target: 3, metric: (s) => s.streak },
    { id: 'concentration_master', icon: '🐹', title: 'Sahabat Hamu', desc: 'Selesaikan 15 sesi belajar.', target: 15, metric: (s) => s.totalSessions },
    { id: 'true_scholar', icon: '🏆', title: 'Kutu Buku Sejati', desc: 'Kumpulkan 300 menit belajar.', target: 300, metric: (s) => s.totalMinutes }
  ];

  const defaultState = {
    settings: {
      studyMinutes: 25,
      breakMinutes: 5,
      autoSwitch: true,
      notifications: true,
      sound: 'Classic',
      theme: 'purple',
      darkMode: false
    },
    xp: 0,
    sessions: [],
    unlockedIds: [],
    bestQuizScores: { ict: null, research: null, ipa: null }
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

  // Quiz runtime state
  let activeQuizKey = null;
  let quizIndex = 0;
  let quizSelected = null;
  let quizChecked = false;
  let quizCorrectCount = 0;
  let quizHearts = 3;
  let quizXpEarned = 0;

  const $ = (id) => document.getElementById(id);
  const ringProgress = $('ringProgress');
  const ringKnobGroup = $('ringKnobGroup');
  const startPauseBtn = $('startPauseBtn');
  const startPauseLabel = $('startPauseLabel');

  ringProgress.style.strokeDasharray = `${RING_CIRCUMFERENCE} ${RING_CIRCUMFERENCE}`;

  /* ------------------------------------------------------------------------
     Storage & Theme / Dark Mode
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
        bestQuizScores: { ...defaultState.bestQuizScores, ...(parsed.bestQuizScores || {}) }
      };
    } catch {
      return structuredClone(defaultState);
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore
    }
  }

  function applyAppearance() {
    document.body.setAttribute('data-theme', state.settings.theme);
    document.body.classList.toggle('dark-mode', Boolean(state.settings.darkMode));
    $('darkModeBtn').textContent = state.settings.darkMode ? '☀️' : '🌙';
  }

  $('darkModeBtn').addEventListener('click', () => {
    state.settings.darkMode = !state.settings.darkMode;
    saveState();
    applyAppearance();
  });

  /* ------------------------------------------------------------------------
     Navigation
     ------------------------------------------------------------------------ */
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      document.querySelectorAll('.screen').forEach((s) => s.classList.toggle('active', s.id === target));
      document.querySelectorAll('.nav-item').forEach((n) => n.classList.toggle('active', n === btn));
      if (target === 'screenProgress') renderProgress();
      if (target === 'screenQuiz') renderQuizScores();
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
    $('topStreakCount').textContent = String(computeStreak());
    $('topXpCount').textContent = `${state.xp} XP`;
    $('userLevel').textContent = String(Math.floor(state.xp / 100) + 1);
  }

  function updateTimerUI() {
    $('timerDisplay').textContent = formatTime(remainingSeconds);
    document.title = isRunning
      ? `${formatTime(remainingSeconds)} (${mode === 'study' ? 'Fokus' : 'Istirahat'}) — Study Timer`
      : 'Study Timer — Belajar Bareng Hamu';

    const progress = totalSeconds > 0 ? remainingSeconds / totalSeconds : 0;
    ringProgress.style.strokeDashoffset = String(RING_CIRCUMFERENCE * (1 - progress));
    ringKnobGroup.setAttribute('transform', `rotate(${(1 - progress) * 360} 120 120)`);

    const isStudy = mode === 'study';
    $('modeStudyBtn').classList.toggle('active', isStudy);
    $('modeBreakBtn').classList.toggle('active', !isStudy);
    $('timerModeLabel').textContent = isStudy ? 'STUDY' : 'BREAK';
    $('xpRewardTag').textContent = isStudy ? '+25 XP saat selesai' : 'Waktu istirahat otak';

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
    tipIndex = (tipIndex + 1) % HAMU_TIPS.length;
    $('mascotMessage').textContent = HAMU_TIPS[tipIndex];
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
      $('mascotMessage').textContent = 'Cicit! Hebat banget! +25 XP buat kamu. Sekarang istirahat dulu ya!';
      switchMode('break', state.settings.autoSwitch);
    } else {
      notifyUser('Istirahat Selesai! 🐹', `Siap lanjut fokus ${state.settings.studyMinutes} menit bareng Hamu?`);
      $('mascotMessage').textContent = 'Energi penuh lagi! Yuk mulai sesi fokus berikutnya!';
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
     Notifications & Web Audio
     ------------------------------------------------------------------------ */
  function showToast(icon, text) {
    $('toastIcon').textContent = icon;
    $('toastText').textContent = text;
    const banner = $('toastBanner');
    banner.classList.add('show');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => banner.classList.remove('show'), 3500);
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
        tone(523.25, 0, 0.15);
        tone(659.25, 0.13, 0.15);
        tone(783.99, 0.26, 0.3);
      } else if (soundName === 'Soft Chime') {
        tone(587.33, 0, 0.22, 'sine');
        tone(880, 0.18, 0.35, 'sine');
      } else if (soundName === 'Digital Bell') {
        tone(987.77, 0, 0.14, 'square', 0.07);
        tone(1318.51, 0.18, 0.25, 'square', 0.07);
      } else if (soundName === 'Wrong') {
        tone(220, 0, 0.18, 'sawtooth', 0.07);
        tone(180, 0.15, 0.22, 'sawtooth', 0.07);
      }
    } catch {
      // Ignore
    }
  }

  /* ------------------------------------------------------------------------
     Latihan Soal (Duolingo-Style Quiz Runner)
     ------------------------------------------------------------------------ */
  function renderQuizScores() {
    ['ict', 'research', 'ipa'].forEach((k) => {
      const best = state.bestQuizScores[k];
      $(`score-${k}`).textContent = best !== null ? `Skor terbaik: ${best}/5` : 'Skor terbaik: -';
    });
  }

  document.querySelectorAll('[data-start-quiz]').forEach((btn) => {
    btn.addEventListener('click', () => startQuiz(btn.dataset.startQuiz));
  });

  function startQuiz(key) {
    activeQuizKey = key;
    quizIndex = 0;
    quizSelected = null;
    quizChecked = false;
    quizCorrectCount = 0;
    quizHearts = 3;
    quizXpEarned = 0;

    $('quizHomeView').classList.add('hidden');
    $('quizSummaryView').classList.add('hidden');
    $('quizRunnerView').classList.remove('hidden');
    renderQuizQuestion();
  }

  function renderQuizQuestion() {
    const unit = QUIZ_BANK[activeQuizKey];
    const item = unit.questions[quizIndex];

    $('quizProgressFill').style.width = `${Math.round((quizIndex / unit.questions.length) * 100)}%`;
    $('quizHearts').textContent = '❤️'.repeat(Math.max(0, quizHearts)) + '🖤'.repeat(Math.max(0, 3 - quizHearts));

    const tag = $('quizSubjectTag');
    tag.textContent = `${unit.label} • SOAL ${quizIndex + 1}/${unit.questions.length}`;
    tag.className = `card-tag ${unit.tagClass}`;
    $('quizQuestionText').textContent = item.q;

    const optsEl = $('quizOptions');
    optsEl.innerHTML = '';
    quizSelected = null;
    quizChecked = false;

    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.innerHTML = `<span class="opt-key">${idx + 1}</span><span>${optText}</span>`;
      btn.addEventListener('click', () => {
        if (quizChecked) return;
        quizSelected = idx;
        optsEl.querySelectorAll('.quiz-option').forEach((b, i) => b.classList.toggle('selected', i === idx));
        $('quizActionBtn').disabled = false;
      });
      optsEl.appendChild(btn);
    });

    $('quizFeedback').classList.add('hidden');
    const actionBtn = $('quizActionBtn');
    actionBtn.textContent = 'PERIKSA';
    actionBtn.className = 'btn-3d btn-green btn-full';
    actionBtn.disabled = true;
  }

  $('quizActionBtn').addEventListener('click', () => {
    const unit = QUIZ_BANK[activeQuizKey];
    const item = unit.questions[quizIndex];

    if (!quizChecked) {
      quizChecked = true;
      const isCorrect = quizSelected === item.answer;
      const opts = $('quizOptions').querySelectorAll('.quiz-option');
      opts[item.answer].classList.add('correct');
      if (!isCorrect && quizSelected !== null) {
        opts[quizSelected].classList.add('wrong');
      }

      const fb = $('quizFeedback');
      fb.classList.remove('hidden', 'is-correct', 'is-wrong');
      if (isCorrect) {
        quizCorrectCount += 1;
        quizXpEarned += 10;
        state.xp += 10;
        saveState();
        updateHeaderStats();
        playSound('Classic');
        fb.classList.add('is-correct');
        $('feedbackTitle').textContent = '🎉 Benar sekali! (+10 XP)';
      } else {
        quizHearts = Math.max(0, quizHearts - 1);
        $('quizHearts').textContent = '❤️'.repeat(quizHearts) + '🖤'.repeat(3 - quizHearts);
        playSound('Wrong');
        fb.classList.add('is-wrong');
        $('feedbackTitle').textContent = '😅 Kurang tepat!';
        $('quizActionBtn').className = 'btn-3d btn-red btn-full';
      }
      $('feedbackExp').textContent = item.exp;
      $('quizActionBtn').textContent =
        quizIndex + 1 >= unit.questions.length || quizHearts === 0 ? 'LIHAT HASIL' : 'LANJUT';
    } else {
      quizIndex += 1;
      if (quizIndex >= unit.questions.length || quizHearts === 0) {
        finishQuiz();
      } else {
        renderQuizQuestion();
      }
    }
  });

  function finishQuiz() {
    const prevBest = state.bestQuizScores[activeQuizKey] ?? 0;
    if (quizCorrectCount > prevBest) {
      state.bestQuizScores[activeQuizKey] = quizCorrectCount;
      saveState();
    }
    $('quizRunnerView').classList.add('hidden');
    $('quizSummaryView').classList.remove('hidden');
    $('summaryTitle').textContent = quizHearts === 0 ? 'Nyawa Habis! Coba Lagi Yuk' : 'Latihan Selesai!';
    $('summarySub').textContent =
      quizCorrectCount >= 4 ? 'Hamu kagum! Pemahamanmu luar biasa!' : 'Bagus! Terus berlatih biar makin jago!';
    $('sumCorrect').textContent = `${quizCorrectCount}/5`;
    $('sumXp').textContent = `+${quizXpEarned} XP`;
  }

  $('exitQuizBtn').addEventListener('click', () => {
    $('quizRunnerView').classList.add('hidden');
    $('quizHomeView').classList.remove('hidden');
    renderQuizScores();
  });

  $('backToQuizHomeBtn').addEventListener('click', () => {
    $('quizSummaryView').classList.add('hidden');
    $('quizHomeView').classList.remove('hidden');
    renderQuizScores();
  });

  /* ------------------------------------------------------------------------
     Settings Modal
     ------------------------------------------------------------------------ */
  $('openSettingsBtn').addEventListener('click', () => {
    $('inputStudyMin').value = String(state.settings.studyMinutes);
    $('inputBreakMin').value = String(state.settings.breakMinutes);
    $('autoSwitchToggle').checked = state.settings.autoSwitch;
    $('darkModeToggle').checked = state.settings.darkMode;
    $('notifToggle').checked = state.settings.notifications;
    $('settingSoundVal').textContent = `${state.settings.sound} ›`;
    document.querySelectorAll('.theme-swatch').forEach((b) => {
      b.classList.toggle('active', b.dataset.themeChoice === state.settings.theme);
    });
    $('settingsModal').classList.remove('hidden');
  });

  $('closeSettingsBtn').addEventListener('click', () => {
    applyAppearance();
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
      document.body.setAttribute('data-theme', btn.dataset.themeChoice);
    });
  });

  $('saveSettingsBtn').addEventListener('click', () => {
    state.settings.studyMinutes = Math.min(120, Math.max(1, parseInt($('inputStudyMin').value, 10) || 25));
    state.settings.breakMinutes = Math.min(60, Math.max(1, parseInt($('inputBreakMin').value, 10) || 5));
    state.settings.autoSwitch = $('autoSwitchToggle').checked;
    state.settings.darkMode = $('darkModeToggle').checked;
    state.settings.notifications = $('notifToggle').checked;
    const activeSwatch = document.querySelector('.theme-swatch.active');
    if (activeSwatch) state.settings.theme = activeSwatch.dataset.themeChoice;

    if (state.settings.notifications && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    saveState();
    applyAppearance();
    if (!isRunning) resetTimer();
    else updateTimerUI();
    $('settingsModal').classList.add('hidden');
    showToast('✅', 'Pengaturan tersimpan!');
  });

  /* ------------------------------------------------------------------------
     Progress & Achievements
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
    state.xp = Math.max(state.xp, 150);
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
  applyAppearance();
  updateTimerUI();
  renderQuizScores();
})();
