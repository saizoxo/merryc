import '@fontsource-variable/fraunces';
import '@fontsource-variable/fraunces/wght-italic.css';
import '@fontsource-variable/karla';
import './style.css';
import { gift } from './gift.js';
import { icon } from './icons.js';
import { MusicBox } from './music.js';
import { createWorld } from './world.js';
import { makePostcard } from './postcard.js';
import { swipeDirection } from './swipe.js';
import { createShelf } from './shelf.js';
import { makeFilm } from './film.js';
import songUrl from './assets/two.mp3';

const STORAGE_KEY = 'a-little-christmas:v1';
const WORDS = ['one', 'two', 'three', 'four', 'five', 'six', 'seven'];
const $ = (id) => document.getElementById(id);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function safely(fn) {
  try {
    fn();
  } catch {
    return;
  }
}

const canvas = $('stage');
const body = document.body;
const tag = $('tag');
const tagClose = $('tag-close');
const tagAction = $('tag-action');
const tagActionLabel = $('tag-action-label');
const tagActionIcon = $('tag-action-icon');
const tagKicker = $('tag-kicker');
const tagTitle = $('tag-title');
const tagText = $('tag-text');
const tagMark = $('tag-mark');
const hintEl = $('hint');
const hoverTip = $('hover-tip');
const toastEl = $('toast');
const garlandEl = $('garland');
const letter = $('letter');
const letterPaper = letter.querySelector('.letter__paper');
const readLetterBtn = $('read-letter');
const soundToggle = $('sound-toggle');
const shakeBtn = $('shake');
const postcardBtn = $('postcard');
const postcardLabel = $('postcard-label');
const hideAgainBtn = $('hide-again');
const openShelfBtn = $('open-shelf');
const openFilmBtn = $('open-film');
const musicboxEl = $('musicbox');
const musicboxHint = $('musicbox-hint');
const musicboxStatus = $('musicbox-status');
const musicboxClose = $('musicbox-close');
const musicboxCrank = $('musicbox-crank');
const musicboxCrankArm = $('musicbox-crank-arm');
const drumMinTen = $('drum-min-ten');
const drumMinOne = $('drum-min-one');
const drumSecTen = $('drum-sec-ten');
const drumSecOne = $('drum-sec-one');
const secretCard = $('secret-card');
const secretClose = $('secret-close');
const secretKeep = $('secret-keep');
const secretKicker = $('secret-kicker');
const secretTitle = $('secret-title');
const secretBody = $('secret-body');
const secretSign = $('secret-sign');
const secretPs = $('secret-ps');
const shelfDialog = $('shelf-dialog');
const shelfClose = $('shelf-close');
const shelfCanvas = $('shelf-canvas');
const shelfStatus = $('shelf-status');
const shelfHotbar = $('shelf-hotbar');
const shelfHint = $('shelf-hint');
const shelfPlaceAll = $('shelf-place-all');
const shelfClearBtn = $('shelf-clear');
const shelfSaveBtn = $('shelf-save');
const shelfKickerEl = $('shelf-kicker');
const shelfTitleEl = $('shelf-title');
const filmDialog = $('film');
const filmClose = $('film-close');
const filmKicker = $('film-kicker');
const filmTitle = $('film-title');
const filmLead = $('film-lead');
const filmStatus = $('film-status');
const filmMake = $('film-make');
const filmSongOwn = $('film-song-own');
const filmSongLullaby = $('film-song-lullaby');
const filmSongOwnName = $('film-song-own-name');
const filmSongOwnSub = $('film-song-own-sub');
const filmSongLullabyName = $('film-song-lullaby-name');
const filmSongLullabySub = $('film-song-lullaby-sub');

const items = gift.items;
const itemById = new Map(items.map((item) => [item.id, item]));
const indexById = new Map(items.map((item, i) => [item.id, i]));
const ids = items.map((item) => item.id);
const trinkets = new Map();
const music = new MusicBox();
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

let state = loadState();
let world = null;
let entered = false;
let current = null;
let currentHint = null;
let hangLock = false;
let pendingFinale = false;
let reducedMotion = motionQuery.matches;
let soundOn = false;
let soundPref = true;
let soundBusy = false;
let toastTimer = 0;
let shakeTimer = 0;
let postcardBusy = false;
let postcardTimer = 0;
let hideConfirmTimer = 0;
let song = null;
let songToastAt = 0;
let motionReady = false;
let motionAsked = false;
let lastAcc = null;
let lastMotionAt = 0;
let motionEnergy = 0;
let lastSensorShake = 0;
let boxOpen = false;
let boxBusy = false;
let boxAngle = 0;
let boxLastAngle = 0;
let boxDragging = false;
let boxPointerId = null;
let boxLastTick = 0;
let boxAccum = 0;
let boxAuto = 0;
let boxCompleteSent = false;
let filmMode = 'song';
let filmBusy = false;
let shelf = null;
let shelfMounted = false;

function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { hung: [], boxDone: false, secretSeen: false, shelfPlaced: [] };
    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.hung) ? parsed.hung : [];
    const seen = new Set();
    const hung = [];
    list.forEach((id) => {
      if (ids.includes(id) && !seen.has(id)) {
        seen.add(id);
        hung.push(id);
      }
    });
    const shelfPlaced = Array.isArray(parsed && parsed.shelfPlaced)
      ? parsed.shelfPlaced.filter((id) => typeof id === 'string')
      : [];
    return {
      hung,
      boxDone: Boolean(parsed && parsed.boxDone),
      secretSeen: Boolean(parsed && parsed.secretSeen),
      shelfPlaced,
    };
  } catch (error) {
    return { hung: [], boxDone: false, secretSeen: false, shelfPlaced: [] };
  }
}

function saveState() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
      hung: state.hung,
      boxDone: Boolean(state.boxDone),
      secretSeen: Boolean(state.secretSeen),
      shelfPlaced: Array.isArray(state.shelfPlaced) ? state.shelfPlaced : [],
    }));
  } catch (error) {
    return;
  }
}

