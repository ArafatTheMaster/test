# Website Tech Detector

লিংক দিলে বলে দেয় সাইটটা **Static না Dynamic**, **CMS (WordPress ইত্যাদি) না কাস্টম কোড** (PHP / Node / React / Vue …), আর কোন কোন টেকনোলজি ব্যবহার হয়েছে।

## ফাইল

| ফাইল | কাজ |
|---|---|
| `index.html` | ওয়েবসাইটের পেজ (UI) |
| `detector.js` | ডিটেকশন ইঞ্জিন (১৪৩টা সিগনেচার রুল) |
| `worker.js` | Cloudflare Worker প্রক্সি (ঐচ্ছিক, কিন্তু নির্ভুলতার জন্য দরকারি) |

## ধাপ ১ — GitHub Pages-এ হোস্ট করুন

1. GitHub-এ নতুন repository খুলুন (যেমন `tech-detector`)।
2. `index.html` আর `detector.js` আপলোড করুন (Add file → Upload files)।
3. Settings → Pages → Source: **Deploy from a branch** → Branch: `main` / root → Save।
4. কিছুক্ষণ পর সাইট পাবেন: `https://YOURNAME.github.io/tech-detector/`

এই অবস্থায় সাইট ফ্রি পাবলিক প্রক্সির মাধ্যমে কাজ করবে। কিন্তু পাবলিক প্রক্সি HTTP header/cookie দেয় না, তাই PHP, Node, সার্ভার ইত্যাদি ধরার ক্ষমতা কম থাকে, আর প্রক্সি কখনও বন্ধ বা রেট-লিমিটেডও হতে পারে।

## ধাপ ২ — (প্রস্তাবিত) নিজের Cloudflare Worker বসান, ফ্রি

1. https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Create Worker** → Deploy।
2. **Edit code** চাপুন, পুরোনো কোড মুছে `worker.js`-এর কোড পেস্ট করুন → **Deploy**।
3. Worker-এর URL কপি করুন (যেমন `https://td.yourname.workers.dev`)।
4. সাইটে ⚙ সেটিংসে ওই URL বসান, অথবা `index.html`-এর `const WORKER_URL = ""` লাইনে বসিয়ে আবার আপলোড করুন (তখন সবার জন্য ডিফল্ট হবে)।
5. (ঐচ্ছিক, নিরাপত্তার জন্য) Worker → Settings → Variables-এ `ALLOWED_ORIGIN = https://YOURNAME.github.io` দিন, যাতে অন্য কেউ আপনার Worker ব্যবহার করতে না পারে।

Cloudflare-এর ফ্রি প্ল্যানে দিনে ১ লাখ রিকোয়েস্ট পর্যন্ত চলে।

## সীমাবদ্ধতা

- এটা লক্ষণ দেখে অনুমান করে, তাই ১০০% নিশ্চিত নয়। Cloudflare/প্রক্সির পেছনে ব্যাকএন্ড লুকানো থাকলে ধরা যায় না।
- JavaScript চালায় না, শুধু সার্ভারের পাঠানো মূল HTML দেখে। বান্ডল করা SPA-তে ফ্রেমওয়ার্কের নাম মিস হতে পারে।
- "বাড়তি URL পরীক্ষা" টার্গেট সাইটে কয়েকটা অতিরিক্ত রিকোয়েস্ট পাঠায় (`/wp-json/` ইত্যাদি)। শুধু নিজের বা অনুমতিপ্রাপ্ত সাইটে ব্যবহার করুন।

## নতুন টেকনোলজি যোগ করা

`detector.js`-এর `RULES` তালিকায় একটা লাইন যোগ করুন: `["নাম", "ক্যাটাগরি", "html|script|header|cookie|meta|probe", "regex", ওজন, ভার্সন-এক্সট্র্যাক্ট?]`
