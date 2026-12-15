import { randomBytes, createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync, renameSync } from "node:fs";
import { join } from "node:path";
import { createRemoteJWKSet, jwtVerify } from "jose";
export const clientId = process.env.GOOGLE_CLIENT_ID || "";
const keys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
);
const dir =
  process.env.STATE_DIRECTORY || process.env.ORBIT_DATA || ".orbit-data";
const file = join(dir, "players.json");
const sessions = new Map();
const day = 86400000;
function read() {
  try {
    return JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    if (e.code !== "ENOENT") throw e;
    return {};
  }
}
function write(data) {
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  writeFileSync(file + ".tmp", JSON.stringify(data), { mode: 0o600 });
  renameSync(file + ".tmp", file);
}
function canonical(name) {
  return name
    .normalize("NFKC")
    .toLowerCase()
    .replaceAll("ı", "i")
    .replaceAll("\u0307", "");
}
export function chooseName(id, value, now = Date.now()) {
  const name = String(value || "")
    .trim()
    .normalize("NFC");
  if (!/^[a-zA-Z0-9_çğıöşüÇĞİÖŞÜ]{3,16}$/u.test(name))
    throw Error("3–16 harf, rakam veya alt çizgi kullan.");
  const all = read(),
    user = all[id] || { completed: [] };
  if (user.name === name) return user;
  if (user.next > now) throw Error("Adını 24 saatte bir değiştirebilirsin.");
  if (
    Object.entries(all).some(
      ([k, u]) => k !== id && canonical(u.name) === canonical(name),
    )
  )
    throw Error("Bu kullanıcı adı alınmış. Başka bir ad dene.");
  all[id] = { ...user, name, next: now + day };
  write(all);
  return all[id];
}
export async function account(m, nonce) {
  if (m.act === "resume") {
    const session = sessions.get(m.session);
    if (!session || Date.now() > session.end)
      throw Error("Yeniden Google ile giriş yap.");
    return { id: session.id, session: m.session, ...read()[session.id] };
  }
  if (!clientId) throw Error("Google girişi henüz etkin değil.");
  let payload;
  try {
    const result = await jwtVerify(m.credential, keys, {
      algorithms: ["RS256"],
      issuer: ["accounts.google.com", "https://accounts.google.com"],
      audience: clientId,
      requiredClaims: ["sub", "exp", "iat"],
    });
    payload = result.payload;
    if (payload.nonce !== nonce || !payload.sub) throw Error();
  } catch {
    throw Error("Google oturumu doğrulanamadı. Tekrar dene.");
  }
  const id = createHash("sha256").update(payload.sub).digest("hex");
  const session = randomBytes(32).toString("hex");
  sessions.set(session, { id, end: Date.now() + day });
  return { id, session, ...read()[id] };
}
export function logout(key) {
  sessions.delete(key);
}
export function finish(id, level) {
  const all = read(),
    user = all[id];
  if (user && !user.completed.includes(level)) {
    user.completed.push(level);
    write(all);
  }
}
setInterval(() => {
  for (const [key, v] of sessions) if (v.end < Date.now()) sessions.delete(key);
}, 3600000).unref();