function isHung(id) {
  return state.hung.includes(id);
}

function allHung() {
  return ids.every((id) => state.hung.includes(id));
}

function nextUnhung(afterId) {
  const start = ids.indexOf(afterId);
  for (let k = 1; k <= ids.length; k += 1) {
    const id = ids[(start + k) % ids.length];
    if (!isHung(id)) return id;
  }
  return afterId;
}

function buildStatic() {
  document.title = gift.brand;
  $('brand-mark').innerHTML = icon('snowflake');
  $('enter-icon').innerHTML = icon('arrow');
  $('shake-icon').innerHTML = icon('shake');
  tagClose.innerHTML = icon('close');
  $('letter-close').innerHTML = icon('close');
  secretClose.innerHTML = icon('close');
  shelfClose.innerHTML = icon('close');
  filmClose.innerHTML = icon('close');
  tagMark.innerHTML = icon('star');

  const title = $('intro-title');
  const a = document.createElement('span');
  const b = document.createElement('span');
  const c = document.createElement('em');
  a.textContent = gift.headline[0];
  b.textContent = gift.headline[1];
  c.textContent = gift.headlineEm;
  title.replaceChildren(a, b, c);

  $('intro-sub').textContent = gift.intro;
  $('enter-label').textContent = gift.enter;
  $('guide').textContent = gift.guide;
  $('letter-kicker').textContent = gift.letterKicker;

  const letterTitle = $('letter-title');
  const em = document.createElement('em');
  em.textContent = gift.letterTitleEm;
  letterTitle.replaceChildren(document.createTextNode(gift.letterTitleTop), document.createElement('br'), em);

  const letterBody = $('letter-body');
  const paragraphs = gift.letter.map((text) => {
    const p = document.createElement('p');
    p.textContent = text;
    return p;
  });
  letterBody.replaceChildren(...paragraphs);
  $('letter-sign').textContent = gift.promise;
  $('letter-ps').textContent = gift.signoff;
  postcardLabel.textContent = 'Save the postcard';
  $('postcard-icon').innerHTML = icon('save');
}

function buildAmbientSnow() {
  const svg = $('ambient-snow');
  const ns = 'http://www.w3.org/2000/svg';
  const count = window.innerWidth <= 720 ? 18 : 28;
  for (let i = 0; i < count; i += 1) {
    const c = document.createElementNS(ns, 'circle');
    const r = 0.9 + Math.random() * 2.1;
    const dur = 18 + Math.random() * 22;
    c.setAttribute('cx', String(Math.random() * 1440));
    c.setAttribute('cy', String(Math.random() * 900));
    c.setAttribute('r', r.toFixed(2));
    c.style.setProperty('--o', (0.12 + Math.random() * 0.4).toFixed(2));
    c.style.setProperty('--dur', `${dur.toFixed(1)}s`);
    c.style.setProperty('--delay', `${(-Math.random() * dur).toFixed(1)}s`);
    c.style.setProperty('--drift', `${((Math.random() * 2 - 1) * 80).toFixed(0)}px`);
    c.style.setProperty('--fall', `${(980 + Math.random() * 280).toFixed(0)}px`);
    svg.appendChild(c);
  }
}

function buildGarland() {
  items.forEach((item, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'trinket';
    btn.dataset.id = item.id;
    btn.style.setProperty('--trinket', item.color);
    const disc = document.createElement('span');
    disc.className = 'trinket__disc';
    disc.setAttribute('aria-hidden', 'true');
    disc.innerHTML = icon(item.id);
    btn.appendChild(disc);
    btn.addEventListener('click', () => onTrinket(item.id));
    garlandEl.appendChild(btn);
    trinkets.set(item.id, btn);
  });
  updateGarland();
}

function updateGarland(animateId = null) {
  items.forEach((item, i) => {
    const btn = trinkets.get(item.id);
    if (!btn) return;
    const found = isHung(item.id);
    btn.classList.toggle('is-found', found);
    btn.setAttribute(
      'aria-label',
      found
        ? `${item.titleCap}, wish ${i + 1} of seven, on the tree. Open to read it again.`
        : `Wish ${i + 1} of seven, ${item.title}. Not on the tree yet. Show a hint.`
    );
    if (animateId === item.id) {
      btn.classList.remove('is-new');
      void btn.offsetWidth;
      btn.classList.add('is-new');
      window.setTimeout(() => btn.classList.remove('is-new'), 800);
    }
  });
}

function canOpenShelf() {
  return Boolean(state.boxDone && state.secretSeen);
}

function canMakeFilm() {
  return canOpenShelf() && allHung();
}

function updateCompletionUi() {
  const complete = allHung();
  body.classList.toggle('is-complete', complete);
  $('guide').textContent = complete ? 'All seven wishes are on our tree now. Stay as long as you like, gudiya.' : gift.guide;
  hideAgainBtn.hidden = state.hung.length === 0;
  openShelfBtn.hidden = !canOpenShelf();
  openFilmBtn.hidden = !canMakeFilm();
}

function resetHideConfirm() {
  window.clearTimeout(hideConfirmTimer);
  hideConfirmTimer = 0;
  hideAgainBtn.classList.remove('is-confirming');
  hideAgainBtn.textContent = 'Hide again';
}

function hideGiftsAgain() {
  if (hangLock || pendingFinale || letter.open || !state.hung.length) return;
  if (boxOpen || filmBusy) return;
  if (!hideAgainBtn.classList.contains('is-confirming')) {
    hideAgainBtn.classList.add('is-confirming');
    hideAgainBtn.textContent = 'Tap again to hide';
    window.clearTimeout(hideConfirmTimer);
    hideConfirmTimer = window.setTimeout(resetHideConfirm, 2800);
    return;
  }
  resetHideConfirm();
  if (shelfDialog.classList.contains('is-open')) closeShelf();
  if (current) closeTag({ restoreFocus: false });
  state.hung = [];
  state.shelfPlaced = [];
  saveState();
  hideHint();
  world?.setState({ hung: [] });
  updateGarland();
  updateCompletionUi();
  showToast(gift.shelfEmpty, false, 3200);
  window.requestAnimationFrame(() => {
    if (current || letter.open || body.classList.contains('mode-finale')) return;
    (trinkets.get(ids[0]) || readLetterBtn).focus({ preventScroll: true });
  });
}

