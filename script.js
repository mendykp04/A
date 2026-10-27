/* =========================================================
   APINYAFLIX — script.js
   เว็บหน้าเดียว (single page): สลับแสดง/ซ่อน section แทนการเปลี่ยนหน้า
   ข้อมูลทั้งหมดอ่านจากตัวแปร DATA ใน data.js
   ทุกข้อความจาก data ใส่ผ่าน textContent เสมอ (ไม่ใช้ innerHTML) จึงปลอดภัย
   ========================================================= */
'use strict';

/* ---------------------------------------------------------
   ตัวช่วยทั่วไป
   --------------------------------------------------------- */

// สร้าง element พร้อม class และข้อความ (ข้อความใส่ด้วย textContent ปลอดภัยจากการแทรกโค้ด)
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

// สร้างรูปพร้อมตัวจัดการกรณีโหลดไม่ได้
function createImg(src, { alt = '', lazy = false, position = '', onFail } = {}) {
  const img = document.createElement('img');
  img.alt = alt;
  img.decoding = 'async';
  if (lazy) img.setAttribute('loading', 'lazy');
  if (position) img.style.objectPosition = position;
  if (onFail) img.addEventListener('error', onFail, { once: true });
  img.src = src;
  return img;
}

// อ่าน/เขียน localStorage แบบไม่พังถ้าเบราว์เซอร์บล็อก (เช่นโหมดไม่ระบุตัวตน)
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch (e) { /* ข้ามเงียบๆ */ } }
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

// แปลงคำบรรยายเป็นรายการย่อหน้า (รองรับทั้งข้อความที่คั่นด้วยบรรทัดว่าง และ array)
function toParagraphs(text) {
  const parts = Array.isArray(text) ? text : String(text || '').split(/\n\s*\n/);
  return parts.map((p) => String(p).trim()).filter(Boolean);
}

// อักษรแรกของชื่อ (ข้ามสระหน้าอย่าง เ แ โ ใ ไ ให้ได้พยัญชนะตัวแรก)
function initialOf(name) {
  const chars = Array.from(String(name || '').trim());
  const first = chars.find((ch) => !/[เแโใไ\s]/.test(ch));
  return (first || chars[0] || '?').toUpperCase();
}

/* ---------------------------------------------------------
   สถานะของเว็บ และ element ที่ใช้บ่อย
   --------------------------------------------------------- */
const state = {
  profile: null,        // โปรไฟล์ที่เลือก
  profileIndex: 0,
  view: 'rows',         // 'rows' | 'grid'
  modalItem: null,      // การ์ดที่เปิดอยู่ใน popup
  lastFocus: null,      // element ที่โฟกัสก่อนเปิด popup (คืนโฟกัสตอนปิด)
  slideIndex: 0,
  slideCount: 0,
  slideTimer: null,
  savedScrollY: 0,
  busy: false           // กันกดโปรไฟล์ซ้ำระหว่างแอนิเมชัน
};

const categoryOf = new Map(); // การ์ด → หมวดของมัน (ใช้หา "ความทรงจำที่คล้ายกัน")

const $ = (id) => document.getElementById(id);
const dom = {
  intro: $('intro'), introLogo: $('intro-logo'),
  profilesScreen: $('profiles-screen'), profileList: $('profile-list'), manageBtn: $('manage-btn'),
  manageDialog: $('manage-dialog'), manageMsg: $('manage-msg'), manageOk: $('manage-ok'),
  browseScreen: $('browse-screen'), navbar: $('navbar'), navLinks: $('nav-links'), navLogo: $('nav-logo'),
  menuToggle: $('menu-toggle'),
  search: $('search'), searchBtn: $('search-btn'), searchInput: $('search-input'),
  bellBtn: $('bell-btn'), bellCount: $('bell-count'), bellDropdown: $('bell-dropdown'), notifList: $('notif-list'),
  navProfile: $('nav-profile'), navAvatarSlot: $('nav-avatar-slot'),
  greeting: $('greeting'), pageTitle: $('page-title'),
  rowsView: $('rows-view'), gridView: $('grid-view'), noResults: $('no-results'),
  viewBtns: document.querySelectorAll('.view-btn'),
  modal: $('modal'), modalClose: $('modal-close'),
  heroSlides: $('hero-slides'), heroPrev: $('hero-prev'), heroNext: $('hero-next'), heroDots: $('hero-dots'),
  modalTitle: $('modal-title'), playBtn: $('play-btn'), muteBtn: $('mute-btn'), eq: $('eq'),
  modalDate: $('modal-date'), modalDesc: $('modal-desc'),
  modalLocation: $('modal-location'), modalCast: $('modal-cast'), modalSong: $('modal-song'),
  rowLocation: $('row-location'), rowCast: $('row-cast'), rowSong: $('row-song'),
  similar: $('similar'), similarGrid: $('similar-grid')
};

