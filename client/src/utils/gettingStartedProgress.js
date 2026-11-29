const memorySeen = new Set();
const memoryAttempts = new Set();
const memoryPages = new Map();

function scopedKey(userId, name) {
  return `the-system:getting-started:${encodeURIComponent(String(userId || 'unknown'))}:${name}:v1`;
}

function read(storage, key) {
  try { return storage?.getItem(key) || null; } catch { return null; }
}

function getStorage(name) {
  try { return window[name]; } catch { return null; }
}

function write(storage, key, value) {
  try { storage?.setItem(key, value); return true; } catch { return false; }
}

export function hasSeenGettingStarted(userId) {
  if (!userId) return false;
  if (memorySeen.has(String(userId))) return true;
  const key = scopedKey(userId, 'seen');
  const seen = read(getStorage('localStorage'), key) === 'true' || read(getStorage('sessionStorage'), key) === 'true';
  if (seen) memorySeen.add(String(userId));
  return seen;
}

export function markGettingStartedSeen(userId) {
  if (!userId) return;
  const scope = String(userId);
  memorySeen.add(scope);
  const key = scopedKey(userId, 'seen');
  write(getStorage('localStorage'), key, 'true');
  write(getStorage('sessionStorage'), key, 'true');
}

export function hasAttemptedGettingStartedThisSession(userId) {
  if (!userId) return false;
  const scope = String(userId);
  return memoryAttempts.has(scope) || read(getStorage('sessionStorage'), scopedKey(userId, 'auto-attempted')) === 'true';
}

export function markGettingStartedAttempted(userId) {
  if (!userId) return;
  const scope = String(userId);
  memoryAttempts.add(scope);
  write(getStorage('sessionStorage'), scopedKey(userId, 'auto-attempted'), 'true');
}

export function getGettingStartedPage(userId) {
  if (!userId) return 1;
  const scope = String(userId);
  const value = read(getStorage('sessionStorage'), scopedKey(userId, 'page'));
  const page = Number(value || memoryPages.get(scope) || 1);
  return Number.isInteger(page) && page >= 1 && page <= 10 ? page : 1;
}

export function saveGettingStartedPage(userId, page) {
  if (!userId || !Number.isInteger(page) || page < 1 || page > 10) return;
  memoryPages.set(String(userId), page);
  write(getStorage('sessionStorage'), scopedKey(userId, 'page'), String(page));
}