function showToast(message, isError = false, duration = 2500) {
  window.clearTimeout(toastTimer);
  toastEl.textContent = message;
  toastEl.classList.toggle('is-error', isError);
  toastEl.classList.add('is-visible');
  toastTimer = window.setTimeout(() => {
    toastEl.classList.remove('is-visible');
  }, duration);
}

function hideHint() {
  currentHint = null;
  hintEl.classList.remove('is-visible');
}

function showHint(id) {
  if (hangLock || pendingFinale || current) return;
  if (currentHint === id) {
    hideHint();
    return;
  }
  const item = itemById.get(id);
  if (!item) return;
  currentHint = id;
  const num = indexById.get(id) + 1;
  const label = document.createElement('span');
  label.textContent = `Wish ${num} of 7 · ${item.hint}`;
  const openBtn = document.createElement('button');
  openBtn.type = 'button';
  openBtn.className = 'hint__open';
  openBtn.textContent = 'Open it';
  openBtn.setAttribute('aria-label', `Open wish ${num}: ${item.title}`);
  openBtn.addEventListener('click', () => {
    hideHint();
    openTag(id, 'fresh');
  });
  hintEl.replaceChildren(label, openBtn);
  hintEl.classList.add('is-visible');
}

function onTrinket(id) {
  if (hangLock || pendingFinale || current || letter.open) return;
  if (isHung(id)) {
    hideHint();
    openTag(id, 'read');
    return;
  }
  showHint(id);
}

function hideHover() {
  hoverTip.classList.remove('is-visible');
}

function handleHover(info) {
  if (!info || !entered || current || pendingFinale || hangLock || letter.open) {
    hideHover();
    return;
  }
  const item = itemById.get(info.id);
  if (!item) {
    hideHover();
    return;
  }
  hoverTip.textContent = item.title;
  hoverTip.style.left = `${clamp(info.x, 72, window.innerWidth - 72).toFixed(0)}px`;
  hoverTip.style.top = `${clamp(info.y, 74, window.innerHeight - 24).toFixed(0)}px`;
  hoverTip.classList.add('is-visible');
}

function openTag(id, mode) {
  if (!entered || current || hangLock || pendingFinale || letter.open) return;
  const item = itemById.get(id);
  if (!item) return;
  const readOnly = mode === 'read' || isHung(id);
  hideHint();
  hideHover();
  current = { id, mode: readOnly ? 'read' : 'fresh' };
  safely(() => music.playWish(id));
  const num = indexById.get(id) + 1;
  tagKicker.textContent = readOnly ? `wish ${WORDS[num - 1]} of seven · on our tree` : `wish ${WORDS[num - 1]} of seven`;
  tagTitle.textContent = item.title;
  tagText.textContent = item.wish;
  tagText.scrollTop = 0;
  tagMark.style.setProperty('--mark-color', item.color);
  tagMark.innerHTML = icon(item.id);
  tagAction.hidden = readOnly;
  tagAction.disabled = false;
  tagActionLabel.textContent = 'Hang it on the tree';
  tagActionIcon.innerHTML = icon('arrow');
  tag.classList.add('is-visible');
  tag.setAttribute('aria-hidden', 'false');
  body.classList.add('note-open');
  world?.setNoteOpen(true);
  window.requestAnimationFrame(() => {
    if (!current) return;
    tagText.scrollTop = 0;
    const focusEl = readOnly ? tagClose : tagAction;
    focusEl.focus({ preventScroll: true });
  });
}

function closeTag({ restoreFocus = true } = {}) {
  if (!current) return;
  const closedId = current.id;
  current = null;
  tag.classList.remove('is-visible');
  tag.setAttribute('aria-hidden', 'true');
  body.classList.remove('note-open');
  world?.setNoteOpen(false);
  hideHint();
  if (restoreFocus) {
    const targetEl = trinkets.get(closedId) || readLetterBtn;
    window.requestAnimationFrame(() => {
      if (current || !entered || letter.open || body.classList.contains('mode-finale')) return;
      targetEl.focus({ preventScroll: true });
    });
  }
}

async function hangCurrent() {
  if (!current || current.mode !== 'fresh' || hangLock || pendingFinale) return;
  const { id } = current;
  hangLock = true;
  garlandEl.setAttribute('aria-busy', 'true');
  tagAction.disabled = true;
  tagActionLabel.textContent = 'Hanging it on the tree';
  closeTag({ restoreFocus: false });

  let ok = true;
  if (world) {
    try {
      ok = await world.hangItem(id);
    } catch (error) {
      ok = false;
    }
  }

  if (!ok) {
    hangLock = false;
    garlandEl.removeAttribute('aria-busy');
    updateGarland();
    showToast('couldn’t reach the tree. try once more.', true);
    window.requestAnimationFrame(() => {
      trinkets.get(id)?.focus({ preventScroll: true });
    });
    return;
  }

  if (!state.hung.includes(id)) state.hung.push(id);
  saveState();
  const count = state.hung.length;
  const finished = count === ids.length;
  if (finished) pendingFinale = true;
  safely(() => music.chime(count - 1));
  updateGarland(id);
  updateCompletionUi();
  showToast(`wish ${WORDS[count - 1]} is on the tree.`, false, finished ? 1600 : 2300);

  if (finished) {
    window.setTimeout(() => {
      if (!pendingFinale || letter.open) return;
      pendingFinale = false;
      hangLock = false;
      garlandEl.removeAttribute('aria-busy');
      openFinale(true);
    }, 1000);
    return;
  }

  hangLock = false;
  garlandEl.removeAttribute('aria-busy');
  const nextId = nextUnhung(id);
  window.requestAnimationFrame(() => {
    if (current || letter.open || body.classList.contains('mode-finale')) return;
    (trinkets.get(nextId) || trinkets.get(id))?.focus({ preventScroll: true });
  });
}