/* =========================================================
   ระบบเพลง: audio player ตัวเดียวสำหรับทั้งเว็บ
   - เล่นเพลงใหม่ → fade-out เพลงเดิมให้จบก่อน แล้วค่อย fade-in เพลงใหม่ (ไม่เล่นซ้อน)
   - ทุกคำสั่งมี "token" ถ้ามีคำสั่งใหม่เข้ามาระหว่าง fade คำสั่งเก่าจะยกเลิกตัวเอง
   - ไฟล์ไม่มี/เล่นไม่ได้ → ข้ามเงียบๆ
   - iPhone ปรับ audio.volume ไม่ได้ จึงใช้ Web Audio (GainNode) ทำ fade แทน
   ========================================================= */
const MUTE_KEY = 'apinyaflix-muted';

const Player = (function () {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.setAttribute('playsinline', '');

  let current = '';      // path เพลงที่โหลดอยู่ (ตามที่เขียนใน data.js)
  let playing = false;   // กำลังเล่น/ตั้งใจจะเล่นอยู่ไหม (ใช้แสดงปุ่ม)
  let muted = store.get(MUTE_KEY) === '1';
  let level = 0;         // ระดับเสียงที่เราคุมเอง 0–1
  let token = 0;
  let fadeTimer = null;
  let fadeDone = null;
  let ctx = null;
  let gain = null;
  const listeners = [];

  audio.muted = muted;

  // เช็กว่าเบราว์เซอร์นี้ปรับ volume ได้จริงไหม (iOS จะปรับไม่ได้)
  const volumeWorks = (function () {
    try {
      audio.volume = 0.5;
      const ok = Math.abs(audio.volume - 0.5) < 0.01;
      audio.volume = 1;
      return ok;
    } catch (e) { return false; }
  })();

  function notify() { listeners.forEach((fn) => { try { fn(); } catch (e) { /* ignore */ } }); }
  function setPlaying(value) { playing = value; notify(); }

  // ตั้งระดับเสียง
  function applyLevel(value) {
    level = Math.max(0, Math.min(1, value));
    if (gain) gain.gain.value = level;
    else if (volumeWorks) audio.volume = level;
  }

  // สร้างเส้นทางเสียงผ่าน GainNode (เฉพาะเครื่องที่ปรับ volume ไม่ได้ และเปิดผ่าน http/https)
  function ensureGain() {
    if (volumeWorks || gain || !/^https?:$/.test(location.protocol)) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      const source = ctx.createMediaElementSource(audio);
      gain = ctx.createGain();
      gain.gain.value = level;
      source.connect(gain);
      gain.connect(ctx.destination);
    } catch (e) { gain = null; }
  }

  function cancelFade() {
    if (fadeTimer) { clearInterval(fadeTimer); fadeTimer = null; }
    if (fadeDone) { const done = fadeDone; fadeDone = null; done(); }
  }

  // ค่อยๆ เปลี่ยนระดับเสียงไปที่ target ภายใน ms มิลลิวินาที
  function fadeTo(target, ms) {
    cancelFade();
    if (!ms || Math.abs(level - target) < 0.01) { applyLevel(target); return Promise.resolve(); }
    return new Promise((resolve) => {
      const from = level;
      const start = performance.now();
      fadeDone = resolve;
      fadeTimer = setInterval(() => {
        const p = Math.min(1, (performance.now() - start) / ms);
        applyLevel(from + (target - from) * p);
        if (p >= 1) cancelFade();
      }, 30);
    });
  }

  // สั่ง audio.play() ถ้าล้มเหลว (ไม่มีไฟล์ ฯลฯ) ให้ข้ามเงียบๆ
  async function startAudio(myToken) {
    try {
      await audio.play();
      return myToken === token;
    } catch (e) {
      if (myToken === token) { current = ''; setPlaying(false); }
      return false;
    }
  }

  async function fadeOutAndPause(myToken, ms) {
    if (!audio.paused) {
      await fadeTo(0, ms);
      if (myToken !== token) return false;
      audio.pause();
    }
    return true;
  }

  // เล่นเพลง src (ค่าเริ่มต้น: วนซ้ำ + fade-in 1 วินาที)
  async function play(src, options = {}) {
    const loop = options.loop !== false;
    const fadeMs = typeof options.fade === 'number' ? options.fade : 1000;
    const myToken = ++token;

    if (!src) { setPlaying(false); await fadeOutAndPause(myToken, 800); return; }

    ensureGain();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});

    // เพลงเดิม: เล่นต่อ/ดังขึ้นกลับมา
    if (src === current) {
      audio.loop = loop;
      setPlaying(true);
      if (audio.paused && !(await startAudio(myToken))) return;
      if (myToken === token) await fadeTo(1, fadeMs);
      return;
    }

    // เพลงใหม่: fade-out เพลงเดิมให้จบก่อน
    if (!audio.paused) {
      await fadeTo(0, 800);
      if (myToken !== token) return;
      audio.pause();
    }

    current = src;
    audio.loop = loop;
    audio.src = src;
    applyLevel(fadeMs ? 0 : 1);
    setPlaying(true);
    if (!(await startAudio(myToken))) return;
    await fadeTo(1, fadeMs);
  }

  // หยุดชั่วคราว (กดเล่นต่อได้จากจุดเดิม)
  async function pause() {
    const myToken = ++token;
    setPlaying(false);
    await fadeOutAndPause(myToken, 500);
  }

  // หยุดและเลิกใช้เพลงปัจจุบัน
  async function stop() {
    const myToken = ++token;
    setPlaying(false);
    if (await fadeOutAndPause(myToken, 800)) current = '';
  }

  function setMuted(value) {
    muted = !!value;
    audio.muted = muted;
    store.set(MUTE_KEY, muted ? '1' : '0');   // จำสถานะปิดเสียงไว้ทั้งเว็บ
    notify();
  }

  audio.addEventListener('ended', () => setPlaying(false));
  audio.addEventListener('error', () => {
    if (!current) return;          // ไม่มีเพลงที่ตั้งใจเล่นอยู่ ไม่ต้องทำอะไร
    token++;
    cancelFade();
    current = '';
    setPlaying(false);
  });

  return {
    play, pause, stop, setMuted,
    isMuted: () => muted,
    isPlaying: () => playing,
    isCurrent: (src) => !!src && src === current,
    onChange: (fn) => listeners.push(fn)
  };
})();

