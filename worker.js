/**
 * Cloudflare Worker — Website Tech Detector প্রক্সি
 *
 * ব্রাউজার সরাসরি অন্য সাইটের header/cookie পড়তে পারে না (CORS)। এই Worker সেই কাজটা করে দেয়:
 *   GET https://<your-worker>.workers.dev/?url=https://example.com
 * ফেরত দেয় JSON: { status, final_url, headers: [[k,v]...], cookies: [...], body }
 *
 * ঐচ্ছিক সেটিং (Worker > Settings > Variables):
 *   ALLOWED_ORIGIN = https://YOURNAME.github.io   (শুধু আপনার সাইট থেকে ব্যবহার করতে দিতে)
 */
const UA = "Mozilla/5.0 (compatible; TechDetector/1.0)";
const MAX_CHARS = 2000000;

function blockedHost(h) {
  h = h.toLowerCase();
  if (h === "localhost" || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^\[?::1\]?$/.test(h)) return true;
  const m = /^(\d+)\.(\d+)\.(\d+)\.(\d+)$/.exec(h);
  if (m) {
    const a = +m[1], b = +m[2];
    if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)) return true;
  }
  return false;
}

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Content-Type": "application/json; charset=utf-8",
    };
    const reply = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: cors });

    if (request.method === "OPTIONS") return new Response(null, { headers: cors });

    const target = new URL(request.url).searchParams.get("url") || "";
    let u;
    try { u = new URL(target); } catch (e) { return reply({ error: "ভ্যালিড লিংক দিন" }, 400); }
    if (!/^https?:$/.test(u.protocol)) return reply({ error: "শুধু http/https সাপোর্ট করে" }, 400);
    if (blockedHost(u.hostname)) return reply({ error: "প্রাইভেট/লোকাল অ্যাড্রেস অনুমোদিত নয়" }, 400);

    try {
      const resp = await fetch(u.toString(), {
        headers: { "User-Agent": UA, "Accept": "text/html,application/xhtml+xml,*/*;q=0.8", "Accept-Language": "en-US,en;q=0.8" },
        redirect: "follow",
        signal: AbortSignal.timeout(12000),
      });
      const text = (await resp.text()).slice(0, MAX_CHARS);
      const headers = [];
      resp.headers.forEach((v, k) => headers.push([k, v]));
      const cookies = typeof resp.headers.getSetCookie === "function" ? resp.headers.getSetCookie() : [];
      return reply({ status: resp.status, final_url: resp.url || u.toString(), headers, cookies, body: text });
    } catch (e) {
      return reply({ error: "সাইটে কানেক্ট করা যায়নি: " + e.message }, 502);
    }
  },
};
