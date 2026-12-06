/*
 * Website Tech Detector — ডিটেকশন ইঞ্জিন (ব্রাউজার + Node দুটোতেই চলে)
 * রুলস Python টুলের সাথে একই; কোনো বাইরের লাইব্রেরি লাগে না।
 */
(function (root) {
  "use strict";

  // [name, category, kind, pattern, weight, extractVersion]
  const RULES = [["WordPress", "CMS / E-commerce", "html", "/wp-content/", 70, false], ["WordPress", "CMS / E-commerce", "html", "/wp-includes/", 70, false], ["WordPress", "CMS / E-commerce", "meta", "^generator:\\s*WordPress\\s*([\\d.]+)?", 90, true], ["WordPress", "CMS / E-commerce", "header", "^link:.*api\\.w\\.org", 85, false], ["WordPress", "CMS / E-commerce", "probe", "^wp-json$", 85, false], ["WordPress", "CMS / E-commerce", "probe", "^wp-login$", 75, false], ["WordPress", "CMS / E-commerce", "probe", "^xmlrpc$", 50, false], ["Joomla", "CMS / E-commerce", "meta", "^generator:\\s*Joomla!?\\s*([\\d.]+)?", 90, true], ["Joomla", "CMS / E-commerce", "html", "/media/jui/|/media/system/js/|/components/com_", 65, false], ["Joomla", "CMS / E-commerce", "probe", "^joomla-admin$", 70, false], ["Drupal", "CMS / E-commerce", "meta", "^generator:\\s*Drupal\\s*([\\d.]+)?", 90, true], ["Drupal", "CMS / E-commerce", "header", "^x-generator:\\s*Drupal\\s*([\\d.]+)?", 90, true], ["Drupal", "CMS / E-commerce", "header", "^x-drupal-cache", 85, false], ["Drupal", "CMS / E-commerce", "html", "/sites/(?:default|all)/(?:files|themes|modules)/|drupalSettings|Drupal\\.settings", 70, false], ["Drupal", "CMS / E-commerce", "probe", "^drupal-login$", 60, false], ["Magento", "CMS / E-commerce", "html", "/static/version\\d+/|Mage\\.Cookies|/skin/frontend/|text/x-magento-init", 85, false], ["PrestaShop", "CMS / E-commerce", "meta", "^generator:\\s*PrestaShop", 90, false], ["PrestaShop", "CMS / E-commerce", "html", "/modules/ps_|prestashop", 65, false], ["OpenCart", "CMS / E-commerce", "html", "catalog/view/(?:theme|javascript)|index\\.php\\?route=", 75, false], ["TYPO3", "CMS / E-commerce", "meta", "^generator:\\s*TYPO3", 90, false], ["TYPO3", "CMS / E-commerce", "html", "typo3conf/|typo3temp/", 85, false], ["MediaWiki", "CMS / E-commerce", "meta", "^generator:\\s*MediaWiki\\s*([\\d.]+)?", 90, true], ["MediaWiki", "CMS / E-commerce", "html", "/load\\.php\\?|mw-content-text", 75, false], ["Ghost", "CMS / E-commerce", "meta", "^generator:\\s*Ghost\\s*([\\d.]+)?", 90, true], ["Strapi", "CMS / E-commerce", "header", "^x-powered-by:\\s*Strapi", 95, false], ["Shopify", "Website builder / Platform", "html", "cdn\\.shopify\\.com|Shopify\\.(?:theme|shop)", 85, false], ["Shopify", "Website builder / Platform", "header", "^x-shopify|^x-shopid", 90, false], ["Wix", "Website builder / Platform", "html", "static\\.parastorage\\.com|static\\.wixstatic\\.com|wix-bolt", 85, false], ["Wix", "Website builder / Platform", "meta", "^generator:\\s*Wix\\.com", 90, false], ["Wix", "Website builder / Platform", "header", "^x-wix-request-id", 90, false], ["Squarespace", "Website builder / Platform", "html", "static1\\.squarespace\\.com|squarespace-cdn|sqs-block", 80, false], ["Squarespace", "Website builder / Platform", "meta", "^generator:\\s*Squarespace", 90, false], ["Webflow", "Website builder / Platform", "html", "data-wf-(?:page|site)|assets\\.website-files\\.com|cdn\\.prod\\.website-files\\.com", 85, false], ["Webflow", "Website builder / Platform", "meta", "^generator:\\s*Webflow", 90, false], ["Weebly", "Website builder / Platform", "html", "weebly\\.com|editmysite\\.com", 75, false], ["BigCommerce", "Website builder / Platform", "html", "cdn\\d*\\.bigcommerce\\.com", 85, false], ["Blogger", "Website builder / Platform", "meta", "^generator:\\s*Blogger", 90, false], ["Blogger", "Website builder / Platform", "html", "www\\.blogger\\.com/static", 70, false], ["Framer", "Website builder / Platform", "meta", "^generator:\\s*Framer", 90, false], ["Framer", "Website builder / Platform", "html", "framerusercontent\\.com", 85, false], ["WooCommerce", "Plugin / Theme", "html", "/plugins/woocommerce/|woocommerce-(?:page|js)|class=[\\\"'][^\\\"']*woocommerce", 75, false], ["Elementor", "Plugin / Theme", "html", "/plugins/elementor/|elementor-(?:widget|section|element)", 75, false], ["Divi", "Plugin / Theme", "html", "/themes/Divi/|et_pb_", 70, false], ["Yoast SEO", "Plugin / Theme", "html", "Yoast SEO plugin|yoast-schema-graph", 85, false], ["WP Rocket", "Plugin / Theme", "html", "wp-rocket|WP Rocket", 70, false], ["Contact Form 7", "Plugin / Theme", "html", "wpcf7", 70, false], ["PHP", "Backend / Language", "header", "^x-powered-by:.*PHP/?([\\d.]+)?", 95, true], ["PHP", "Backend / Language", "cookie", "^PHPSESSID$", 85, false], ["PHP", "Backend / Language", "html", "(?:href|action|src)=[\\\"'][^\\\"'#?]*\\.php(?:[?\\\"'])", 40, false], ["Laravel", "Backend / Language", "cookie", "^laravel_session$", 90, false], ["Laravel", "Backend / Language", "cookie", "^XSRF-TOKEN$", 45, false], ["Symfony", "Backend / Language", "header", "^x-debug-token|^x-symfony", 80, false], ["Symfony", "Backend / Language", "cookie", "^sf_redirect$", 70, false], ["CodeIgniter", "Backend / Language", "cookie", "^(?:ci_session|ci_csrf_token|csrf_cookie_name)$", 80, false], ["Yii", "Backend / Language", "cookie", "^_csrf$|^YII_CSRF_TOKEN$", 60, false], ["CakePHP", "Backend / Language", "cookie", "^CAKEPHP$", 85, false], ["Express", "Backend / Language", "header", "^x-powered-by:\\s*Express", 95, false], ["Express", "Backend / Language", "cookie", "^connect\\.sid$", 80, false], ["Node.js", "Backend / Language", "header", "^server:.*\\bnode\\b|^x-powered-by:.*\\bNode", 70, false], ["Django", "Backend / Language", "html", "csrfmiddlewaretoken", 85, false], ["Django", "Backend / Language", "cookie", "^csrftoken$", 70, false], ["Flask", "Backend / Language", "header", "^server:.*Werkzeug", 85, false], ["Ruby on Rails", "Backend / Language", "html", "<meta[^>]+name=[\\\"']csrf-param[\\\"']|authenticity_token", 80, false], ["Ruby on Rails", "Backend / Language", "header", "^x-runtime:\\s*[\\d.]+", 55, false], ["Ruby on Rails", "Backend / Language", "cookie", "^_[a-z0-9_]+_session$", 50, false], ["ASP.NET", "Backend / Language", "header", "^x-powered-by:\\s*ASP\\.NET", 95, false], ["ASP.NET", "Backend / Language", "header", "^x-aspnet-version|^server:\\s*Kestrel", 95, false], ["ASP.NET", "Backend / Language", "html", "__VIEWSTATE|__EVENTVALIDATION", 95, false], ["ASP.NET", "Backend / Language", "cookie", "^ASP\\.NET_SessionId$|^\\.AspNetCore\\.", 90, false], ["ASP.NET", "Backend / Language", "html", "(?:href|action)=[\\\"'][^\\\"'#?]*\\.aspx", 55, false], ["Java (Servlet/JSP)", "Backend / Language", "cookie", "^JSESSIONID$", 80, false], ["Java (Servlet/JSP)", "Backend / Language", "header", "^server:.*(?:Tomcat|Jetty|JBoss|WildFly|GlassFish)|^x-powered-by:.*(?:Servlet|JSP)", 88, false], ["Java (Servlet/JSP)", "Backend / Language", "html", "(?:href|action)=[\\\"'][^\\\"'#?]*\\.jsp", 55, false], ["ColdFusion", "Backend / Language", "cookie", "^CFID$|^CFTOKEN$", 85, false], ["React", "Frontend framework", "html", "data-reactroot|data-reactid|_reactRootContainer|__REACT_DEVTOOLS_GLOBAL_HOOK__", 85, false], ["React", "Frontend framework", "script", "react(?:-dom)?(?:\\.production)?(?:\\.min)?\\.js|/react@|react-dom", 85, false], ["React", "Frontend framework", "html", "id=[\\\"']root[\\\"']", 25, false], ["Next.js", "Frontend framework", "html", "/_next/static/|__NEXT_DATA__|id=[\\\"']__next[\\\"']", 92, false], ["Next.js", "Frontend framework", "header", "^x-powered-by:\\s*Next\\.js|^x-nextjs-", 95, false], ["Remix", "Frontend framework", "html", "__remixContext|window\\.__remix", 90, false], ["Gatsby", "Static site generator", "html", "___gatsby|/page-data/|id=[\\\"']gatsby-", 90, false], ["Gatsby", "Static site generator", "meta", "^generator:\\s*Gatsby\\s*([\\d.]+)?", 95, true], ["Vue.js", "Frontend framework", "html", "data-v-[0-9a-f]{6,8}|data-server-rendered|__VUE__|v-cloak", 80, false], ["Vue.js", "Frontend framework", "script", "vue(?:\\.runtime)?(?:\\.global)?(?:\\.esm-browser)?(?:\\.prod)?(?:\\.min)?\\.js|/vue@", 85, false], ["Vue.js", "Frontend framework", "html", "id=[\\\"']app[\\\"']", 25, false], ["Nuxt", "Frontend framework", "html", "/_nuxt/|__NUXT__|id=[\\\"']__nuxt[\\\"']", 92, false], ["Nuxt", "Frontend framework", "header", "^x-powered-by:\\s*Nuxt", 95, false], ["Angular", "Frontend framework", "html", "ng-version=|<app-root|ng-reflect-|_nghost-|_ngcontent-", 88, false], ["Angular", "Frontend framework", "script", "/@angular/", 80, false], ["AngularJS", "Frontend framework", "html", "\\bng-app=|\\bng-controller=|\\bng-repeat=", 80, false], ["AngularJS", "Frontend framework", "script", "angular(?:\\.min)?\\.js", 80, false], ["Svelte", "Frontend framework", "html", "svelte-[a-z0-9]{5,8}", 60, false], ["SvelteKit", "Frontend framework", "html", "__sveltekit|/_app/immutable/", 92, false], ["Astro", "Static site generator", "html", "astro-island|astro-[a-z0-9]{8}|data-astro-", 90, false], ["Astro", "Static site generator", "meta", "^generator:\\s*Astro\\s*v?([\\d.]+)?", 95, true], ["Ember.js", "Frontend framework", "html", "ember-application|data-ember-action|id=[\\\"']ember\\d+", 80, false], ["Ember.js", "Frontend framework", "script", "ember(?:\\.min)?\\.js", 80, false], ["Preact", "Frontend framework", "script", "preact", 70, false], ["jQuery", "JS library", "script", "jquery(?:[-.@/]v?(\\d+\\.\\d+(?:\\.\\d+)?))?(?:\\.slim)?(?:\\.min)?\\.js", 85, true], ["Alpine.js", "JS library", "html", "\\bx-data=[\\\"']|alpinejs|\\bx-init=", 75, false], ["htmx", "JS library", "html", "\\bhx-(?:get|post|trigger|swap)=|htmx\\.org|htmx(?:\\.min)?\\.js", 85, false], ["Livewire", "JS library", "html", "\\bwire:(?:id|model|click)|livewire(?:\\.min)?\\.js|livewire/livewire", 85, false], ["Inertia.js", "JS library", "html", "id=[\\\"']app[\\\"']\\s+data-page=", 85, false], ["Create React App", "Build tool", "script", "/static/js/(?:main|bundle)\\.[0-9a-f]{8}\\.(?:chunk\\.)?js", 75, false], ["Vite", "Build tool", "script", "/@vite/client", 90, false], ["Vite", "Build tool", "script", "/assets/index-[A-Za-z0-9_-]{8}\\.(?:js|css)", 65, false], ["Webpack", "Build tool", "html", "webpackJsonp|webpackChunk|__webpack", 70, false], ["Bootstrap", "CSS / UI", "script", "bootstrap(?:[-.@/]v?(\\d+\\.\\d+(?:\\.\\d+)?))?(?:\\.bundle)?(?:\\.min)?\\.(?:css|js)", 85, true], ["Bootstrap", "CSS / UI", "html", "class=[\\\"'][^\\\"']*\\b(?:container-fluid|col-(?:sm|md|lg)-\\d+|navbar-expand)", 60, false], ["Tailwind CSS", "CSS / UI", "script", "cdn\\.tailwindcss\\.com|tailwind(?:\\.min)?\\.css", 90, false], ["Tailwind CSS", "CSS / UI", "html", "class=[\\\"'][^\\\"']*\\b(?:flex|grid)\\b[^\\\"']*\\b(?:px|py|mt|mb|text|bg)-[\\w\\[]", 40, false], ["Material UI", "CSS / UI", "html", "class=[\\\"'][^\\\"']*\\bMui[A-Z]\\w+", 85, false], ["Bulma", "CSS / UI", "script", "bulma(?:\\.min)?\\.css", 85, false], ["Hugo", "Static site generator", "meta", "^generator:\\s*Hugo\\s*([\\d.]+)?", 95, true], ["Jekyll", "Static site generator", "meta", "^generator:\\s*Jekyll\\s*v?([\\d.]+)?", 95, true], ["Eleventy", "Static site generator", "meta", "^generator:\\s*Eleventy", 95, false], ["Docusaurus", "Static site generator", "meta", "^generator:\\s*Docusaurus(?:\\s*v?([\\d.]+))?", 95, true], ["Docusaurus", "Static site generator", "html", "__docusaurus", 85, false], ["Hexo", "Static site generator", "meta", "^generator:\\s*Hexo\\s*([\\d.]+)?", 95, true], ["VuePress / VitePress", "Static site generator", "meta", "^generator:\\s*(?:Vue|Vite)Press", 95, false], ["VuePress / VitePress", "Static site generator", "html", "\\bvp-doc\\b|VPContent", 80, false], ["MkDocs", "Static site generator", "meta", "^generator:\\s*mkdocs", 95, false], ["Pelican", "Static site generator", "meta", "^generator:\\s*Pelican", 95, false], ["Sphinx", "Static site generator", "html", "Built with <a[^>]*>Sphinx|_static/documentation_options", 80, false], ["nginx", "Web server", "header", "^server:\\s*nginx(?:/([\\d.]+))?", 95, true], ["Apache", "Web server", "header", "^server:\\s*Apache(?:/([\\d.]+))?", 95, true], ["IIS", "Web server", "header", "^server:\\s*Microsoft-IIS(?:/([\\d.]+))?", 95, true], ["LiteSpeed", "Web server", "header", "^server:\\s*(?:Open)?LiteSpeed", 95, false], ["Caddy", "Web server", "header", "^server:\\s*Caddy", 95, false], ["Gunicorn", "Web server", "header", "^server:\\s*gunicorn(?:/([\\d.]+))?", 95, true], ["Cloudflare", "CDN / Hosting", "header", "^cf-ray:|^server:\\s*cloudflare", 95, false], ["Vercel", "CDN / Hosting", "header", "^x-vercel-id|^server:\\s*Vercel", 95, false], ["Netlify", "CDN / Hosting", "header", "^x-nf-request-id|^server:\\s*Netlify", 95, false], ["GitHub Pages", "CDN / Hosting", "header", "^server:\\s*GitHub\\.com|^x-github-request-id", 85, false], ["Firebase", "CDN / Hosting", "html", "firebaseapp\\.com|/__/firebase/", 55, false], ["AWS CloudFront", "CDN / Hosting", "header", "^x-amz-cf-id|^via:.*CloudFront", 95, false], ["Amazon S3", "CDN / Hosting", "header", "^server:\\s*AmazonS3", 95, false], ["Fastly", "CDN / Hosting", "header", "^x-fastly-request-id|^x-served-by:\\s*cache-", 70, false], ["Heroku", "CDN / Hosting", "header", "^via:.*vegur", 85, false], ["Akamai", "CDN / Hosting", "header", "^x-akamai|^server:\\s*AkamaiGHost", 90, false], ["Render", "CDN / Hosting", "header", "^x-render-origin-server", 90, false], ["WP Engine", "CDN / Hosting", "header", "^x-powered-by:\\s*WP Engine|^x-wpe-", 90, false], ["Kinsta", "CDN / Hosting", "header", "^x-kinsta", 90, false]];
  const IMPLIES = {"WordPress": [["PHP", 85]], "Joomla": [["PHP", 85]], "Drupal": [["PHP", 85]], "Magento": [["PHP", 85]], "PrestaShop": [["PHP", 85]], "OpenCart": [["PHP", 85]], "TYPO3": [["PHP", 85]], "Laravel": [["PHP", 90]], "Symfony": [["PHP", 90]], "CodeIgniter": [["PHP", 90]], "Yii": [["PHP", 90]], "CakePHP": [["PHP", 90]], "Livewire": [["Laravel", 85]], "WooCommerce": [["WordPress", 85]], "Elementor": [["WordPress", 85]], "Divi": [["WordPress", 85]], "Yoast SEO": [["WordPress", 85]], "WP Rocket": [["WordPress", 85]], "Contact Form 7": [["WordPress", 85]], "WP Engine": [["WordPress", 70]], "Kinsta": [["WordPress", 70]], "Next.js": [["React", 92], ["Node.js", 50]], "Remix": [["React", 92]], "Gatsby": [["React", 92]], "Create React App": [["React", 90]], "Docusaurus": [["React", 85]], "Nuxt": [["Vue.js", 92], ["Node.js", 50]], "VuePress / VitePress": [["Vue.js", 85]], "SvelteKit": [["Svelte", 90]], "Material UI": [["React", 90]], "Express": [["Node.js", 95]], "Strapi": [["Node.js", 90]], "Django": [["Python", 95]], "Flask": [["Python", 95]], "Gunicorn": [["Python", 75]], "Ruby on Rails": [["Ruby", 95]]};
  const CAT_OF = {"WordPress": "CMS / E-commerce", "Joomla": "CMS / E-commerce", "Drupal": "CMS / E-commerce", "Magento": "CMS / E-commerce", "PrestaShop": "CMS / E-commerce", "OpenCart": "CMS / E-commerce", "TYPO3": "CMS / E-commerce", "MediaWiki": "CMS / E-commerce", "Ghost": "CMS / E-commerce", "Strapi": "CMS / E-commerce", "Shopify": "Website builder / Platform", "Wix": "Website builder / Platform", "Squarespace": "Website builder / Platform", "Webflow": "Website builder / Platform", "Weebly": "Website builder / Platform", "BigCommerce": "Website builder / Platform", "Blogger": "Website builder / Platform", "Framer": "Website builder / Platform", "WooCommerce": "Plugin / Theme", "Elementor": "Plugin / Theme", "Divi": "Plugin / Theme", "Yoast SEO": "Plugin / Theme", "WP Rocket": "Plugin / Theme", "Contact Form 7": "Plugin / Theme", "PHP": "Backend / Language", "Laravel": "Backend / Language", "Symfony": "Backend / Language", "CodeIgniter": "Backend / Language", "Yii": "Backend / Language", "CakePHP": "Backend / Language", "Express": "Backend / Language", "Node.js": "Backend / Language", "Django": "Backend / Language", "Flask": "Backend / Language", "Ruby on Rails": "Backend / Language", "ASP.NET": "Backend / Language", "Java (Servlet/JSP)": "Backend / Language", "ColdFusion": "Backend / Language", "React": "Frontend framework", "Next.js": "Frontend framework", "Remix": "Frontend framework", "Gatsby": "Static site generator", "Vue.js": "Frontend framework", "Nuxt": "Frontend framework", "Angular": "Frontend framework", "AngularJS": "Frontend framework", "Svelte": "Frontend framework", "SvelteKit": "Frontend framework", "Astro": "Static site generator", "Ember.js": "Frontend framework", "Preact": "Frontend framework", "jQuery": "JS library", "Alpine.js": "JS library", "htmx": "JS library", "Livewire": "JS library", "Inertia.js": "JS library", "Create React App": "Build tool", "Vite": "Build tool", "Webpack": "Build tool", "Bootstrap": "CSS / UI", "Tailwind CSS": "CSS / UI", "Material UI": "CSS / UI", "Bulma": "CSS / UI", "Hugo": "Static site generator", "Jekyll": "Static site generator", "Eleventy": "Static site generator", "Docusaurus": "Static site generator", "Hexo": "Static site generator", "VuePress / VitePress": "Static site generator", "MkDocs": "Static site generator", "Pelican": "Static site generator", "Sphinx": "Static site generator", "nginx": "Web server", "Apache": "Web server", "IIS": "Web server", "LiteSpeed": "Web server", "Caddy": "Web server", "Gunicorn": "Web server", "Cloudflare": "CDN / Hosting", "Vercel": "CDN / Hosting", "Netlify": "CDN / Hosting", "GitHub Pages": "CDN / Hosting", "Firebase": "CDN / Hosting", "AWS CloudFront": "CDN / Hosting", "Amazon S3": "CDN / Hosting", "Fastly": "CDN / Hosting", "Heroku": "CDN / Hosting", "Akamai": "CDN / Hosting", "Render": "CDN / Hosting", "WP Engine": "CDN / Hosting", "Kinsta": "CDN / Hosting", "Python": "Backend / Language", "Ruby": "Backend / Language"};

  const CMS = "CMS / E-commerce", PLATFORM = "Website builder / Platform", PLG = "Plugin / Theme",
    BE = "Backend / Language", FW = "Frontend framework", LIB = "JS library", SSG = "Static site generator",
    BLD = "Build tool", CSSF = "CSS / UI", SRV = "Web server", CDN = "CDN / Hosting";
  const CAT_ORDER = [CMS, PLATFORM, PLG, BE, FW, SSG, LIB, BLD, CSSF, SRV, CDN];
  const META_FW = ["Next.js", "Nuxt", "Remix", "SvelteKit"];
  const SPA_FW = ["React", "Vue.js", "Angular", "AngularJS", "Svelte", "Ember.js", "Preact"];
  const STATIC_HOSTS = ["GitHub Pages", "Netlify", "Amazon S3", "Firebase"];

  const COMPILED = RULES.map(function (r) {
    return { name: r[0], cat: r[1], kind: r[2], rx: new RegExp(r[3], "i"), w: r[4], ver: r[5] };
  });

  // বাড়তি URL পরীক্ষা (probe)
  const PROBES = {
    "wp-json": { path: "/wp-json/", check: function (x) { return x.status === 200 && x.body.indexOf('"namespaces"') >= 0; } },
    "wp-login": { path: "/wp-login.php", check: function (x) { return [200, 401, 403].indexOf(x.status) >= 0 && (x.body.indexOf("user_login") >= 0 || x.body.indexOf("wp-submit") >= 0); } },
    "xmlrpc": { path: "/xmlrpc.php", check: function (x) { return [200, 405].indexOf(x.status) >= 0 && x.body.indexOf("XML-RPC server accepts POST requests only") >= 0; } },
    "joomla-admin": { path: "/administrator/", check: function (x) { return x.status === 200 && /joomla/i.test(x.body); } },
    "drupal-login": { path: "/user/login", check: function (x) { return x.status === 200 && /drupal/i.test(x.body); } }
  };

  function parsePage(html) {
    const scripts = [], links = [], metas = [];
    let m;
    const rs = /<script\b[^>]*\bsrc=["']([^"']+)/gi;
    while ((m = rs.exec(html))) scripts.push(m[1]);
    const rl = /<link\b[^>]*\bhref=["']([^"']+)/gi;
    while ((m = rl.exec(html))) links.push(m[1]);
    const rm = /<meta\b[^>]*>/gi;
    while ((m = rm.exec(html))) {
      const tag = m[0];
      const n = /(?:name|property|http-equiv)\s*=\s*["']([^"']+)/i.exec(tag);
      const c = /content\s*=\s*["']([^"']*)/i.exec(tag);
      if (n && c) metas.push(n[1].toLowerCase() + ": " + c[1]);
    }
    let t = html.replace(/<(script|style|noscript|template|svg)\b[\s\S]*?<\/\1>/gi, " ");
    t = t.replace(/<!--[\s\S]*?-->/g, " ").replace(/<[^>]+>/g, " ");
    const textLen = t.replace(/\s+/g, " ").trim().length;
    const tt = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    const mount = /<div[^>]+id=["'](?:root|app|__next|__nuxt|app-root|svelte)["']|<app-root/i.test(html);
    return {
      scripts: scripts, links: links, metas: metas, textLen: textLen,
      title: tt ? tt[1].replace(/\s+/g, " ").trim().slice(0, 150) : "",
      scriptCount: scripts.length, spaShell: mount && textLen < 400 && scripts.length >= 1
    };
  }

  function runRules(html, headers, cookies, assets, metas, probes) {
    const targets = {
      html: [html], script: assets,
      header: headers.map(function (h) { return h[0] + ": " + h[1]; }),
      cookie: cookies.map(function (c) { return c.split("=")[0].trim(); }),
      meta: metas, probe: probes
    };
    const label = { html: "HTML-এ", script: "Script/CSS ফাইলে", header: "HTTP Header-এ", cookie: "Cookie-তে", meta: "Meta ট্যাগে", probe: "URL পরীক্ষায়" };
    const found = {};

    function add(name, w, ev, ver) {
      const d = found[name] || (found[name] = { category: CAT_OF[name] || BE, weights: [], evidence: [], version: null });
      d.weights.push(w);
      if (d.evidence.indexOf(ev) < 0) d.evidence.push(ev);
      if (ver && !d.version) d.version = ver;
    }
    function score(d) {
      let p = 1;
      d.weights.forEach(function (w) { p *= (1 - w / 100); });
      return Math.min(99, Math.round(100 * (1 - p)));
    }

    COMPILED.forEach(function (r) {
      const list = targets[r.kind] || [];
      for (let i = 0; i < list.length; i++) {
        const m = r.rx.exec(list[i]);
        if (m) {
          const snippet = m[0].trim().replace(/\n/g, " ").slice(0, 60);
          add(r.name, r.w, label[r.kind] + " পাওয়া গেছে: " + snippet, (r.ver && m[1]) ? m[1] : null);
          break;
        }
      }
    });

    const done = {};
    for (let pass = 0; pass < 3; pass++) {
      Object.keys(IMPLIES).forEach(function (src) {
        if (found[src] && score(found[src]) >= 60) {
          IMPLIES[src].forEach(function (it) {
            const key = src + ">" + it[0];
            if (!done[key]) {
              done[key] = 1;
              add(it[0], it[1], src + " থেকে অনুমান: সাধারণত " + it[0] + " ব্যবহার হয়");
            }
          });
        }
      });
    }

    const out = [];
    Object.keys(found).forEach(function (name) {
      const d = found[name], c = score(d);
      if (c >= 25) out.push({ name: name, category: d.category, version: d.version, confidence: c, evidence: d.evidence.slice(0, 4) });
    });
    out.sort(function (a, b) {
      const ia = CAT_ORDER.indexOf(a.category), ib = CAT_ORDER.indexOf(b.category);
      return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || b.confidence - a.confidence;
    });
    return out;
  }

  function makeVerdict(techs, page, limited) {
    function pick(cats, m) {
      m = m == null ? 55 : m;
      return techs.filter(function (t) { return cats.indexOf(t.category) >= 0 && t.confidence >= m; })
        .sort(function (a, b) { return b.confidence - a.confidence; });
    }
    const nm = function (t) { return t.name + (t.version ? " " + t.version : ""); };
    const names = function (a) { return a.map(nm).join(", "); };
    const cms = pick([CMS]), platform = pick([PLATFORM]), backend = pick([BE]);
    const fws = pick([FW]), ssg = pick([SSG]), hosts = pick([CDN]);
    const front = techs.filter(function (t) { return [FW, LIB, CSSF, BLD].indexOf(t.category) >= 0 && t.confidence >= 55; }).map(nm);
    const reasons = [];
    let kind = "static", label = "", built = "", origin = "", top = 0;
    const metaFw = fws.filter(function (t) { return META_FW.indexOf(t.name) >= 0; });
    const spaFw = fws.filter(function (t) { return SPA_FW.indexOf(t.name) >= 0; });

    if (cms.length) {
      const main = cms[0];
      const plugins = techs.filter(function (t) { return t.category === PLG && t.confidence >= 55; }).map(nm);
      const langs = backend.filter(function (t) { return ["PHP", "Python", "Ruby", "Node.js"].indexOf(t.name) >= 0; }).map(nm);
      kind = "dynamic"; origin = "CMS"; top = main.confidence;
      label = "ডাইনামিক — CMS দিয়ে বানানো (কাস্টম কোড নয়)";
      built = nm(main) + " (CMS)" + (plugins.length ? " + " + plugins.join(", ") : "") + (langs.length ? " | ভাষা: " + langs.join(", ") : "");
      reasons.push(main.name + "-এর একাধিক চিহ্ন পাওয়া গেছে, তাই এটা ডাটাবেস-চালিত CMS সাইট।");
    } else if (platform.length) {
      const main = platform[0];
      kind = "dynamic"; origin = "Platform"; top = main.confidence;
      label = "ডাইনামিক — হোস্টেড প্ল্যাটফর্ম/বিল্ডারে বানানো";
      built = nm(main) + " (প্ল্যাটফর্ম)";
      reasons.push(main.name + " প্ল্যাটফর্মের ফাইল/হেডার পাওয়া গেছে; এটা নো-কোড/হোস্টেড সার্ভিস।");
    } else if (backend.length) {
      kind = "dynamic"; origin = "Custom code"; top = backend[0].confidence;
      label = "ডাইনামিক — সার্ভার-সাইড কাস্টম কোড";
      built = "কাস্টম কোড: " + names(backend);
      reasons.push("কোনো CMS পাওয়া যায়নি, কিন্তু ব্যাকএন্ড ভাষা/ফ্রেমওয়ার্কের চিহ্ন আছে।");
    } else if (metaFw.length) {
      const main = metaFw[0];
      kind = "hybrid"; origin = "Custom code"; top = main.confidence;
      label = "ডাইনামিক/হাইব্রিড — " + main.name + " (SSR বা SSG)";
      built = "কাস্টম কোড: " + front.join(", ");
      reasons.push(main.name + " সার্ভারে রেন্ডার বা আগে থেকে জেনারেট করা পেজ দেয়; হোস্টিং অনুযায়ী Node সার্ভার লাগতেও পারে, না-ও পারে।");
    } else if (ssg.length) {
      kind = "static"; origin = "Static generator"; top = ssg[0].confidence;
      label = "স্ট্যাটিক — " + ssg[0].name + " দিয়ে জেনারেট করা";
      built = "Static Site Generator: " + nm(ssg[0]);
      reasons.push(ssg[0].name + "-এর চিহ্ন আছে; এসব টুল আগে থেকেই HTML ফাইল বানিয়ে ফেলে।");
    } else if (spaFw.length || page.spaShell) {
      top = spaFw.length ? spaFw[0].confidence : 50;
      kind = "spa"; origin = "Custom code";
      label = "ক্লায়েন্ট-সাইড ডাইনামিক (SPA) — JavaScript ব্রাউজারে পেজ রেন্ডার করে";
      built = "কাস্টম ফ্রন্টএন্ড: " + (front.length ? front.join(", ") : "JS ফ্রেমওয়ার্ক (নাম অজানা)");
      reasons.push(page.spaShell ? "HTML প্রায় খালি শেল, কনটেন্ট JavaScript লোড হওয়ার পর আসে।" : "ফ্রন্টএন্ড JS ফ্রেমওয়ার্কের চিহ্ন আছে।");
      reasons.push("সার্ভার-সাইড ব্যাকএন্ড আছে কিনা এই স্ক্যান থেকে নিশ্চিত নয় (API বা স্ট্যাটিক হোস্টিং হতে পারে)।");
    } else {
      const h = hosts.filter(function (t) { return STATIC_HOSTS.indexOf(t.name) >= 0; });
      kind = "static"; origin = "Static/Unknown"; top = h.length ? h[0].confidence : 35;
      label = "সম্ভবত স্ট্যাটিক HTML";
      built = "সাধারণ HTML/CSS/JS" + (h.length ? " (হোস্টিং: " + h[0].name + ")" : "");
      reasons.push("কোনো CMS, ব্যাকএন্ড বা JS ফ্রেমওয়ার্কের লক্ষণ পাওয়া যায়নি।");
      reasons.push("সতর্কতা: ব্যাকএন্ড প্রক্সি/CDN-এর পেছনে লুকানো থাকলে এটা ভুলও হতে পারে।");
    }
    if (front.length && origin !== "Static/Unknown") reasons.push("ফ্রন্টএন্ড/লাইব্রেরি: " + front.join(", "));
    const srv = techs.filter(function (t) { return (t.category === SRV || t.category === CDN) && t.confidence >= 55; }).map(nm);
    if (srv.length) reasons.push("সার্ভার/হোস্টিং: " + srv.join(", "));
    if (limited) {
      reasons.push("⚠ HTTP header/cookie পাওয়া যায়নি (পাবলিক প্রক্সি ব্যবহার হয়েছে), তাই PHP/Node/সার্ভার ধরার ক্ষমতা কম। নিজের Cloudflare Worker যোগ করলে নির্ভুলতা বাড়বে।");
      if (top >= 85) top = 84;
    }
    return { kind: kind, label: label, built_with: built, origin: origin,
      confidence: top >= 85 ? "high" : (top >= 60 ? "medium" : "low"), confidence_pct: top, reasons: reasons };
  }

  // res = {status, final_url, headers:[[k,v]], cookies:[...], body}
  function analyze(res, probesFound, limited) {
    const page = parsePage(res.body || "");
    const techs = runRules(res.body || "", (res.headers || []).map(function (h) { return [String(h[0]).toLowerCase(), h[1]]; }),
      res.cookies || [], page.scripts.concat(page.links), page.metas, probesFound || []);
    return {
      final_url: res.final_url, status: res.status, title: page.title, limited: !!limited,
      page: { text_length: page.textLen, script_count: page.scriptCount, spa_shell: page.spaShell },
      verdict: makeVerdict(techs, page, limited), technologies: techs
    };
  }

  root.TechDetector = { analyze: analyze, PROBES: PROBES };
  if (typeof module !== "undefined" && module.exports) module.exports = root.TechDetector;
})(typeof window !== "undefined" ? window : globalThis);