// เล่นเพลงของการ์ด
function playSong(item) {
  Player.play(item && item.song ? item.song : '');
}

// อัปเดตปุ่มเล่น/หยุด ปุ่มเสียง และคลื่นเสียงใน popup ให้ตรงกับสถานะเพลง
function updatePlayerUI() {
  const item = state.modalItem;
  const hasSong = !!(item && item.song);
  const playingThis = hasSong && Player.isPlaying() && Player.isCurrent(item.song);

  dom.playBtn.disabled = !hasSong;
  dom.playBtn.textContent = !hasSong ? '♪ ยังไม่มีเพลง' : (playingThis ? '❚❚ หยุด' : '▶ เล่นเพลง');
  dom.eq.hidden = !hasSong;            // การ์ดที่ไม่มีเพลง ไม่ต้องโชว์คลื่นเสียง
  dom.eq.classList.toggle('is-playing', playingThis && !Player.isMuted());

  const muted = Player.isMuted();
  dom.muteBtn.classList.toggle('is-muted', muted);
  dom.muteBtn.setAttribute('aria-pressed', String(muted));
  dom.muteBtn.setAttribute('aria-label', muted ? 'เปิดเสียง' : 'ปิดเสียง');
}

/* =========================================================
   หน้าที่ 0: อินโทร
   ========================================================= */
function runIntro() {
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    showScreen('profiles');
  };
  dom.introLogo.addEventListener('animationend', finish, { once: true });
  dom.intro.addEventListener('click', finish, { once: true });  // แตะเพื่อข้ามได้
  setTimeout(finish, reducedMotion ? 300 : 2600);                // กันพลาด เผื่อ animationend ไม่ทำงาน
}

// แสดงหน้าที่ต้องการ ซ่อนหน้าอื่นทั้งหมด
function showScreen(name) {
  const screens = { intro: dom.intro, profiles: dom.profilesScreen, browse: dom.browseScreen };
  Object.keys(screens).forEach((key) => {
    screens[key].hidden = key !== name;
    screens[key].classList.remove('is-leaving');
  });
  window.scrollTo(0, 0);
}

/* =========================================================
   หน้าที่ 1: เลือกผู้ชม
   ========================================================= */
const FALLBACK_COLORS = ['#2D7FF9', '#1DB954', '#8E44EC', '#F5841F']; // ฟ้า เขียว ม่วง ส้ม

// สร้างรูปโปรไฟล์ ถ้าโหลดไม่ได้ → พื้นสีสด + อักษรแรกของชื่อ
function createAvatar(profile, index, className) {
  const box = el('div', 'avatar ' + className);
  const showFallback = () => {
    box.replaceChildren(el('span', 'avatar-letter', initialOf(profile.name)));
    box.classList.add('is-fallback');
    box.style.backgroundColor = FALLBACK_COLORS[index % FALLBACK_COLORS.length];
  };
  if (profile.image) box.append(createImg(profile.image, { onFail: showFallback }));
  else showFallback();
  return box;
}

function renderProfiles() {
  dom.profileList.replaceChildren();
  DATA.profiles.forEach((profile, index) => {
    const li = el('li');
    const btn = el('button', 'profile-btn');
    btn.type = 'button';
    btn.append(createAvatar(profile, index, 'profile-avatar'), el('span', 'profile-name', profile.name));
    btn.addEventListener('click', () => selectProfile(index, btn));
    li.append(btn);
    dom.profileList.append(li);
  });
}