function showLetterDialog() {
  if (letterPaper) letterPaper.scrollTop = 0;
  if (typeof letter.showModal === 'function') {
    try {
      if (!letter.open) letter.showModal();
    } catch (error) {
      letter.setAttribute('open', '');
    }
  } else {
    letter.setAttribute('open', '');
  }
}

function closeLetter() {
  if (typeof letter.close === 'function') {
    try {
      letter.close();
      return;
    } catch (error) {
      letter.removeAttribute('open');
    }
  } else {
    letter.removeAttribute('open');
  }
  onLetterClosed();
}

function openFinale(firstTime) {
  hideHint();
  hideHover();
  if (current) closeTag({ restoreFocus: false });
  body.classList.remove('mode-landing', 'mode-explore', 'note-open');
  body.classList.add('mode-finale');
  world?.setNoteOpen(false);
  world?.setMode('finale');
  if (firstTime) {
    world?.celebrate();
    safely(() => music.fanfare());
  } else {
    safely(() => music.chime(6));
  }
  showLetterDialog();
}

function onLetterClosed() {
  if (!body.classList.contains('mode-finale')) return;
  body.classList.remove('mode-finale');
  body.classList.add('mode-explore');
  world?.setMode('explore');
  updateCompletionUi();
  updateGarland();
  window.requestAnimationFrame(() => {
    if (body.classList.contains('is-complete') && !current && !letter.open) {
      readLetterBtn.focus({ preventScroll: true });
    }
  });
}

function updateSoundUi() {
  soundToggle.innerHTML = icon(soundOn ? 'soundOn' : 'soundOff');
  soundToggle.classList.toggle('is-on', soundOn);
  soundToggle.setAttribute('aria-pressed', soundOn ? 'true' : 'false');
  soundToggle.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
}

async function enableAudio() {
  if (soundBusy) return soundOn;
  soundBusy = true;
  try {
    await music.start();
    if (soundPref && music.started) {
      music.setMuted(false);
      soundOn = true;
      if (song && !song.paused) safely(() => music.setHoldDuck(true, 0.2));
    } else {
      music.setMuted(true);
      soundOn = false;
    }
  } catch (error) {
    soundOn = false;
  }
  soundBusy = false;
  updateSoundUi();
  return soundOn;
}

async function toggleSound() {
  if (soundOn) {
    soundPref = false;
    soundOn = false;
    music.setMuted(true);
    if (song && !song.paused) {
      song.pause();
      safely(() => music.setHoldDuck(false, 0.8));
    }
    updateSoundUi();
    return;
  }
  soundPref = true;
  await enableAudio();
}

function notifySong(message, isError = false) {
  const now = performance.now();
  if (now - songToastAt < 400) return;
  songToastAt = now;
  showToast(message, isError, 3000);
}

function toggleSong() {
  if (!soundPref) {
    notifySong('sound is off. turn it on to hear our song.');
    return;
  }
  if (!song) {
    song = new Audio(songUrl);
    song.preload = 'auto';
    song.addEventListener('ended', () => {
      safely(() => music.setHoldDuck(false, 1.2));
      notifySong('our song finished. the swipes bring it back whenever you like.');
    });
  }
  if (song.paused) {
    if (song.ended) song.currentTime = 0;
    let started;
    try {
      started = song.play();
    } catch (error) {
      notifySong('couldn’t play our song here.', true);
      return;
    }
    if (started && typeof started.then === 'function') {
      started.then(() => {
        safely(() => music.setHoldDuck(true, 0.3));
        notifySong('our song. repeat the swipes to pause it.');
      }).catch(() => {
        notifySong('couldn’t play our song here.', true);
      });
    }
  } else {
    song.pause();
    safely(() => music.setHoldDuck(false, 1));
    notifySong('our song paused.');
  }
}

const SONG_SWIPES = ['left', 'left', 'down', 'down', 'down', 'left', 'left', 'up', 'right', 'right', 'up', 'up'];
const swipe = { id: null, pts: [], lastX: 0, lastY: 0, step: 0, lastAt: 0 };

function detachSwipe() {
  window.removeEventListener('pointermove', onSwipeMove);
  window.removeEventListener('pointerup', onSwipeUp);
  window.removeEventListener('pointercancel', onSwipeCancel);
  swipe.id = null;
  swipe.pts = [];
}

function onSwipeDown(e) {
  if (!e.isPrimary || swipe.id !== null) return;
  if (e.pointerType === 'mouse' && e.button !== 0) return;
  if (current || letter.open || hangLock || pendingFinale) return;
  if (!body.classList.contains('mode-landing') && !body.classList.contains('mode-explore')) return;
  swipe.id = e.pointerId;
  swipe.pts = [[e.clientX, e.clientY]];
  swipe.lastX = e.clientX;
  swipe.lastY = e.clientY;
  window.addEventListener('pointermove', onSwipeMove, { passive: true });
  window.addEventListener('pointerup', onSwipeUp);
  window.addEventListener('pointercancel', onSwipeCancel);
}

function onSwipeMove(e) {
  if (e.pointerId !== swipe.id) return;
  const gap = Math.hypot(e.clientX - swipe.lastX, e.clientY - swipe.lastY);
  if (gap < 6) return;
  if (swipe.pts.length >= 64) {
    swipe.lastX = e.clientX;
    swipe.lastY = e.clientY;
    return;
  }
  swipe.lastX = e.clientX;
  swipe.lastY = e.clientY;
  swipe.pts.push([e.clientX, e.clientY]);
}

function onSwipeUp(e) {
  if (e.pointerId !== swipe.id) return;
  const pts = swipe.pts.slice();
  const last = pts[pts.length - 1];
  if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) > 0.5) pts.push([e.clientX, e.clientY]);
  detachSwipe();
  const dir = swipeDirection(pts);
  if (!dir) return;
  const now = performance.now();
  if (now - swipe.lastAt > 4000) swipe.step = 0;
  swipe.lastAt = now;
  if (dir === SONG_SWIPES[swipe.step]) {
    swipe.step += 1;
    if (swipe.step >= SONG_SWIPES.length) {
      swipe.step = 0;
      swipe.lastAt = 0;
      toggleMusicBox();
    }
  } else {
    swipe.step = dir === SONG_SWIPES[0] ? 1 : 0;
  }
}

