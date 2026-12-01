import { getStore } from "@netlify/blobs";
import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export const config = { path: ["/api/menu", "/api/login"] };

const J = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const sha = (s) => createHash("sha256").update(String(s)).digest();
const same = (a, b) => timingSafeEqual(sha(a), sha(b));
const secret = () => `${process.env.ADMIN_USER}\n${process.env.ADMIN_PASS}\n${process.env.ADMIN_SECRET || ""}`;
const mac = (p) => createHmac("sha256", secret()).update(p).digest("hex");
const mint = () => {
  const exp = String(Date.now() + 12 * 3600 * 1000);
  return exp + "." + mac(exp);
};
const valid = (t) => {
  if (typeof t !== "string") return false;
  const [exp, sig] = t.split(".");
  if (!exp || !sig || !(Number(exp) > Date.now())) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(mac(exp));
  return a.length === b.length && timingSafeEqual(a, b);
};

const str = (v, n) => String(v ?? "").slice(0, n);
const num = (v, max) => {
  const x = Number(v);
  return Number.isFinite(x) && x >= 0 ? Math.min(x, max) : 0;
};
const slug = (v, n) => str(v, n).replace(/[^a-z0-9_-]/gi, "");

function clean(D) {
  if (!Array.isArray(D) || D.length < 1 || D.length > 40) return null;
  const out = [];
  for (const s of D) {
    if (!Array.isArray(s) || !Array.isArray(s[3]) || s[3].length > 300) return null;
    const items = s[3].map((r) =>
      Array.isArray(r)
        ? [str(r[0], 120), str(r[1], 600), num(r[2], 1e6), num(r[3], 1e5), str(r[4], 30), slug(r[5], 40), str(r[6], 120), str(r[7], 600), str(r[8], 30), r[9] ? 1 : 0]
        : null
    );
    if (items.includes(null)) return null;
    out.push([slug(s[0], 40), str(s[1], 80), str(s[2], 120), items, str(s[4], 80), str(s[5], 120)]);
  }
  const ids = out.map((s) => s[0]);
  if (ids.some((i) => !i) || new Set(ids).size !== ids.length) return null;
  return out;
}

export default async (req) => {
  const path = new URL(req.url).pathname.replace(/\/$/, "");
  const configured = process.env.ADMIN_USER && process.env.ADMIN_PASS;

  if (path === "/api/login") {
    if (req.method !== "POST") return J({ error: "method" }, 405);
    if (!configured) return J({ error: "not_configured" }, 500);
    let b;
    try { b = await req.json(); } catch { return J({ error: "bad_json" }, 400); }
    if (same(b?.u ?? "", process.env.ADMIN_USER) && same(b?.p ?? "", process.env.ADMIN_PASS)) {
      return J({ token: mint() });
    }
    await new Promise((r) => setTimeout(r, 600));
    return J({ error: "bad_login" }, 401);
  }

  const store = getStore("menu");

  if (req.method === "GET") {
    const d = await store.get("data", { type: "json" });
    return J(d || { D: null });
  }

  if (req.method === "POST") {
    if (!configured) return J({ error: "not_configured" }, 500);
    const auth = req.headers.get("authorization") || "";
    if (!valid(auth.replace(/^Bearer\s+/i, ""))) return J({ error: "unauthorized" }, 401);
    const raw = await req.text();
    if (raw.length > 600000) return J({ error: "too_large" }, 413);
    let b;
    try { b = JSON.parse(raw); } catch { return J({ error: "bad_json" }, 400); }
    const D = clean(b?.D);
    if (!D) return J({ error: "invalid" }, 400);
    await store.setJSON("data", { D, updated: Date.now() });
    return J({ ok: true });
  }

  return J({ error: "method" }, 405);
};