// คลิกโปรไฟล์: เล่นเสียงอินโทร → รูปขยายกลางจอ → fade ไปหน้าเรียกดู
async function selectProfile(index, button) {
  if (state.busy) return;
  state.busy = true;
  state.profile = DATA.profiles[index];
  state.profileIndex = index;

  if (DATA.introSound) Player.play(DATA.introSound, { loop: false, fade: 0 });

  await zoomProfile(button.querySelector('.profile-avatar'));
  renderBrowse();
  showScreen('browse');
  state.busy = false;
}

// แอนิเมชันรูปโปรไฟล์ขยายเข้ากลางจอ (ใช้ transform/opacity ล้วน)
async function zoomProfile(avatar) {
  if (!avatar || reducedMotion || !avatar.animate) {
    dom.profilesScreen.classList.add('is-leaving');
    await wait(reducedMotion ? 50 : 450);
    return;
  }
  const rect = avatar.getBoundingClientRect();
  const clone = avatar.cloneNode(true);
  clone.classList.add('avatar-zoom');
  Object.assign(clone.style, {
    left: rect.left + 'px', top: rect.top + 'px',
    width: rect.width + 'px', height: rect.height + 'px',
    fontSize: getComputedStyle(avatar).fontSize
  });
  document.body.append(clone);

  const dx = window.innerWidth / 2 - (rect.left + rect.width / 2);
  const dy = window.innerHeight / 2 - (rect.top + rect.height / 2);
  const scale = Math.min(window.innerWidth, window.innerHeight) * 0.5 / rect.width;

  dom.profilesScreen.classList.add('is-leaving');
  try {
    await clone.animate(
      [{ transform: 'translate(0, 0) scale(1)' }, { transform: `translate(${dx}px, ${dy}px) scale(${scale})` }],
      { duration: 700, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'forwards' }
    ).finished;
    await clone.animate(
      [{ opacity: 1 }, { opacity: 0 }],
      { duration: 450, easing: 'ease', fill: 'forwards' }
    ).finished;
  } catch (e) { /* แอนิเมชันถูกยกเลิก ไม่เป็นไร */ }
  clone.remove();
}

// popup "จัดการโปรไฟล์"
function openManageDialog() {
  dom.manageDialog.hidden = false;
  void dom.manageDialog.offsetWidth;   // บังคับ reflow ให้ transition ทำงาน
  dom.manageDialog.classList.add('is-open');
  dom.manageOk.focus();
}
function closeManageDialog() {
  dom.manageDialog.classList.remove('is-open');
  setTimeout(() => { if (!dom.manageDialog.classList.contains('is-open')) dom.manageDialog.hidden = true; }, 250);
  dom.manageBtn.focus();
}

/* =========================================================
   หน้าที่ 2: เรียกดู
   ========================================================= */

// แทน {profile} ในข้อความด้วยชื่อโปรไฟล์ที่เลือก
function fillProfile(text) {
  const name = state.profile ? state.profile.name : '';
  return String(text || '').split('{profile}').join(name);
}

// สร้างหน้าเรียกดูใหม่ทั้งหมดตามโปรไฟล์ที่เลือก
function renderBrowse() {
  dom.navAvatarSlot.replaceChildren(createAvatar(state.profile, state.profileIndex, 'nav-avatar'));
  dom.greeting.textContent = state.profile.greeting || '';
  dom.pageTitle.textContent = DATA.pageTitle || '';
  renderNav();
  renderRows();
  renderGrid();
  clearSearch();
  closeSearch();
  setView('rows');
  updateNavbarBg();
}

// เมนูใน navbar: "หน้าหลัก" + ชื่อหมวด
function renderNav() {
  dom.navLinks.replaceChildren();
  const links = [{ label: 'หน้าหลัก', target: '' }].concat(
    DATA.categories.map((cat, i) => ({ label: fillProfile(cat.title), target: 'row-' + i }))
  );
  links.forEach((link, i) => {
    const li = el('li');
    const a = el('a', 'nav-link' + (i === 0 ? ' is-active' : ''), link.label);
    a.href = '#' + link.target;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      dom.navLinks.querySelectorAll('.nav-link').forEach((n) => n.classList.toggle('is-active', n === a));
      closeMobileMenu();
      scrollToSection(link.target);
    });
    li.append(a);
    dom.navLinks.append(li);
  });
}

// เลื่อนไปยังแถวที่เลือก (ถ้าว่าง = กลับบนสุด)
function scrollToSection(id) {
  const behavior = reducedMotion ? 'auto' : 'smooth';
  if (!id) { window.scrollTo({ top: 0, behavior }); return; }
  if (state.view !== 'rows') setView('rows');
  if (dom.searchInput.value) { clearSearch(); closeSearch(); }
  const target = $(id);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - dom.navbar.offsetHeight - 6;
  window.scrollTo({ top, behavior });
}

