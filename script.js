/* ===== كلمة ع الماشي — Main Application ===== */

const App = {
  state: {
    usedQuestions: new Set(),
    favorites: new Set(),
    stats: { spins: 0, categoryUsage: {} },
    selectedCategory: null,
    currentQuestion: null,
    isSpinning: false,
    wheelRotation: 0,
    soundEnabled: true,
    darkMode: true,
    deferredPrompt: null,
    questionHistory: [],
    historyIndex: -1
  },

  elements: {},

  init() {
    this.cacheElements();
    this.loadState();
    this.applyTheme();
    this.drawWheel();
    this.renderCategoryChips();
    this.renderCategoriesGrid();
    this.bindEvents();
    this.updateRemainingBadge();
    this.registerServiceWorker();
    this.setupInstallPrompt();
    this.playSplash();
  },

  cacheElements() {
    const ids = [
      'splash', 'app', 'wheelCanvas', 'btnSpin', 'btnSpinBottom',
      'questionCard', 'questionCategory', 'questionText', 'remainingBadge',
      'categoryChips', 'btnFavorite', 'btnInterview', 'btnSaveImage', 'btnShare',
      'searchInput', 'searchResults', 'favoritesList', 'favoritesEmpty',
      'statTotal', 'statUsed', 'statFavorites', 'statSpins', 'statsCategories',
      'btnResetStats', 'categoriesGrid', 'interviewMode', 'interviewCategory',
      'interviewText', 'btnCloseInterview', 'btnFullscreen', 'btnPrevQuestion',
      'btnNextQuestion', 'settingsPanel', 'settingsOverlay', 'btnCloseSettings',
      'toggleDarkMode', 'toggleSound', 'btnResetQuestions', 'btnInstall', 'toast',
      'drawer', 'drawerOverlay', 'btnMenu', 'btnSettings'
    ];
    ids.forEach(id => { this.elements[id] = document.getElementById(id); });
  },

  /* ----- Persistence ----- */
  loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem('kalma_state') || '{}');
      if (saved.usedQuestions) this.state.usedQuestions = new Set(saved.usedQuestions);
      if (saved.favorites) this.state.favorites = new Set(saved.favorites);
      if (saved.stats) this.state.stats = { ...this.state.stats, ...saved.stats };
      if (saved.soundEnabled !== undefined) this.state.soundEnabled = saved.soundEnabled;
      if (saved.darkMode !== undefined) this.state.darkMode = saved.darkMode;
    } catch (e) { /* ignore */ }

    this.elements.toggleSound.checked = this.state.soundEnabled;
    this.elements.toggleDarkMode.checked = this.state.darkMode;
  },

  saveState() {
    localStorage.setItem('kalma_state', JSON.stringify({
      usedQuestions: [...this.state.usedQuestions],
      favorites: [...this.state.favorites],
      stats: this.state.stats,
      soundEnabled: this.state.soundEnabled,
      darkMode: this.state.darkMode
    }));
  },

  /* ----- Splash ----- */
  playSplash() {
    setTimeout(() => {
      this.elements.splash.classList.add('fade-out');
      this.elements.app.classList.remove('hidden');
      setTimeout(() => this.elements.splash.remove(), 600);
    }, 2200);
  },

  /* ----- Wheel Drawing ----- */
  drawWheel() {
    const canvas = this.elements.wheelCanvas;
    const ctx = canvas.getContext('2d');
    const size = canvas.width;
    const center = size / 2;
    const radius = center - 4;
    const categories = Object.values(CATEGORIES);
    const sliceAngle = (2 * Math.PI) / categories.length;

    ctx.clearRect(0, 0, size, size);

    categories.forEach((cat, i) => {
      const start = i * sliceAngle - Math.PI / 2;
      const end = start + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.arc(center, center, radius, start, end);
      ctx.closePath();

      const grad = ctx.createRadialGradient(center, center, 0, center, center, radius);
      grad.addColorStop(0, this.adjustColor(cat.color, 30));
      grad.addColorStop(1, cat.color);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(0,0,0,0.3)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(center, center);
      ctx.rotate(start + sliceAngle / 2);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0a0a0a';
      ctx.font = 'bold 13px "Noto Sans Arabic", sans-serif';
      ctx.fillText(cat.icon, radius * 0.55, 5);
      ctx.font = '600 11px "Noto Sans Arabic", sans-serif';
      ctx.fillText(cat.name, radius * 0.72, 5);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(center, center, 36, 0, 2 * Math.PI);
    const innerGrad = ctx.createRadialGradient(center, center, 0, center, center, 36);
    innerGrad.addColorStop(0, '#E8D48B');
    innerGrad.addColorStop(1, '#8B6914');
    ctx.fillStyle = innerGrad;
    ctx.fill();
    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 3;
    ctx.stroke();
  },

  adjustColor(hex, amount) {
    const num = parseInt(hex.replace('#', ''), 16);
    const r = Math.min(255, (num >> 16) + amount);
    const g = Math.min(255, ((num >> 8) & 0xff) + amount);
    const b = Math.min(255, (num & 0xff) + amount);
    return `rgb(${r},${g},${b})`;
  },

  /* ----- Spin Logic ----- */
  spin() {
    if (this.state.isSpinning) return;

    const available = this.getAvailableQuestions();
    if (available.length === 0) {
      this.showToast('تم استخدام كل الأسئلة! سيتم إعادة التعيين');
      this.resetUsedQuestions();
      return this.spin();
    }

    this.state.isSpinning = true;
    this.elements.btnSpin.disabled = true;
    this.playSound('spin');

    const question = available[Math.floor(Math.random() * available.length)];
    const catIndex = Object.keys(CATEGORIES).indexOf(question.category);
    const sliceAngle = 360 / Object.keys(CATEGORIES).length;
    const targetAngle = 360 - (catIndex * sliceAngle + sliceAngle / 2);
    const spins = 5 + Math.random() * 3;
    const totalRotation = spins * 360 + targetAngle;
    const duration = 4000 + Math.random() * 1500;
    const startRotation = this.state.wheelRotation;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = startRotation + totalRotation * eased;

      this.elements.wheelCanvas.style.transform = `rotate(${current}deg)`;

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        this.state.wheelRotation = current % 360;
        this.onSpinComplete(question);
      }
    };

    requestAnimationFrame(animate);
  },

  onSpinComplete(question) {
    this.state.isSpinning = false;
    this.elements.btnSpin.disabled = false;
    this.state.usedQuestions.add(question.id);
    this.state.currentQuestion = question;
    this.state.questionHistory.push(question);
    this.state.historyIndex = this.state.questionHistory.length - 1;

    this.state.stats.spins++;
    const cat = question.category;
    this.state.stats.categoryUsage[cat] = (this.state.stats.categoryUsage[cat] || 0) + 1;

    this.saveState();
    this.playSound('win');
    this.showQuestion(question);
    this.updateRemainingBadge();
  },

  getAvailableQuestions() {
    let pool = QUESTIONS.filter(q => !this.state.usedQuestions.has(q.id));
    if (this.state.selectedCategory) {
      pool = pool.filter(q => q.category === this.state.selectedCategory);
    }
    return pool;
  },

  showQuestion(question) {
    const cat = CATEGORIES[question.category];
    const card = this.elements.questionCard;
    card.classList.remove('hidden');
    this.elements.questionCategory.textContent = `${cat.icon} ${cat.name}`;
    this.elements.questionCategory.style.background = `${cat.color}22`;
    this.elements.questionCategory.style.color = cat.color;
    this.elements.questionText.textContent = question.text;

    const favBtn = this.elements.btnFavorite;
    if (this.state.favorites.has(question.id)) {
      favBtn.classList.add('active');
      favBtn.querySelector('svg').setAttribute('fill', 'currentColor');
    } else {
      favBtn.classList.remove('active');
      favBtn.querySelector('svg').setAttribute('fill', 'none');
    }
  },

  /* ----- Category Chips ----- */
  renderCategoryChips() {
    const container = this.elements.categoryChips;
    container.innerHTML = '';

    const allChip = document.createElement('button');
    allChip.className = 'chip active';
    allChip.textContent = 'الكل';
    allChip.addEventListener('click', () => this.selectCategory(null, allChip));
    container.appendChild(allChip);

    Object.values(CATEGORIES).forEach(cat => {
      const chip = document.createElement('button');
      chip.className = 'chip';
      chip.textContent = `${cat.icon} ${cat.name}`;
      chip.addEventListener('click', () => this.selectCategory(cat.id, chip));
      container.appendChild(chip);
    });
  },

  selectCategory(id, chipEl) {
    this.state.selectedCategory = id;
    document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
    chipEl.classList.add('active');
    this.updateRemainingBadge();
  },

  updateRemainingBadge() {
    const count = this.getAvailableQuestions().length;
    this.elements.remainingBadge.textContent = `${count} سؤال متبقي`;
  },

  /* ----- Favorites ----- */
  toggleFavorite() {
    if (!this.state.currentQuestion) return;
    const id = this.state.currentQuestion.id;
    if (this.state.favorites.has(id)) {
      this.state.favorites.delete(id);
      this.showToast('تمت الإزالة من المفضلة');
    } else {
      this.state.favorites.add(id);
      this.showToast('تمت الإضافة للمفضلة');
    }
    this.saveState();
    this.showQuestion(this.state.currentQuestion);
    this.renderFavorites();
  },

  renderFavorites() {
    const list = this.elements.favoritesList;
    const empty = this.elements.favoritesEmpty;
    const favQuestions = QUESTIONS.filter(q => this.state.favorites.has(q.id));

    list.innerHTML = '';
    if (favQuestions.length === 0) {
      empty.classList.remove('hidden');
      return;
    }
    empty.classList.add('hidden');

    favQuestions.forEach(q => {
      const item = this.createListItem(q);
      list.appendChild(item);
    });
  },

  /* ----- Search ----- */
  handleSearch(query) {
    const results = this.elements.searchResults;
    results.innerHTML = '';
    if (!query.trim()) return;

    const matches = QUESTIONS.filter(q =>
      q.text.includes(query) ||
      CATEGORIES[q.category].name.includes(query)
    );

    matches.forEach(q => results.appendChild(this.createListItem(q)));
  },

  createListItem(question) {
    const cat = CATEGORIES[question.category];
    const item = document.createElement('div');
    item.className = 'list-item';
    item.innerHTML = `
      <div class="list-item-category">${cat.icon} ${cat.name}</div>
      <div class="list-item-text">${question.text}</div>
    `;
    item.addEventListener('click', () => {
      this.state.currentQuestion = question;
      this.showQuestion(question);
      this.navigateTo('home');
    });
    return item;
  },

  /* ----- Statistics ----- */
  renderStats() {
    this.elements.statTotal.textContent = QUESTIONS.length;
    this.elements.statUsed.textContent = this.state.usedQuestions.size;
    this.elements.statFavorites.textContent = this.state.favorites.size;
    this.elements.statSpins.textContent = this.state.stats.spins;

    const container = this.elements.statsCategories;
    container.innerHTML = '';
    const maxUsage = Math.max(1, ...Object.values(this.state.stats.categoryUsage));

    Object.values(CATEGORIES).forEach(cat => {
      const count = this.state.stats.categoryUsage[cat.id] || 0;
      const pct = (count / maxUsage) * 100;
      const item = document.createElement('div');
      item.className = 'stat-bar-item';
      item.innerHTML = `
        <span class="stat-bar-label">${cat.icon} ${cat.name}</span>
        <div class="stat-bar-track"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
        <span class="stat-bar-count">${count}</span>
      `;
      container.appendChild(item);
    });
  },

  resetStats() {
    this.state.stats = { spins: 0, categoryUsage: {} };
    this.saveState();
    this.renderStats();
    this.showToast('تم إعادة تعيين الإحصائيات');
  },

  resetUsedQuestions() {
    this.state.usedQuestions.clear();
    this.saveState();
    this.updateRemainingBadge();
    this.showToast('تم إعادة تعيين الأسئلة');
  },

  /* ----- Categories Grid ----- */
  renderCategoriesGrid() {
    const grid = this.elements.categoriesGrid;
    grid.innerHTML = '';

    Object.values(CATEGORIES).forEach(cat => {
      const count = QUESTIONS.filter(q => q.category === cat.id).length;
      const card = document.createElement('div');
      card.className = 'category-card';
      card.style.borderColor = `${cat.color}44`;
      card.innerHTML = `
        <div class="category-card-icon">${cat.icon}</div>
        <div class="category-card-name">${cat.name}</div>
        <div class="category-card-count">${count} سؤال</div>
      `;
      card.addEventListener('click', () => {
        const chip = [...document.querySelectorAll('.chip')].find(
          c => c.textContent.includes(cat.name)
        );
        if (chip) this.selectCategory(cat.id, chip);
        this.navigateTo('home');
      });
      grid.appendChild(card);
    });
  },

  /* ----- Interview Mode ----- */
  openInterview() {
    if (!this.state.currentQuestion) return;
    const q = this.state.currentQuestion;
    const cat = CATEGORIES[q.category];
    this.elements.interviewCategory.textContent = `${cat.icon} ${cat.name}`;
    this.elements.interviewCategory.style.background = `${cat.color}22`;
    this.elements.interviewCategory.style.color = cat.color;
    this.elements.interviewText.textContent = q.text;
    this.elements.interviewMode.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
  },

  closeInterview() {
    this.elements.interviewMode.classList.add('hidden');
    document.body.style.overflow = '';
    if (document.fullscreenElement) document.exitFullscreen();
  },

  toggleFullscreen() {
    const el = this.elements.interviewMode;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.() || el.webkitRequestFullscreen?.();
    } else {
      document.exitFullscreen();
    }
  },

  navigateQuestion(dir) {
    const newIndex = this.state.historyIndex + dir;
    if (newIndex < 0 || newIndex >= this.state.questionHistory.length) return;
    this.state.historyIndex = newIndex;
    const q = this.state.questionHistory[newIndex];
    this.state.currentQuestion = q;
    const cat = CATEGORIES[q.category];
    this.elements.interviewCategory.textContent = `${cat.icon} ${cat.name}`;
    this.elements.interviewCategory.style.background = `${cat.color}22`;
    this.elements.interviewCategory.style.color = cat.color;
    this.elements.interviewText.textContent = q.text;
    this.showQuestion(q);
  },

  /* ----- Save as Image ----- */
  saveAsImage() {
    if (!this.state.currentQuestion) return;
    const q = this.state.currentQuestion;
    const cat = CATEGORIES[q.category];

    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1080;
    const ctx = canvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 1080, 1080);
    grad.addColorStop(0, '#0a0a0a');
    grad.addColorStop(1, '#1a1a1a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1080);

    ctx.strokeStyle = '#C9A84C';
    ctx.lineWidth = 4;
    ctx.strokeRect(40, 40, 1000, 1000);

    const logo = new Image();
    logo.crossOrigin = 'anonymous';
    logo.onload = () => {
      ctx.drawImage(logo, 440, 60, 200, 200);

      ctx.fillStyle = '#C9A84C';
      ctx.font = 'bold 48px "Noto Sans Arabic", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('كلمة ع الماشي', 540, 310);

      ctx.fillStyle = cat.color;
      ctx.font = '600 36px "Noto Sans Arabic", sans-serif';
      ctx.fillText(`${cat.icon} ${cat.name}`, 540, 400);

      ctx.fillStyle = '#f5f0e8';
      ctx.font = 'bold 52px "Noto Sans Arabic", sans-serif';
      this.wrapText(ctx, q.text, 540, 500, 900, 70);

      const link = document.createElement('a');
      link.download = `kalma-question-${q.id}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      this.showToast('تم حفظ الصورة');
    };
    logo.src = 'assets/logo.png';
  },

  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    words.forEach((word, i) => {
      const test = line + word + ' ';
      if (ctx.measureText(test).width > maxWidth && i > 0) {
        ctx.fillText(line, x, currentY);
        line = word + ' ';
        currentY += lineHeight;
      } else {
        line = test;
      }
    });
    ctx.fillText(line, x, currentY);
  },

  /* ----- Share ----- */
  async shareQuestion() {
    if (!this.state.currentQuestion) return;
    const text = this.state.currentQuestion.text;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'كلمة ع الماشي', text });
      } catch (e) { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      this.showToast('تم نسخ السؤال');
    }
  },

  /* ----- Sound ----- */
  playSound(type) {
    if (!this.state.soundEnabled) return;
    const ctx = this.audioCtx || (this.audioCtx = new (window.AudioContext || window.webkitAudioContext)());
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    if (type === 'spin') {
      osc.frequency.setValueAtTime(200, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.15);
    } else if (type === 'win') {
      osc.frequency.setValueAtTime(523, ctx.currentTime);
      osc.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
      osc.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    }
  },

  /* ----- Theme ----- */
  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.state.darkMode ? 'dark' : 'light');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = this.state.darkMode ? '#C9A84C' : '#f8f6f2';
  },

  /* ----- Navigation ----- */
  navigateTo(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById(`view${view.charAt(0).toUpperCase() + view.slice(1)}`)?.classList.add('active');

    document.querySelectorAll('.bottom-btn[data-view]').forEach(b => {
      b.classList.toggle('active', b.dataset.view === view);
    });
    document.querySelectorAll('.nav-item').forEach(n => {
      n.classList.toggle('active', n.dataset.view === view);
    });

    if (view === 'favorites') this.renderFavorites();
    if (view === 'stats') this.renderStats();

    this.closeDrawer();
  },

  /* ----- Drawer ----- */
  openDrawer() { this.elements.drawer.classList.add('open'); },
  closeDrawer() { this.elements.drawer.classList.remove('open'); },

  /* ----- Settings ----- */
  openSettings() { this.elements.settingsPanel.classList.remove('hidden'); },
  closeSettings() { this.elements.settingsPanel.classList.add('hidden'); },

  /* ----- Toast ----- */
  showToast(msg) {
    const toast = this.elements.toast;
    toast.textContent = msg;
    toast.classList.remove('hidden');
    toast.classList.add('show');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.classList.add('hidden'), 300);
    }, 2500);
  },

  /* ----- PWA ----- */
  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./service-worker.js').catch(() => {});
    }
  },

  setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      this.state.deferredPrompt = e;
      this.elements.btnInstall.classList.remove('hidden');
    });

    this.elements.btnInstall.addEventListener('click', async () => {
      if (!this.state.deferredPrompt) return;
      this.state.deferredPrompt.prompt();
      await this.state.deferredPrompt.userChoice;
      this.state.deferredPrompt = null;
      this.elements.btnInstall.classList.add('hidden');
    });
  },

  /* ----- Events ----- */
  bindEvents() {
    this.elements.btnSpin.addEventListener('click', () => this.spin());
    this.elements.btnSpinBottom.addEventListener('click', () => {
      this.navigateTo('home');
      this.spin();
    });

    this.elements.btnFavorite.addEventListener('click', () => this.toggleFavorite());
    this.elements.btnInterview.addEventListener('click', () => this.openInterview());
    this.elements.btnSaveImage.addEventListener('click', () => this.saveAsImage());
    this.elements.btnShare.addEventListener('click', () => this.shareQuestion());

    this.elements.btnCloseInterview.addEventListener('click', () => this.closeInterview());
    this.elements.btnFullscreen.addEventListener('click', () => this.toggleFullscreen());
    this.elements.btnPrevQuestion.addEventListener('click', () => this.navigateQuestion(-1));
    this.elements.btnNextQuestion.addEventListener('click', () => this.navigateQuestion(1));

    this.elements.searchInput.addEventListener('input', (e) => this.handleSearch(e.target.value));

    this.elements.btnResetStats.addEventListener('click', () => this.resetStats());
    this.elements.btnResetQuestions.addEventListener('click', () => this.resetUsedQuestions());

    this.elements.toggleDarkMode.addEventListener('change', (e) => {
      this.state.darkMode = e.target.checked;
      this.applyTheme();
      this.saveState();
    });

    this.elements.toggleSound.addEventListener('change', (e) => {
      this.state.soundEnabled = e.target.checked;
      this.saveState();
    });

    this.elements.btnMenu.addEventListener('click', () => this.openDrawer());
    this.elements.drawerOverlay.addEventListener('click', () => this.closeDrawer());
    this.elements.btnSettings.addEventListener('click', () => this.openSettings());
    this.elements.settingsOverlay.addEventListener('click', () => this.closeSettings());
    this.elements.btnCloseSettings.addEventListener('click', () => this.closeSettings());

    document.querySelectorAll('[data-view]').forEach(el => {
      el.addEventListener('click', () => this.navigateTo(el.dataset.view));
    });
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
