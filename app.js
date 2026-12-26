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
      label: 'UNIT 1 • ICT (SEMESTER 1)',
      tagClass: 'tag-blue',
      questions: [
        {
          q: 'Aplikasi di komputer atau HP yang digunakan untuk membuka situs web (seperti Chrome atau Edge) disebut...',
          options: ['Spreadsheet', 'Browser', 'Antivirus', 'Printer'],
          answer: 1,
          exp: 'Browser (peramban) adalah aplikasi untuk mengakses dan menampilkan halaman web di internet.'
        },
        {
          q: 'Rumus sederhana di Excel atau Google Sheets untuk menjumlahkan data dari sel B2 sampai B6 adalah...',
          options: ['=SUM(B2:B6)', '=MIN(B2:B6)', '=IF(B2:B6)', '=TEXT(B2:B6)'],
          answer: 0,
          exp: 'Fungsi SUM digunakan untuk menjumlahkan angka dalam rentang sel tertentu.'
        },
        {
          q: 'Contoh kata sandi (password) yang paling aman untuk akun belajar adalah...',
          options: ['123456', 'tanggal lahir', 'Kombinasi huruf besar, kecil, & angka', 'namasaya'],
          answer: 2,
          exp: 'Kata sandi yang kuat menggabungkan huruf besar, huruf kecil, angka, dan simbol.'
        },
        {
          q: 'Perangkat lunak yang digunakan untuk membuat slide presentasi di kelas adalah...',
          options: ['PowerPoint / Google Slides', 'Calculator', 'Paint', 'Notepad'],
          answer: 0,
          exp: 'PowerPoint dan Google Slides dibuat khusus untuk menyusun materi presentasi.'
        },
        {
          q: 'Jaringan komputer global yang menghubungkan jutaan perangkat di seluruh dunia disebut...',
          options: ['Bluetooth', 'Internet', 'Flashdisk', 'Keyboard'],
          answer: 1,
          exp: 'Internet memungkinkan pertukaran informasi dan komunikasi jarak jauh di seluruh dunia.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Tombol pintas (shortcut) Ctrl + C pada keyboard digunakan untuk menyalin teks atau file.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Ctrl + C untuk menyalin (Copy), sedangkan Ctrl + V untuk menempel (Paste).'
        },
        {
          q: 'Mesin pencari (search engine) yang sering digunakan untuk mencari referensi belajar di internet adalah...',
          options: ['Google Search', 'Microsoft Paint', 'WinRAR', 'Task Manager'],
          answer: 0,
          exp: 'Google Search adalah mesin pencari untuk menemukan artikel, gambar, dan informasi di web.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Kita boleh membagikan kode OTP atau password akun kepada teman dekat di media sosial.',
          options: ['Benar', 'Salah'],
          answer: 1,
          exp: 'Salah! Kode OTP dan password bersifat rahasia dan tidak boleh dibagikan ke siapa pun.'
        }
      ]
    },
    research: {
      label: 'UNIT 2 • STUDENT RESEARCH (SEMESTER 1)',
      tagClass: 'tag-purple',
      questions: [
        {
          q: 'Langkah paling awal sebelum memulai sebuah penelitian sederhana adalah...',
          options: [
            'Mencetak laporan akhir',
            'Menentukan topik dan masalah yang ingin diteliti',
            'Membuat grafik batang',
            'Membagikan hadiah'
          ],
          answer: 1,
          exp: 'Penelitian selalu diawali dengan menemukan topik atau pertanyaan masalah yang jelas.'
        },
        {
          q: 'Orang yang menjawab pertanyaan atau ikut diuji dalam penelitian disebut...',
          options: ['Responden', 'Editor', 'Moderator', 'Kameramen'],
          answer: 0,
          exp: 'Responden adalah pihak yang memberikan data atau tanggapan dalam suatu penelitian.'
        },
        {
          q: 'Mengapa data hasil pengamatan sebaiknya disusun dalam bentuk tabel?',
          options: [
            'Supaya sulit dibaca',
            'Agar data rapi, jelas, dan mudah dibandingkan',
            'Supaya kertas cepat habis',
            'Agar tidak perlu dihitung'
          ],
          answer: 1,
          exp: 'Tabel membantu merapikan angka dan informasi sehingga pola datanya mudah dilihat.'
        },
        {
          q: 'Dugaan sementara atau jawaban awal sebelum data dikumpulkan disebut...',
          options: ['Hipotesis', 'Biodata', 'Daftar Isi', 'Penutup'],
          answer: 0,
          exp: 'Hipotesis adalah perkiraan awal yang akan dibuktikan kebenarannya lewat pengamatan.'
        },
        {
          q: 'Bagian paling akhir yang berisi ringkasan hasil penelitian sesuai data yang diperoleh adalah...',
          options: ['Judul', 'Kesimpulan', 'Kata Pengantar', 'Sampul'],
          answer: 1,
          exp: 'Kesimpulan merangkum temuan utama berdasarkan data yang sudah dikumpulkan.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Data penelitian boleh diubah-ubah sendiri agar hasilnya terlihat selalu bagus.',
          options: ['Benar', 'Salah'],
          answer: 1,
          exp: 'Salah! Kejujuran data adalah prinsip utama dalam penelitian ilmiah.'
        },
        {
          q: 'Cara mengumpulkan data dengan membagikan daftar pertanyaan tertulis kepada responden disebut...',
          options: ['Kuesioner / Angket', 'Lukisan', 'Pidato', 'Puisi'],
          answer: 0,
          exp: 'Kuesioner atau angket berisi daftar pertanyaan terstruktur untuk dijawab responden.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Grafik batang membantu kita membandingkan hasil sebelum dan sesudah pengujian dengan cepat.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Visualisasi grafik membuat perbandingan kenaikan atau penurunan data langsung terlihat.'
        }
      ]
    },
    ipa: {
      label: 'UNIT 3 • IPA KELAS 9 (SEMESTER 1)',
      tagClass: 'tag-green',
      questions: [
        {
          q: 'Organ utama pada sistem saraf pusat yang berfungsi sebagai pusat kendali tubuh dan konsentrasi belajar adalah...',
          options: ['Otak', 'Lambung', 'Jantung', 'Ginjal'],
          answer: 0,
          exp: 'Otak mengolah informasi, mengatur fokus, ingatan, dan mengendalikan seluruh aktivitas tubuh.'
        },
        {
          q: 'Pembelahan sel yang menghasilkan 2 sel anakan yang identik dan berfungsi untuk pertumbuhan tubuh adalah...',
          options: ['Mitosis', 'Meiosis', 'Fotosintesis', 'Respirasi'],
          answer: 0,
          exp: 'Mitosis terjadi pada sel tubuh untuk pertumbuhan dan mengganti sel yang rusak.'
        },
        {
          q: 'Peristiwa jatuhnya serbuk sari ke kepala putik pada bunga tumbuhan disebut...',
          options: ['Penyerbukan', 'Penguapan', 'Pencernaan', 'Pengembunan'],
          answer: 0,
          exp: 'Penyerbukan adalah tahap awal perkembangbiakan generatif pada tumbuhan berbiji.'
        },
        {
          q: 'Dalam listrik statis, jika dua benda bermuatan listrik sejenis (sama-sama positif) didekatkan, maka keduanya akan...',
          options: ['Tarik-menarik', 'Tolak-menolak', 'Diam saja', 'Melebur'],
          answer: 1,
          exp: 'Muatan sejenis saling tolak-menolak, sedangkan muatan berbeda jenis saling tarik-menarik.'
        },
        {
          q: 'Partikel penyusun atom yang memiliki muatan listrik negatif adalah...',
          options: ['Proton', 'Neutron', 'Elektron', 'Foton'],
          answer: 2,
          exp: 'Elektron bermuatan negatif, proton bermuatan positif, dan neutron tidak bermuatan (netral).'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Perkembangbiakan tumbuhan secara cangkok dan setek termasuk perkembangbiakan vegetatif buatan.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Cangkok dan setek dilakukan dengan bantuan manusia tanpa peleburan sel kelamin.'
        },
        {
          q: 'Alat yang digunakan untuk mendeteksi ada atau tidaknya muatan listrik statis pada suatu benda adalah...',
          options: ['Elektroskop', 'Termometer', 'Barometer', 'Stetoskop'],
          answer: 0,
          exp: 'Elektroskop bekerja berdasarkan prinsip tolak-menolak muatan listrik pada daun logamnya.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Istirahat singkat saat belajar membantu sel saraf memulihkan energi agar tidak cepat lelah.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Jeda istirahat menjaga kerja sistem saraf tetap optimal.'
        }
      ]
    },
    math: {
      label: 'UNIT 4 • MATEMATIKA KELAS 9 (SEM. 1)',
      tagClass: 'tag-pink',
      questions: [
        {
          q: 'Hasil dari 2³ × 2² adalah...',
          options: ['2⁵ = 32', '2⁶ = 64', '4⁵ = 1024', '2¹ = 2'],
          answer: 0,
          exp: 'Sifat perkalian pangkat dengan basis sama: aᵐ × aⁿ = aᵐ⁺ⁿ, jadi 2³⁺² = 2⁵ = 32.'
        },
        {
          q: 'Nilai dari 5⁰ adalah...',
          options: ['0', '1', '5', 'Tidak terdefinisi'],
          answer: 1,
          exp: 'Setiap bilangan bukan nol yang dipangkatkan 0 hasilnya adalah 1.'
        },
        {
          q: 'Hasil sederhana dari √36 + √16 adalah...',
          options: ['10', '20', '52', '14'],
          answer: 0,
          exp: '√36 = 6 dan √16 = 4, sehingga 6 + 4 = 10.'
        },
        {
          q: 'Bentuk sederhana dari √50 adalah...',
          options: ['5√2', '2√5', '25√2', '10√5'],
          answer: 0,
          exp: '√50 = √(25 × 2) = √25 × √2 = 5√2.'
        },
        {
          q: 'Pada persamaan kuadrat x² - 5x + 6 = 0, nilai a, b, dan c berturut-turut adalah...',
          options: ['1, -5, 6', '1, 5, 6', '2, -5, 6', '0, -5, 6'],
          answer: 0,
          exp: 'Bentuk umum ax² + bx + c = 0, sehingga a = 1, b = -5, dan c = 6.'
        },
        {
          q: 'Akar-akar dari persamaan kuadrat x² - 9 = 0 adalah...',
          options: ['x = 3 atau x = -3', 'x = 9 atau x = -9', 'x = 3 saja', 'x = 0 atau x = 9'],
          answer: 0,
          exp: 'x² = 9, maka x = ±√9 yaitu x = 3 atau x = -3.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Nilai dari (3²)³ sama dengan 3⁶.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Pada pangkat yang dipangkatkan, pangkatnya dikalikan: 2 × 3 = 6.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: 2⁻² hasilnya adalah bilangan negatif (-4).',
          options: ['Benar', 'Salah'],
          answer: 1,
          exp: 'Salah! Pangkat negatif artinya pecahan: 2⁻² = 1 / 2² = 1/4 (positif).'
        }
      ]
    },
    lang: {
      label: 'UNIT 5 • BAHASA INDO & INGGRIS (SEM. 1)',
      tagClass: 'tag-teal',
      questions: [
        {
          q: 'Teks yang bertujuan memaparkan hasil kegiatan percobaan atau eksperimen secara objektif disebut teks...',
          options: ['Laporan Percobaan', 'Cerpen', 'Pantun', 'Dongeng'],
          answer: 0,
          exp: 'Teks laporan percobaan memuat tujuan, alat/bahan, langkah, hasil, dan simpulan.'
        },
        {
          q: 'Tujuan utama dari teks pidato persuasif adalah...',
          options: [
            'Mengajak atau meyakinkan pendengar untuk melakukan sesuatu',
            'Menceritakan kisah khayalan',
            'Menjelaskan cara memasak mie',
            'Menghibur dengan teka-teki'
          ],
          answer: 0,
          exp: 'Kata persuasif berarti membujuk atau mengajak audiens mengikuti gagasan pembicara.'
        },
        {
          q: 'Ungkapan bahasa Inggris yang tepat untuk memberi selamat kepada teman yang juara lomba adalah...',
          options: ['Congratulations!', 'I am sorry to hear that', 'See you later', 'Excuse me'],
          answer: 0,
          exp: '"Congratulations!" digunakan untuk mengucapkan selamat atas keberhasilan seseorang.'
        },
        {
          q: 'Kalimat "I hope you will win the speech contest!" merupakan ungkapan...',
          options: ['Hope (Harapan)', 'Apology (Permintaan maaf)', 'Prohibition (Larangan)', 'Warning (Peringatan)'],
          answer: 0,
          exp: 'Kata "hope" menyatakan harapan baik untuk orang lain di masa depan.'
        },
        {
          q: 'Dalam bahasa Inggris, kata sambung "in order to" atau "so that" digunakan untuk menyatakan...',
          options: ['Tujuan (Purpose)', 'Waktu lampau', 'Kepemilikan', 'Perbandingan'],
          answer: 0,
          exp: '"In order to" dan "so that" artinya "agar / supaya", digunakan untuk menyatakan tujuan.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Dalam teks laporan percobaan, kita harus menulis fakta sesuai hasil pengamatan.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Laporan percobaan bersifat ilmiah dan faktual, bukan karangan fiksi.'
        },
        {
          q: 'Kata "selain itu" dan "oleh karena itu" dalam paragraf berfungsi sebagai...',
          options: ['Konjungsi (kata hubung)', 'Kata benda', 'Kata sifat', 'Imbuhan'],
          answer: 0,
          exp: 'Konjungsi menghubungkan antarkalimat atau antarparagraf agar padu.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: "Get well soon!" adalah ungkapan untuk teman yang sedang sakit.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! "Get well soon!" berarti "Semoga lekas sembuh!".'
        }
      ]
    },
    social: {
      label: 'UNIT 6 • IPS & PPKN KELAS 9 (SEM. 1)',
      tagClass: 'tag-blue',
      questions: [
        {
          q: 'Benua terluas di permukaan bumi yang juga menjadi tempat negara Indonesia berada adalah Benua...',
          options: ['Asia', 'Eropa', 'Australia', 'Afrika'],
          answer: 0,
          exp: 'Benua Asia adalah benua terluas dan berpenduduk terbanyak di dunia.'
        },
        {
          q: 'Benua yang dijuluki "Benua Biru" karena sebagian besar penduduknya bermata biru adalah...',
          options: ['Eropa', 'Amerika', 'Afrika', 'Antartika'],
          answer: 0,
          exp: 'Benua Eropa sering dijuluki Benua Biru.'
        },
        {
          q: 'Proses mendunianya interaksi antarnegara akibat kemajuan teknologi informasi dan transportasi disebut...',
          options: ['Globalisasi', 'Urbanisasi', 'Reboisasi', 'Transmigrasi'],
          answer: 0,
          exp: 'Globalisasi membuat batas informasi dan budaya antarnegara terasa semakin dekat.'
        },
        {
          q: 'Sikap yang tepat dalam menghadapi arus globalisasi bagi pelajar Indonesia adalah...',
          options: [
            'Menyaring budaya asing sesuai nilai Pancasila',
            'Meniru semua budaya luar tanpa seleksi',
            'Menolak semua teknologi modern',
            'Melupakan budaya daerah sendiri'
          ],
          answer: 0,
          exp: 'Kita harus selektif mengambil hal positif dan tetap berpegang pada jati diri Pancasila.'
        },
        {
          q: 'Pancasila sebagai dasar negara tercantum secara resmi dalam Pembukaan UUD 1945 alinea ke...',
          options: ['Keempat', 'Pertama', 'Kedua', 'Ketiga'],
          answer: 0,
          exp: 'Rumusan sila-sila Pancasila terdapat pada alinea keempat Pembukaan UUD NRI Tahun 1945.'
        },
        {
          q: 'Contoh perwujudan nilai sila ke-3 Pancasila (Persatuan Indonesia) di sekolah adalah...',
          options: [
            'Bekerja sama dalam kerja bakti tanpa membeda-bedakan teman',
            'Mencontek saat ujian',
            'Memilih-milih teman berdasarkan kekayaan',
            'Datang terlambat ke upacara'
          ],
          answer: 0,
          exp: 'Gotong royong dan menghargai keragaman teman memperkuat persatuan.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Negara Mesir dan Nigeria terletak di Benua Afrika.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Keduanya merupakan negara besar di Benua Afrika.'
        },
        {
          type: 'boolean',
          q: 'Benar atau Salah: Salah satu dampak positif globalisasi adalah kemudahan mengakses sumber belajar dari seluruh dunia.',
          options: ['Benar', 'Salah'],
          answer: 0,
          exp: 'Benar! Internet memudahkan pelajar mencari materi edukasi secara global.'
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
    bestQuizScores: { mixed: null, ict: null, research: null, ipa: null, math: null, lang: null, social: null }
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
  let activeQuizQuestions = [];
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

  function triggerHamuJump(el) {
    if (!el) return;
    clearTimeout(el._jumpTimer);
    el.classList.remove('hamu-jump-now');
    void el.offsetWidth;
    el.classList.add('hamu-jump-now');
    el._jumpTimer = setTimeout(() => el.classList.remove('hamu-jump-now'), 560);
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
      if (target === 'screenQuiz') {
        renderQuizScores();
        triggerHamuJump($('quizHamuImg'));
      }
      if (target === 'screenTimer') triggerHamuJump($('timerHamuImg'));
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

    const timerHamu = $('timerHamuImg');
    if (timerHamu) {
      const nextPose = !isStudy ? 'break' : isRunning ? 'go' : 'idle';
      if (timerHamu.dataset.pose !== nextPose) {
        timerHamu.dataset.pose = nextPose;
        timerHamu.src = `assets/hamu-${nextPose}.png`;
      }
      timerHamu.classList.toggle('hamu-running', isRunning);
      timerHamu.classList.toggle('is-go', nextPose === 'go');
    }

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
    triggerHamuJump($('timerHamuImg'));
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
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function prepareQuestion(rawItem, subjectLabel, subjectTagClass) {
    if (rawItem.type === 'boolean') {
      return { ...rawItem, subjectLabel, subjectTagClass };
    }
    const indexed = rawItem.options.map((text, i) => ({ text, isAnswer: i === rawItem.answer }));
    const shuffled = shuffleArray(indexed);
    return {
      ...rawItem,
      options: shuffled.map((o) => o.text),
      answer: shuffled.findIndex((o) => o.isAnswer),
      subjectLabel,
      subjectTagClass
    };
  }

  function renderQuizScores() {
    ['mixed', 'ict', 'research', 'ipa', 'math', 'lang', 'social'].forEach((k) => {
      const el = $(`score-${k}`);
      if (!el) return;
      const best = state.bestQuizScores[k];
      el.textContent = best !== null ? `Skor terbaik: ${best}/5` : 'Skor terbaik: -';
    });
  }

  document.querySelectorAll('[data-start-quiz]').forEach((btn) => {
    btn.addEventListener('click', () => startQuiz(btn.dataset.startQuiz));
  });

  function startQuiz(key) {
    activeQuizKey = key;
    if (key === 'mixed') {
      const pool = Object.values(QUIZ_BANK).flatMap((unit) =>
        unit.questions.map((q) => prepareQuestion(q, unit.label, unit.tagClass))
      );
      activeQuizQuestions = shuffleArray(pool).slice(0, 5);
    } else {
      const unit = QUIZ_BANK[key];
      activeQuizQuestions = shuffleArray(unit.questions)
        .slice(0, 5)
        .map((q) => prepareQuestion(q, unit.label, unit.tagClass));
    }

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
    const item = activeQuizQuestions[quizIndex];
    const total = activeQuizQuestions.length;

    $('quizProgressFill').style.width = `${Math.round((quizIndex / total) * 100)}%`;
    $('quizHearts').textContent = '❤️'.repeat(Math.max(0, quizHearts)) + '🖤'.repeat(Math.max(0, 3 - quizHearts));

    const tag = $('quizSubjectTag');
    tag.textContent = `${item.subjectLabel} • SOAL ${quizIndex + 1}/${total}`;
    tag.className = `card-tag ${item.subjectTagClass}`;
    $('quizQuestionText').textContent = item.q;

    const optsEl = $('quizOptions');
    optsEl.innerHTML = '';
    optsEl.classList.toggle('boolean-grid', item.type === 'boolean');
    quizSelected = null;
    quizChecked = false;

    item.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option';
      btn.innerHTML =
        item.type === 'boolean'
          ? `<span>${idx === 0 ? '✅ ' : '❌ '}${optText}</span>`
          : `<span class="opt-key">${idx + 1}</span><span>${optText}</span>`;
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
    const item = activeQuizQuestions[quizIndex];
    const total = activeQuizQuestions.length;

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
        quizIndex + 1 >= total || quizHearts === 0 ? 'LIHAT HASIL' : 'LANJUT';
    } else {
      quizIndex += 1;
      if (quizIndex >= total || quizHearts === 0) {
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
    const sumImg = $('summaryHamuImg');
    if (sumImg) {
      sumImg.src = quizCorrectCount >= 3 ? 'assets/hamu-seed.png' : 'assets/hamu-book.png';
      triggerHamuJump(sumImg);
    }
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

  // Offline PWA Support (Service Worker)
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Ignore registration errors in unsupported contexts (e.g. file://)
      });
    });
  }

  window.addEventListener('offline', () => {
    showToast('📡', 'Mode Offline aktif — Timer & Latihan tetap berjalan!');
  });

  window.addEventListener('online', () => {
    showToast('🌐', 'Kembali terhubung ke internet.');
  });

  // Boot
  applyAppearance();
  updateTimerUI();
  renderQuizScores();
})();