// navbar: โปร่ง → ดำทึบเมื่อเลื่อนลง
function updateNavbarBg() {
  dom.navbar.classList.toggle('is-solid', window.scrollY > 20);
}

function toggleMobileMenu() {
  const open = !dom.navbar.classList.contains('menu-open');
  dom.navbar.classList.toggle('menu-open', open);
  dom.menuToggle.setAttribute('aria-expanded', String(open));
  if (open) closeBell();
}
function closeMobileMenu() {
  dom.navbar.classList.remove('menu-open');
  dom.menuToggle.setAttribute('aria-expanded', 'false');
}

/* ---------- กระดิ่งแจ้งเตือน ---------- */
function renderNotifications() {
  const items = DATA.notifications || [];
  dom.notifList.replaceChildren(...items.map((text) => el('li', null, text)));
  if (!items.length) dom.notifList.append(el('li', null, 'ยังไม่มีการแจ้งเตือน'));
  dom.bellCount.textContent = String(items.length);
  dom.bellCount.hidden = items.length === 0;
}
function toggleBell() {
  const open = dom.bellDropdown.hidden;
  dom.bellDropdown.hidden = !open;
  dom.bellBtn.setAttribute('aria-expanded', String(open));
  if (open) { dom.bellCount.hidden = true; closeMobileMenu(); }   // เปิดดูแล้วถือว่าอ่านแล้ว
}
function closeBell() {
  dom.bellDropdown.hidden = true;
  dom.bellBtn.setAttribute('aria-expanded', 'false');
}

/* ---------- ค้นหา: กรองการ์ดตามชื่อแบบทันที ---------- */
function openSearch() {
  dom.search.classList.add('is-open');
  dom.searchInput.focus();
}
function closeSearch() {
  dom.search.classList.remove('is-open');
}
function clearSearch() {
  dom.searchInput.value = '';
  applySearch();
}
function applySearch() {
  const q = dom.searchInput.value.trim().toLowerCase();
  dom.browseScreen.querySelectorAll('.card').forEach((card) => {
    card.hidden = q !== '' && !card.dataset.search.includes(q);
  });
  dom.rowsView.querySelectorAll('.row').forEach((row) => {
    row.hidden = !row.querySelector('.card:not([hidden])');
    const track = row.querySelector('.row-track');
    if (q) track.scrollLeft = 0;
    updateArrows(row);
  });
  const view = state.view === 'rows' ? dom.rowsView : dom.gridView;
  dom.noResults.hidden = !q || !!view.querySelector('.card:not([hidden])');
}

/* ---------- สลับมุมมอง แถว / ตาราง ---------- */
function setView(view) {
  state.view = view;
  dom.rowsView.hidden = view !== 'rows';
  dom.gridView.hidden = view !== 'grid';
  dom.viewBtns.forEach((btn) => {
    const active = btn.dataset.view === view;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  applySearch();
  if (view === 'rows') dom.rowsView.querySelectorAll('.row').forEach(updateArrows);
}

/* ---------- การ์ด ---------- */
function createCard(item) {
  const card = el('article', 'card');
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', item.title || '');
  card.dataset.search = String(item.title || '').toLowerCase();

  // รูปเต็มการ์ด
  const media = el('div', 'card-media');
  const firstImage = (item.images || []).find(Boolean);
  if (firstImage) {
    media.append(createImg(firstImage, {
      lazy: true,
      position: item.imagePosition || 'center 25%',
      onFail: (e) => e.target.remove()      // รูปเสีย → เหลือพื้นไล่สีแทน
    }));
  }

  const heart = el('span', 'card-heart', '♥');
  heart.setAttribute('aria-hidden', 'true');

  // ชื่อเรื่องแบบโลโก้ซีรีส์
  const title = el('h3', 'card-title', item.title);
  if (item.titleColor) title.style.color = item.titleColor;

  card.append(media, heart, title);

  if (item.badge) {
    card.classList.add('has-badge');
    card.append(el('span', 'card-badge', item.badge));
  }

  // แถบข้อมูลตอน hover
  const info = el('div', 'card-info');
  const play = el('span', 'card-play', '▶');
  play.setAttribute('aria-hidden', 'true');
  info.append(play, el('span', 'card-match', 'ตรงใจ 100%'));
  if (item.songTitle) info.append(el('span', 'card-song', '♪ ' + item.songTitle));
  card.append(info);

  card.addEventListener('click', () => openModal(item));
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(item); }
  });
  card.addEventListener('mouseenter', () => setHoverOrigin(card));
  return card;
}

