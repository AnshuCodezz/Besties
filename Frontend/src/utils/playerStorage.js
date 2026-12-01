const PLAYER_STORAGE_KEY = 'besties_current_player_v1';
const JOINED_CODE_STORAGE_KEY = 'besties_joined_quiz_code_v1';

export function getStoredPlayer() {
  try {
    const raw = window.localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.id && parsed.name && parsed.tag) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveStoredPlayer(player) {
  try {
    window.localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
  } catch {
    // Ignore storage quota issues for session state
  }
}

export function clearStoredPlayer() {
  try {
    window.localStorage.removeItem(PLAYER_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getStoredJoinedCode() {
  try {
    return window.localStorage.getItem(JOINED_CODE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function saveStoredJoinedCode(code) {
  try {
    if (!code) {
      window.localStorage.removeItem(JOINED_CODE_STORAGE_KEY);
    } else {
      window.localStorage.setItem(JOINED_CODE_STORAGE_KEY, code);
    }
  } catch {
    // Ignore
  }
}