function onSwipeCancel(e) {
  if (e.pointerId === swipe.id) detachSwipe();
}

async function enableMotionShake() {
  if (motionReady || motionAsked) return;
  if (typeof window.DeviceMotionEvent === 'undefined') return;
  motionAsked = true;
  try {
    const Ctor = window.DeviceMotionEvent;
    if (typeof Ctor.requestPermission === 'function') {
      const answer = await Ctor.requestPermission();
      if (answer !== 'granted') return;
    }
    window.addEventListener('devicemotion', onDeviceMotion, { passive: true });
    motionReady = true;
  } catch (error) {
    motionAsked = false;
  }
}

function onDeviceMotion(event) {
  if (!entered || current || letter.open || hangLock || pendingFinale || document.hidden || !body.classList.contains('mode-explore')) {
    lastAcc = null;
    motionEnergy = 0;
    return;
  }
  const now = performance.now();
  const gap = lastMotionAt ? Math.min(60, Math.max(8, now - lastMotionAt)) : 16;
  lastMotionAt = now;
  const acc = event.accelerationIncludingGravity || event.acceleration;
  let punch = 0;
  if (acc && Number.isFinite(acc.x) && Number.isFinite(acc.y) && Number.isFinite(acc.z)) {
    if (lastAcc) {
      punch += Math.hypot(acc.x - lastAcc.x, acc.y - lastAcc.y, acc.z - lastAcc.z) / 14;
    }
    lastAcc = { x: acc.x, y: acc.y, z: acc.z };
  } else {
    lastAcc = null;
  }
  const rr = event.rotationRate;
  if (rr) {
    const a = Number.isFinite(rr.alpha) ? rr.alpha : 0;
    const b = Number.isFinite(rr.beta) ? rr.beta : 0;
    const g = Number.isFinite(rr.gamma) ? rr.gamma : 0;
    punch += Math.hypot(a, b, g) / 520;
  }
  motionEnergy = motionEnergy * Math.exp(-gap / 320) + Math.max(0, punch - 0.34) * (gap / 16);
  if (motionEnergy >= 7.5 && now - lastSensorShake > 1500) {
    motionEnergy = 0;
    lastSensorShake = now;
    shakeWorld();
  }
}

function enterWorld() {
  if (entered) return;
  entered = true;
  enableMotionShake();
  body.classList.remove('mode-landing');
  body.classList.add('mode-explore');
  world?.setMode('explore');
  if (soundPref && !soundOn) enableAudio();
  window.requestAnimationFrame(() => {
    const first = trinkets.get(ids[0]);
    if (first && !current && !letter.open) first.focus({ preventScroll: true });
  });
}

function shakeWorld() {
  if (!entered || current || letter.open || hangLock || pendingFinale) return;
  world?.triggerShake();
  safely(() => music.shake());
  shakeBtn.classList.remove('is-shaking');
  void shakeBtn.offsetWidth;
  shakeBtn.classList.add('is-shaking');
  window.clearTimeout(shakeTimer);
  shakeTimer = window.setTimeout(() => shakeBtn.classList.remove('is-shaking'), 800);
}

function setPostcardLabel(text) {
  window.clearTimeout(postcardTimer);
  postcardLabel.textContent = text;
}

async function savePostcard() {
  if (postcardBusy) return;
  postcardBusy = true;
  postcardBtn.disabled = true;
  setPostcardLabel('Making your postcard');
  await new Promise((resolve) => window.requestAnimationFrame(() => window.requestAnimationFrame(resolve)));
  try {
    let snap = null;
    if (world) {
      try {
        snap = world.snapshot(760, 1000);
      } catch (error) {
        snap = null;
      }
    }
    const canvasPostcard = await makePostcard(snap);
    const blob = await new Promise((resolve) => canvasPostcard.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('empty postcard');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'a-little-christmas-postcard.png';
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 12000);
    setPostcardLabel('Postcard saved');
  } catch (error) {
    setPostcardLabel('Couldn’t save it here. Try a new tab.');
  } finally {
    postcardBusy = false;
    postcardBtn.disabled = false;
    window.clearTimeout(postcardTimer);
    postcardTimer = window.setTimeout(() => {
      if (!postcardBusy) postcardLabel.textContent = 'Save the postcard';
    }, 4200);
  }
}

function onMotionChange(event) {
  reducedMotion = event.matches;
  world?.setReducedMotion(reducedMotion);
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
}

function setDrum(el, value) {
  const v = String(value);
  const span = el.querySelector('span');
  if (span.textContent !== v) span.textContent = v;
}

function updateCounter(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  setDrum(drumMinTen, Math.floor(m / 10) % 10);
  setDrum(drumMinOne, m % 10);
  setDrum(drumSecTen, Math.floor(r / 10));
  setDrum(drumSecOne, r % 10);
}

function setBoxStatus(text) {
  musicboxStatus.textContent = text || '';
}

function angleFromEvent(event) {
  const rect = musicboxCrank.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  return Math.atan2(event.clientY - cy, event.clientX - cx);
}

function openSecretCard() {
  secretKicker.textContent = gift.secretKicker;
  secretTitle.replaceChildren(document.createTextNode(gift.secretTitleTop + ' '), Object.assign(document.createElement('em'), { textContent: gift.secretTitleEm }));
  secretBody.replaceChildren(...gift.secretPostcard.map((text) => {
    const p = document.createElement('p');
    p.textContent = text;
    return p;
  }));
  secretSign.textContent = gift.secretPromise;
  secretPs.textContent = gift.secretSignoff;
  if (typeof secretCard.showModal === 'function') {
    if (!secretCard.open) secretCard.showModal();
  } else {
    secretCard.setAttribute('open', '');
  }
}