// การ์ดชิดขอบซ้ายขยายไปทางขวา / ชิดขอบขวาขยายไปทางซ้าย / ตรงกลางขยายจากกลาง
function setHoverOrigin(card) {
  if (!finePointer.matches) return;
  const container = card.closest('.row-track, .grid-view');
  if (!container) return;
  const c = container.getBoundingClientRect();
  const r = card.getBoundingClientRect();
  let origin = 'center';
  if (r.left - c.left < r.width * 0.5) origin = 'left';
  else if (c.right - r.right < r.width * 0.5) origin = 'right';
  card.style.transformOrigin = origin + ' center';
}

/* ---------- แถวการ์ด ---------- */
function renderRows() {
  dom.rowsView.replaceChildren();
  DATA.categories.forEach((cat, i) => {
    const row = el('section', 'row');
    row.id = 'row-' + i;

    const wrap = el('div', 'row-wrap');
    const track = el('div', 'row-track');
    (cat.items || []).forEach((item) => track.append(createCard(item)));

    const prev = el('button', 'row-arrow prev', '‹');
    const next = el('button', 'row-arrow next', '›');
    prev.type = next.type = 'button';
    prev.setAttribute('aria-label', 'เลื่อนไปทางซ้าย');
    next.setAttribute('aria-label', 'เลื่อนไปทางขวา');
    prev.addEventListener('click', () => scrollRow(track, -1));
    next.addEventListener('click', () => scrollRow(track, 1));
    track.addEventListener('scroll', () => updateArrows(row), { passive: true });

    wrap.append(prev, track, next);
    row.append(el('h2', 'row-title', fillProfile(cat.title)), wrap);
    dom.rowsView.append(row);
  });
  requestAnimationFrame(() => dom.rowsView.querySelectorAll('.row').forEach(updateArrows));
}

// เลื่อนแถวทีละหน้า (เท่ากับจำนวนการ์ดที่เห็นเต็มใบ)
function scrollRow(track, direction) {
  const card = track.querySelector('.card:not([hidden])');
  if (!card) return;
  const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
  const step = card.getBoundingClientRect().width + gap;
  const sidePad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const perPage = Math.max(1, Math.floor((track.clientWidth - sidePad) / step));
  track.scrollBy({ left: direction * perPage * step, behavior: reducedMotion ? 'auto' : 'smooth' });
}

// ซ่อนลูกศรเมื่อเลื่อนสุดทางแล้ว
function updateArrows(row) {
  const track = row.querySelector('.row-track');
  const max = track.scrollWidth - track.clientWidth;
  row.querySelector('.row-arrow.prev').classList.toggle('is-disabled', track.scrollLeft <= 2);
  row.querySelector('.row-arrow.next').classList.toggle('is-disabled', track.scrollLeft >= max - 2);
}

/* ---------- มุมมองแบบตาราง ---------- */
function renderGrid() {
  dom.gridView.replaceChildren();
  DATA.categories.forEach((cat) => {
    (cat.items || []).forEach((item) => dom.gridView.append(createCard(item)));
  });
}

/* =========================================================
   Popup รายละเอียด
   ========================================================= */
function openModal(item) {
  if (dom.modal.classList.contains('is-open')) { switchModalItem(item); return; }
  state.lastFocus = document.activeElement;
  closeBell();
  closeMobileMenu();
  fillModal(item);
  lockScroll();
  dom.modal.hidden = false;
  void dom.modal.offsetWidth;          // บังคับ reflow ให้ transition ทำงาน
  dom.modal.classList.add('is-open');
  dom.modalClose.focus({ preventScroll: true });
  playSong(item);                      // เล่นทันทีเพราะเกิดจากการคลิกของผู้ใช้
}

// เปลี่ยนเนื้อหา popup เป็นการ์ดอื่น (เพลงเดิมจะ fade-out ก่อนเพลงใหม่เริ่ม)
function switchModalItem(item) {
  fillModal(item);
  dom.modal.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  playSong(item);
}

function closeModal() {
  if (!dom.modal.classList.contains('is-open')) return;
  stopSlideshow();
  Player.stop();                       // fade-out แล้วหยุด
  dom.modal.classList.remove('is-open');
  setTimeout(() => {
    if (dom.modal.classList.contains('is-open')) return;
    dom.modal.hidden = true;
    state.modalItem = null;
    updatePlayerUI();
  }, 320);
  unlockScroll();
  if (state.lastFocus && state.lastFocus.focus) state.lastFocus.focus({ preventScroll: true });
}

// ใส่ข้อมูลการ์ดลงใน popup
function fillModal(item) {
  state.modalItem = item;
  renderHero(item);

  dom.modalTitle.textContent = item.title || '';
  dom.modalTitle.style.color = item.titleColor || '';
  dom.modalDate.textContent = item.date || '';
  dom.modalDesc.replaceChildren(...toParagraphs(item.description).map((p) => el('p', null, p)));

  setInfoRow(dom.rowLocation, dom.modalLocation, item.location);
  setInfoRow(dom.rowCast, dom.modalCast, item.cast);
  setInfoRow(dom.rowSong, dom.modalSong, item.songTitle);

  renderSimilar(item);
  dom.modal.scrollTop = 0;
  updatePlayerUI();
}

