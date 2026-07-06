// Local auth "provider" — works entirely in the browser via localStorage so
// login/signup/progress-tracking can be demoed with zero backend. The function
// signatures and shapes deliberately mirror what a real backend call would
// look like, so swapping the *implementation* of each function for a real
// `fetch()` call is the only thing that changes later. See README.md →
// "Backend integration" for the exact endpoints this maps onto (Supabase
// recommended, Firebase as an alternative).
//
// SECURITY NOTE: this hashes passwords client-side with Web Crypto (SHA-256 +
// per-user salt) so plaintext passwords are at least never stored verbatim,
// but this is NOT a substitute for real server-side auth — anyone with
// browser dev tools can read localStorage. Treat this as a working prototype
// of the UX, not a production auth system.

const USERS_KEY = "typoholic_users";
const SESSION_KEY = "typoholic_session";

function safeGet(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore — private mode / quota exceeded
  }
}

async function hashPassword(password, salt) {
  const enc = new TextEncoder();
  const data = enc.encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomSalt() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16))).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function getUsers() {
  return safeGet(USERS_KEY, {}); // { [email]: { id, email, name, salt, passwordHash, createdAt } }
}

function saveUsers(users) {
  safeSet(USERS_KEY, users);
}

/** POST /auth/v1/signup — { email, password, name } → { user } */
export async function signUp({ email, password, name }) {
  email = email.trim().toLowerCase();
  if (!email || !password) throw new Error("Email and password are required.");
  if (password.length < 6) throw new Error("Password must be at least 6 characters.");

  const users = getUsers();
  if (users[email]) throw new Error("An account with this email already exists.");

  const salt = randomSalt();
  const passwordHash = await hashPassword(password, salt);
  const user = {
    id: `u_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`,
    email,
    name: name?.trim() || email.split("@")[0],
    salt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  users[email] = user;
  saveUsers(users);

  const session = { userId: user.id, email: user.email, name: user.name };
  safeSet(SESSION_KEY, session);
  return { user: session };
}

/** POST /auth/v1/token?grant_type=password — { email, password } → { user } */
export async function signIn({ email, password }) {
  email = email.trim().toLowerCase();
  const users = getUsers();
  const user = users[email];
  if (!user) throw new Error("No account found with this email.");

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) throw new Error("Incorrect password.");

  const session = { userId: user.id, email: user.email, name: user.name };
  safeSet(SESSION_KEY, session);
  return { user: session };
}

/** POST /auth/v1/logout */
export function signOut() {
  localStorage.removeItem(SESSION_KEY);
}

/** GET /auth/v1/user — reads the current session, if any */
export function getCurrentUser() {
  return safeGet(SESSION_KEY, null);
}