function closeSecretCard() {
  if (secretCard.open) secretCard.close();
}

function onSecretClosed() {
  state.boxDone = true;
  state.secretSeen = true;
  saveState();
  updateCompletionUi();
  if (boxOpen) exitMusicBox(true);
  showToast(gift.boxComplete, false, 2800);
}

function syncBoxUi(pos) {
  musicboxCrankArm.style.transform = `rotate(${boxAngle}rad)`;
  world?.setCrank?.(boxAngle);
  updateCounter(pos || 0);
}

function updateShowcase(speed, dir) {
  if (!world || !world.setShowcase) return;
  const order = state.hung.slice();
  world.setShowcase(order, boxOpen && order.length > 0, speed, dir);
}

async function enterMusicBox() {
  if (boxBusy || boxOpen) return;
  boxBusy = true;
  try {
    if (!soundOn) {
      await toggleSound();
    }
    if (!soundOn || !music.ctx) {
      showToast(gift.boxNeedSound, true, 2600);
      return;
    }
    const info = await music.enterMusicBox(songUrl);
    if (!info) {
      showToast(gift.boxError, true, 2600);
      return;
    }
    safely(() => {
      if (music.mb) music.mbStartSource(0, false, 1);
    });
    if (song) {
      try { song.pause(); } catch {}
    }
    safely(() => music.setHoldDuck(true));
    boxOpen = true;
    boxAngle = 0;
    boxLastAngle = 0;
    boxAccum = 0;
    boxAuto = 0;
    boxCompleteSent = false;
    boxLastTick = performance.now();
    body.classList.add('mode-musicbox');
    musicboxEl.classList.add('is-open');
    musicboxEl.setAttribute('aria-hidden', 'false');
    musicboxHint.textContent = gift.boxHint + ' ' + gift.boxTurnHint;
    setBoxStatus('');
    syncBoxUi(0);
    world?.setMode('musicbox');
    updateShowcase(0, 1);
    showToast(gift.boxOpened, false, 2200);
  } catch (error) {
    showToast(gift.boxError, true, 2600);
  } finally {
    boxBusy = false;
  }
}

function exitMusicBox(silent) {
  if (!boxOpen) return;
  boxOpen = false;
  boxDragging = false;
  boxPointerId = null;
  boxAuto = 0;
  musicboxEl.classList.remove('is-open');
  musicboxEl.setAttribute('aria-hidden', 'true');
  body.classList.remove('mode-musicbox');
  safely(() => music.exitMusicBox());
  safely(() => music.setHoldDuck(false));
  updateShowcase(0, 1);
  world?.setMode(entered ? 'explore' : 'landing');
  if (!silent) showToast(gift.boxClosed, false, 2000);
}

function completeMusicBox() {
  setBoxStatus(gift.boxComplete);
  window.setTimeout(() => {
    if (!boxOpen || !boxCompleteSent) return;
    openSecretCard();
  }, 450);
}

function handleMusicBoxDelta(deltaRevs, dt, quiet) {
  if (!boxOpen || !music.mb) return;
  if (deltaRevs === 0) return;
  boxAngle += deltaRevs * Math.PI * 2;
  const result = music.musicBoxTick(deltaRevs, dt);
  if (result && !result.complete) boxCompleteSent = false;
  if (result && Math.abs(deltaRevs) > 0.0005 && !quiet) {
    boxAccum += Math.abs(deltaRevs);
    const step = 0.08;
    while (boxAccum >= step) {
      boxAccum -= step;
      safely(() => music.ratchet(Math.abs(deltaRevs) / Math.max(dt, 0.016), Math.sign(deltaRevs) || 1));
      if (navigator.vibrate) {
        try { navigator.vibrate(4); } catch {}
      }
    }
  }
  syncBoxUi(result ? result.pos : music.mb.pos);
  const speed = result ? result.speed : 0;
  const dir = result && result.dir ? result.dir : (deltaRevs < 0 ? -1 : 1);
  updateShowcase(speed, dir);
  if (result && result.complete && !boxCompleteSent) {
    boxCompleteSent = true;
    completeMusicBox();
  }
}

function tickMusicBox(now) {
  if (boxOpen) {
    const dt = Math.min(0.05, Math.max(0.001, (now - boxLastTick) / 1000));
    boxLastTick = now;
    const mb = music.mb;
    if (!boxDragging && boxAuto !== 0) {
      handleMusicBoxDelta(boxAuto * dt, dt, false);
    } else if (!boxDragging && mb && !mb.complete) {
      handleMusicBoxDelta(dt, dt, true);
    } else if (!boxDragging) {
      updateShowcase(0, 1);
    }
  } else {
    boxLastTick = now;
  }
  window.requestAnimationFrame(tickMusicBox);
}

function onCrankPointerDown(event) {
  if (!boxOpen) return;
  boxDragging = true;
  boxPointerId = event.pointerId;
  boxLastAngle = angleFromEvent(event);
  musicboxCrank.setPointerCapture(event.pointerId);
  event.preventDefault();
}

function onCrankPointerMove(event) {
  if (!boxOpen || !boxDragging || event.pointerId !== boxPointerId) return;
  const a = angleFromEvent(event);
  let diff = a - boxLastAngle;
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  boxLastAngle = a;
  const deltaRevs = diff / (Math.PI * 2);
  handleMusicBoxDelta(deltaRevs, Math.max(0.016, (performance.now() - boxLastTick) / 1000));
  boxLastTick = performance.now();
  event.preventDefault();
}

function onCrankPointerUp(event) {
  if (event.pointerId !== boxPointerId) return;
  boxDragging = false;
  boxPointerId = null;
}

function toggleMusicBox() {
  if (boxOpen) {
    exitMusicBox(false);
    return;
  }
  enterMusicBox();
}


function shelfItems() {
  const base = ids.map((id) => {
    const it = itemById.get(id);
    return { id, name: it ? it.title : id, icon: id, available: isHung(id) };
  });
  base.push({ id: 'snowglobe', name: gift.bonusNotes.snowglobe.title, icon: 'snowflake', available: allHung() });
  base.push({ id: 'musicbox', name: gift.bonusNotes.musicbox.title, icon: 'gift', available: Boolean(state.boxDone) });
  return base;
}