function setInfoRow(row, valueEl, value) {
  valueEl.textContent = value || '';
  row.hidden = !value;
}

/* ---------- สไลด์โชว์รูปด้านบน popup ---------- */
function renderHero(item) {
  stopSlideshow();
  const images = (item.images || []).filter(Boolean);
  const list = images.length ? images : [''];

  dom.heroSlides.replaceChildren();
  dom.heroDots.replaceChildren();

  list.forEach((src, i) => {
    const slide = el('div', 'hero-slide');
    if (src) {
      // รูปเบลอเป็นพื้นหลัง + รูปจริงเห็นครบทั้งรูป
      const bg = createImg(src, { onFail: (e) => e.target.remove() });
      bg.className = 'hero-bg';
      bg.setAttribute('aria-hidden', 'true');
      const img = createImg(src, {
        alt: `${item.title || ''} รูปที่ ${i + 1}`,
        onFail: (e) => e.target.remove()
      });
      img.className = 'hero-img';
      slide.append(bg, img);
    }
    dom.heroSlides.append(slide);

    if (list.length > 1) {
      const dot = el('button', 'hero-dot');
      dot.type = 'button';
      dot.setAttribute('aria-label', `ดูรูปที่ ${i + 1}`);
      dot.addEventListener('click', () => { showSlide(i); startSlideshow(); });
      dom.heroDots.append(dot);
    }
  });

  state.slideCount = list.length;
  const multi = list.length > 1;
  dom.heroPrev.hidden = !multi;
  dom.heroNext.hidden = !multi;
  dom.heroDots.hidden = !multi;
  showSlide(0);
  startSlideshow();
}

function showSlide(index) {
  const n = state.slideCount || 1;
  state.slideIndex = (index + n) % n;
  Array.from(dom.heroSlides.children).forEach((s, i) => s.classList.toggle('is-active', i === state.slideIndex));
  Array.from(dom.heroDots.children).forEach((d, i) => {
    d.classList.toggle('is-active', i === state.slideIndex);
    d.setAttribute('aria-current', i === state.slideIndex ? 'true' : 'false');
  });
}

// เปลี่ยนรูปทุก 4 วินาที (crossfade ทำใน CSS)
function startSlideshow() {
  stopSlideshow();
  if (state.slideCount > 1) {
    state.slideTimer = setInterval(() => showSlide(state.slideIndex + 1), 4000);
  }
}
function stopSlideshow() {
  clearInterval(state.slideTimer);
  state.slideTimer = null;
}

/* ---------- ความทรงจำที่คล้ายกัน (การ์ดอื่นในหมวดเดียวกัน 3 ใบ) ---------- */
function renderSimilar(item) {
  const cat = categoryOf.get(item);
  const items = cat ? cat.items : [];
  const start = items.indexOf(item);
  const ordered = items.slice(start + 1).concat(items.slice(0, Math.max(0, start)));
  const picks = ordered.filter((it) => it !== item).slice(0, 3);

  dom.similarGrid.replaceChildren();
  dom.similar.hidden = picks.length === 0;

  picks.forEach((other) => {
    const btn = el('button', 'similar-card');
    btn.type = 'button';

    const thumb = el('div', 'similar-thumb');
    const src = (other.images || []).find(Boolean);
    if (src) {
      thumb.append(createImg(src, {
        lazy: true,
        position: other.imagePosition || 'center 25%',
        onFail: (e) => e.target.remove()
      }));
    }
    const thumbTitle = el('span', null, other.title);
    if (other.titleColor) thumbTitle.style.color = other.titleColor;
    thumb.append(thumbTitle);

    const body = el('div', 'similar-body');
    const meta = el('div', 'similar-meta');
    meta.append(el('span', 'match', 'ตรงใจ 100%'), el('span', 'meta-date', other.date || ''));
    body.append(meta, el('p', 'similar-desc', toParagraphs(other.description)[0] || ''));

    btn.append(thumb, body);
    btn.addEventListener('click', () => switchModalItem(other));
    dom.similarGrid.append(btn);
  });
}

/* ---------- ล็อกการเลื่อนหน้าด้านหลัง (รองรับ iPhone) ---------- */
function lockScroll() {
  state.savedScrollY = window.scrollY;
  document.body.style.top = `-${state.savedScrollY}px`;
  document.body.classList.add('scroll-locked');
}
function unlockScroll() {
  document.body.classList.remove('scroll-locked');
  document.body.style.top = '';
  window.scrollTo(0, state.savedScrollY);
}

/* =========================================================
   ผูก event ทั้งหมด
   ========================================================= */
