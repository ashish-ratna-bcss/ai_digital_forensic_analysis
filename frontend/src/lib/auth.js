const AUTH_KEY = "eagle_forensic_auth"

export function getSession() {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function isAuthenticated() {
  return Boolean(getSession()?.username)
}

export function formatMemberSince(createdAt) {
  if (!createdAt) return null
  try {
    const d = new Date(createdAt)
    if (Number.isNaN(d.getTime())) return null
    return `Member since ${d.toLocaleString("en-IN", { month: "short", year: "numeric" })}`
  } catch {
    return null
  }
}

export function login(username, { remember = true } = {}) {
  const session = {
    id: "local-admin",
    username,
    displayName: username === "admin" ? "Forensic Admin" : username,
    role: "Digital Forensic Examiner",
    department: "Eagle Force · Digital Forensic Department",
    createdAt: "2025-01-01T00:00:00.000Z",
    loggedInAt: new Date().toISOString(),
  }

  localStorage.setItem(AUTH_KEY, JSON.stringify(session))
  if (!remember) {
    sessionStorage.setItem(AUTH_KEY, JSON.stringify(session))
  }

  return session
}

export function logout() {
  localStorage.removeItem(AUTH_KEY)
  sessionStorage.removeItem(AUTH_KEY)
}