function shelfPlaced() {
  const available = new Set(shelfItems().filter((x) => x.available).map((x) => x.id));
  const placed = Array.isArray(state.shelfPlaced) ? state.shelfPlaced.filter((id) => available.has(id)) : [];
  return Array.from(new Set(placed));
}

function setShelfPlaced(next) {
  state.shelfPlaced = Array.from(new Set(next));
  saveState();
  if (shelf) shelf.setPlaced(shelfPlaced(), true);
  renderShelfHotbar();
  renderShelfStatus();
}

function renderShelfStatus() {
  const itemsAll = shelfItems();
  const placed = shelfPlaced();
  const availableCount = itemsAll.filter((x) => x.available).length;
  shelfKickerEl.textContent = gift.shelfKicker;
  shelfTitleEl.textContent = gift.shelfTitle;
  shelfStatus.textContent = gift.shelfStatus(placed.length, availableCount);
  if (availableCount === 0 || (placed.length === 0 && availableCount < 9)) {
    shelfHint.textContent = gift.shelfEmpty;
  } else if (placed.length === 0) {
    shelfHint.textContent = gift.shelfHint;
  } else if (placed.length === availableCount) {
    shelfHint.textContent = gift.shelfAllPlaced;
  } else {
    shelfHint.textContent = gift.shelfHintPlaced;
  }
}

function renderShelfHotbar() {
  const placed = new Set(shelfPlaced());
  const nodes = shelfItems().map((item) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shelf__item' + (placed.has(item.id) ? ' is-placed' : '');
    btn.disabled = !item.available;
    btn.dataset.id = item.id;
    const iconEl = document.createElement('span');
    iconEl.className = 'shelf__item-icon';
    iconEl.innerHTML = icon(item.icon) || icon('star');
    const name = document.createElement('span');
    name.className = 'shelf__item-name';
    name.textContent = item.name;
    btn.append(iconEl, name);
    btn.addEventListener('click', () => {
      if (!item.available) {
        showToast(gift.shelfMissing, true, 2200);
        return;
      }
      const next = new Set(shelfPlaced());
      if (next.has(item.id)) next.delete(item.id);
      else next.add(item.id);
      setShelfPlaced(Array.from(next));
    });
    return btn;
  });
  shelfHotbar.replaceChildren(...nodes);
}

function ensureShelf() {
  if (shelf) return shelf;
  shelf = createShelf(shelfCanvas, {
    onPick: (id) => {
      if (!id) return;
      if (id === 'snowglobe' || id === 'musicbox') {
        const note = gift.bonusNotes[id];
        if (!note) return;
        current = { id, mode: 'shelf' };
        tagKicker.textContent = note.kicker;
        tagTitle.textContent = note.title;
        tagText.textContent = note.text;
        tagText.scrollTop = 0;
        tagMark.style.setProperty('--mark-color', '#d8b06a');
        tagMark.innerHTML = icon(id === 'snowglobe' ? 'snowflake' : 'gift');
        tagAction.hidden = true;
        tag.classList.add('is-visible');
        tag.setAttribute('aria-hidden', 'false');
        return;
      }
      const item = itemById.get(id);
      if (!item) return;
      current = { id, mode: 'shelf' };
      tagKicker.textContent = `wish ${WORDS[indexById.get(id)]} of seven`;
      tagTitle.textContent = item.title;
      tagText.textContent = item.wish;
      tagText.scrollTop = 0;
      tagMark.style.setProperty('--mark-color', item.color);
      tagMark.innerHTML = icon(item.id);
      tagAction.hidden = true;
      tag.classList.add('is-visible');
      tag.setAttribute('aria-hidden', 'false');
    },
  });
  shelf.setOrder(ids.concat(['snowglobe', 'musicbox']));
  return shelf;
}

function openShelf() {
  if (!canOpenShelf()) {
    showToast(gift.boxHint, true, 2200);
    return;
  }
  ensureShelf();
  renderShelfHotbar();
  renderShelfStatus();
  shelf.setPlaced(shelfPlaced(), false);
  shelfDialog.classList.add('is-open');
  shelfDialog.setAttribute('aria-hidden', 'false');
  shelf.start();
  shelf.refresh();
}

function closeShelf() {
  if (current && (!current.mode || current.mode === 'shelf')) closeTag({ restoreFocus: false });
  shelfDialog.classList.remove('is-open');
  shelfDialog.setAttribute('aria-hidden', 'true');
  if (shelf) shelf.stop();
}

async function saveShelfImage() {
  if (!shelf) return;
  try {
    const blob = await shelf.capture();
    if (!blob) throw new Error('no blob');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'our-little-shelf.png';
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast(gift.shelfSaved, false, 2200);
  } catch (error) {
    showToast(gift.shelfSaveFailed, true, 2600);
  }
}

function setFilmMode(mode) {
  filmMode = mode;
  filmSongOwn.classList.toggle('is-selected', mode === 'song');
  filmSongLullaby.classList.toggle('is-selected', mode === 'lullaby');
}

