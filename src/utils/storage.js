// jednoduchy wrapper okolo localStorage, aby sa to nemuselo riesit v kazdom store
export function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // plne uloziste / privatny rezim - appka bezi dalej, len sa neulozi
  }
}