function bindEvents() {
  // หน้าเลือกผู้ชม
  dom.manageBtn.addEventListener('click', openManageDialog);
  dom.manageOk.addEventListener('click', closeManageDialog);
  dom.manageDialog.addEventListener('click', (e) => { if (e.target === dom.manageDialog) closeManageDialog(); });

  // navbar
  dom.navLogo.addEventListener('click', (e) => {
    e.preventDefault();
    dom.navLinks.querySelectorAll('.nav-link').forEach((n, i) => n.classList.toggle('is-active', i === 0));
    scrollToSection('');
  });
  dom.menuToggle.addEventListener('click', (e) => { e.stopPropagation(); toggleMobileMenu(); });
  dom.bellBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleBell(); });
  dom.navProfile.addEventListener('click', () => {
    Player.stop();
    closeBell();
    closeMobileMenu();
    showScreen('profiles');
  });

  // ค้นหา
  dom.searchBtn.addEventListener('mousedown', (e) => e.preventDefault()); // กันช่องค้นหาเสียโฟกัสก่อนคลิก
  dom.searchBtn.addEventListener('click', () => {
    if (!dom.search.classList.contains('is-open')) openSearch();
    else if (!dom.searchInput.value) closeSearch();
    else dom.searchInput.focus();
  });
  dom.searchInput.addEventListener('input', applySearch);
  dom.searchInput.addEventListener('blur', () => { if (!dom.searchInput.value) closeSearch(); });
  dom.searchInput.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); clearSearch(); closeSearch(); dom.searchBtn.focus(); }
    if (e.key === 'Enter') dom.searchInput.blur();   // มือถือ: กด Enter แล้วเก็บคีย์บอร์ด
  });

  // สลับมุมมอง
  dom.viewBtns.forEach((btn) => btn.addEventListener('click', () => setView(btn.dataset.view)));

  // popup
  dom.modalClose.addEventListener('click', closeModal);
  dom.modal.addEventListener('click', (e) => { if (e.target === dom.modal) closeModal(); }); // คลิกนอกกรอบ
  dom.heroPrev.addEventListener('click', () => { showSlide(state.slideIndex - 1); startSlideshow(); });
  dom.heroNext.addEventListener('click', () => { showSlide(state.slideIndex + 1); startSlideshow(); });
  dom.playBtn.addEventListener('click', () => {
    const item = state.modalItem;
    if (!item || !item.song) return;
    if (Player.isPlaying() && Player.isCurrent(item.song)) Player.pause();
    else Player.play(item.song);
  });
  dom.muteBtn.addEventListener('click', () => Player.setMuted(!Player.isMuted()));

  // ปัดรูปใน popup ซ้าย/ขวาบนมือถือ
  let touchX = null;
  const hero = $('hero');
  hero.addEventListener('touchstart', (e) => { touchX = e.touches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (e) => {
    if (touchX === null || state.slideCount < 2) return;
    const dx = e.changedTouches[0].clientX - touchX;
    touchX = null;
    if (Math.abs(dx) > 40) { showSlide(state.slideIndex + (dx < 0 ? 1 : -1)); startSlideshow(); }
  }, { passive: true });

  // คลิกที่อื่นเพื่อปิด dropdown
  document.addEventListener('click', (e) => {
    if (!dom.bellDropdown.hidden && !e.target.closest('.bell-wrap')) closeBell();
    if (dom.navbar.classList.contains('menu-open') && !e.target.closest('#nav-links')) closeMobileMenu();
  });

  // ปุ่ม Esc
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!dom.manageDialog.hidden) closeManageDialog();
    else if (dom.modal.classList.contains('is-open')) closeModal();
    else { closeBell(); closeMobileMenu(); }
  });

  window.addEventListener('scroll', updateNavbarBg, { passive: true });
  window.addEventListener('resize', () => dom.rowsView.querySelectorAll('.row').forEach(updateArrows));

  Player.onChange(updatePlayerUI);
}

/* =========================================================
   เริ่มทำงาน
   ========================================================= */
function init() {
  if (typeof DATA === 'undefined') {
    document.body.textContent = 'โหลด data.js ไม่ได้ ลองเช็กว่าไฟล์อยู่ในโฟลเดอร์เดียวกับ index.html และไม่มีลูกน้ำ/เครื่องหมายคำพูดหายไป';
    return;
  }
  DATA.profiles = DATA.profiles || [];
  DATA.categories = DATA.categories || [];

  document.title = DATA.siteName || 'APINYAFLIX';
  document.querySelectorAll('[data-site-name]').forEach((n) => { n.textContent = DATA.siteName || ''; });
  dom.introLogo.textContent = DATA.siteName || '';
  dom.manageMsg.textContent = DATA.manageProfilesMessage || '';

  DATA.categories.forEach((cat) => (cat.items || []).forEach((item) => categoryOf.set(item, cat)));

  renderProfiles();
  renderNotifications();
  bindEvents();
  updatePlayerUI();
  runIntro();
}

init();