function setFilmStatus(text) {
  filmStatus.textContent = text;
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function startFilmExport() {
  if (filmBusy) return;
  if (!canMakeFilm()) {
    setFilmStatus(gift.film.missing);
    return;
  }
  filmBusy = true;
  filmMake.disabled = true;
  filmClose.disabled = true;
  setFilmMode(filmMode);
  setFilmStatus(gift.film.recording);
  world?.setPaused?.(true);
  try {
    if (!music.ctx) {
      try { await music.start(); } catch {}
    }
    if (music.ctx && music.ctx.state === 'suspended') {
      try { await music.ctx.resume(); } catch {}
    }
    const result = await makeFilm({
      order: state.hung.slice(),
      mode: filmMode,
      songUrl: songUrl,
      music,
    });
    const ext = result.mimeType.includes('mp4') ? 'mp4' : 'webm';
    downloadBlob(result.blob, `${gift.film.filmName}.${ext}`);
    setFilmStatus(gift.film.done);
  } catch (error) {
    setFilmStatus(gift.film.failed);
  } finally {
    world?.setPaused?.(false);
    filmBusy = false;
    filmMake.disabled = false;
    filmClose.disabled = false;
  }
}

function openFilm(autoStart = true) {
  if (filmBusy) return;
  filmKicker.textContent = gift.film.kicker;
  filmTitle.textContent = gift.film.title;
  filmLead.textContent = gift.film.lead;
  filmSongOwnName.textContent = gift.film.songOwn;
  filmSongOwnSub.textContent = gift.film.songOwnSub;
  filmSongLullabyName.textContent = gift.film.songLullaby;
  filmSongLullabySub.textContent = gift.film.songLullabySub;
  filmMake.textContent = gift.film.start;
  setFilmMode(filmMode || 'song');
  setFilmStatus(canMakeFilm() ? gift.film.ready : gift.film.missing);
  if (typeof filmDialog.showModal === 'function') {
    if (!filmDialog.open) filmDialog.showModal();
  } else {
    filmDialog.setAttribute('open', '');
  }
  if (autoStart && canMakeFilm()) {
    startFilmExport();
  }
}

function closeFilm() {
  if (filmBusy) return;
  if (filmDialog.open) filmDialog.close();
}

buildStatic();
buildAmbientSnow();
buildGarland();
updateCompletionUi();
updateSoundUi();

$('enter').addEventListener('click', enterWorld);
tagClose.addEventListener('click', () => closeTag());
tagAction.addEventListener('click', hangCurrent);
soundToggle.addEventListener('click', toggleSound);
shakeBtn.addEventListener('click', shakeWorld);
hideAgainBtn.addEventListener('click', hideGiftsAgain);
openShelfBtn.addEventListener('click', openShelf);
openFilmBtn.addEventListener('click', () => openFilm(true));
musicboxClose.addEventListener('click', () => exitMusicBox(false));
musicboxCrank.addEventListener('pointerdown', onCrankPointerDown);
musicboxCrank.addEventListener('pointermove', onCrankPointerMove);
musicboxCrank.addEventListener('pointerup', onCrankPointerUp);
musicboxCrank.addEventListener('pointercancel', onCrankPointerUp);
secretClose.addEventListener('click', closeSecretCard);
secretKeep.addEventListener('click', closeSecretCard);
secretCard.addEventListener('close', onSecretClosed);
shelfClose.addEventListener('click', closeShelf);
shelfPlaceAll.addEventListener('click', () => setShelfPlaced(shelfItems().filter((x) => x.available).map((x) => x.id)));
shelfClearBtn.addEventListener('click', () => setShelfPlaced([]));
shelfSaveBtn.addEventListener('click', saveShelfImage);
filmClose.addEventListener('click', closeFilm);
filmMake.addEventListener('click', startFilmExport);
filmSongOwn.addEventListener('click', () => { if (!filmBusy) setFilmMode('song'); });
filmSongLullaby.addEventListener('click', () => { if (!filmBusy) setFilmMode('lullaby'); });
filmDialog.addEventListener('cancel', (e) => { if (filmBusy) e.preventDefault(); });
filmDialog.addEventListener('click', (e) => { if (e.target === filmDialog && !filmBusy) closeFilm(); });
canvas.addEventListener('pointerdown', onSwipeDown);
readLetterBtn.addEventListener('click', () => {
  if (!allHung() || pendingFinale || hangLock || letter.open) return;
  openFinale(false);
});
$('letter-close').addEventListener('click', closeLetter);
$('wander').addEventListener('click', closeLetter);
postcardBtn.addEventListener('click', savePostcard);
letter.addEventListener('close', onLetterClosed);
letter.addEventListener('click', (event) => {
  if (event.target === letter) closeLetter();
});
canvas.addEventListener('pointerdown', hideHint);

window.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight' && boxOpen) {
    boxAuto = 1.1;
    event.preventDefault();
    return;
  }
  if (event.key === 'ArrowLeft' && boxOpen) {
    boxAuto = -1.1;
    event.preventDefault();
    return;
  }
  if (event.key !== 'Escape') return;
  if (filmDialog.open) {
    if (!filmBusy) closeFilm();
    return;
  }
  if (shelfDialog.classList.contains('is-open')) {
    if (current) closeTag();
    else closeShelf();
    return;
  }
  if (secretCard.open) {
    closeSecretCard();
    return;
  }
  if (boxOpen) {
    exitMusicBox(false);
    return;
  }
  if (letter.open) {
    if (typeof letter.showModal !== 'function') {
      event.preventDefault();
      closeLetter();
    }
    return;
  }
  if (current) {
    event.preventDefault();
    closeTag();
  } else if (currentHint) {
    hideHint();
  }
});

window.addEventListener('keyup', (event) => {
  if ((event.key === 'ArrowRight' && boxAuto > 0) || (event.key === 'ArrowLeft' && boxAuto < 0)) {
    boxAuto = 0;
  }
});

if (typeof motionQuery.addEventListener === 'function') {
  motionQuery.addEventListener('change', onMotionChange);
} else if (typeof motionQuery.addListener === 'function') {
  motionQuery.addListener(onMotionChange);
}

requestAnimationFrame(tickMusicBox);

try {
  world = createWorld(canvas, {
    onPick: (id) => {
      if (!hangLock && !pendingFinale) openTag(id, 'fresh');
    },
    onHover: handleHover,
    onWind: (level, dir) => safely(() => music.setWind(level, dir)),
    onWhoosh: (power) => safely(() => music.whoosh(power)),
  });
  world.setReducedMotion(reducedMotion);
  world.setState({ hung: state.hung });
  window.requestAnimationFrame(() => {
    body.classList.remove('is-loading');
    body.classList.add('is-ready');
  });
} catch (error) {
  world = null;
  body.classList.remove('is-loading');
  body.classList.add('no-webgl');
}
