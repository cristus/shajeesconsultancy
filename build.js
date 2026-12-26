// Static site generator for Shajees Consultancy. Usage: node build.js  → writes ./public
const fs = require("fs");
const path = require("path");
const site = require("./src/site");
const { categories, services, hiddenServices } = require("./src/services");
const { icon, flags } = require("./src/icons");

// ARTIFACT=1 builds a preview copy for claude.ai (no embedded map, home page at home.html).
const ARTIFACT = process.env.ARTIFACT === "1";
const OUT = ARTIFACT ? process.env.ARTIFACT_OUT : path.join(__dirname, "public");
const HOME = ARTIFACT ? "home.html" : "index.html";
const NEW_SERVICES = new Set([
  "fresh-oci",
  "nri-pan-card",
  "dependent-visa-extension",
  "british-citizenship-child",
  "british-passport",
  "acro-police-certificate",
  "surrender-certificate",
]);

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const wa = (text) => `https://wa.me/${site.whatsapp}${text ? "?text=" + encodeURIComponent(text) : ""}`;
const tel = (n) => "tel:" + n.replace(/\s/g, "");
const priceLabel = (s) => (s.price == null ? "Price on request" : `£${s.price}`);
const shortName = (s) => s.name.split(" –")[0].split(" (")[0];
const byCat = (id) => services.filter((s) => s.category === id);
const catName = (id) => categories.find((c) => c.id === id).name;
const up = icon("arrowUpRight");
const mapQuery = encodeURIComponent(site.address.join(", "));
// The claude.ai preview can't embed other sites, so it links out to Google Maps instead.
const mapBlock = () =>
  ARTIFACT
    ? `<a class="map map-link" href="https://www.google.com/maps/search/?api=1&query=${mapQuery}" target="_blank" rel="noopener">${icon("pin")}<span><strong>Open in Google Maps</strong>${site.address.join(", ")}</span></a>`
    : `<iframe class="map" loading="lazy" title="Office map" src="https://maps.google.com/maps?q=${mapQuery}&output=embed"></iframe>`;

// AI-generated lifestyle photos (src/assets/img). Sizes are the files' real dimensions.
const PHOTOS = {
  family: ["family.jpg", 896, 1120, "Young parents at home holding their newborn baby"],
  consult: ["consult.jpg", 1024, 688, "Consultant reviewing application documents with a couple"],
  london: ["london.jpg", 1344, 752, "Central London street at sunset with a red bus and black cab"],
  "cat-indian": ["cat-indian.jpg", 1344, 752, "Passports and application forms on a desk"],
  "cat-oci": ["cat-oci.jpg", 1344, 752, "Man completing an online application at home with his ID card"],
  "cat-uk": ["cat-uk.jpg", 1344, 752, "Family walking hand in hand in a London park in autumn"],
  "cat-british": ["cat-british.jpg", 1344, 752, "Smiling family at home with their son holding a framed certificate"],
  "cat-travel": ["cat-travel.jpg", 1344, 752, "Couple with suitcases walking through an airport terminal"],
};
const CATEGORY_PHOTO = { indian: "cat-indian", oci: "cat-oci", uk: "cat-uk", british: "cat-british", travel: "cat-travel" };
const photo = (rel, key, cls = "", lazy = true) => {
  const [file, w, h, alt] = PHOTOS[key];
  return `<img class="${cls}" src="${rel}assets/img/${file}" alt="${esc(alt)}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ""} decoding="async">`;
};

const DEFAULT_STEPS = [
  ["Free case check", "Message us on WhatsApp or call. We confirm eligibility and the right application route."],
  ["Your checklist", "You receive a personalised list of documents for your exact case."],
  ["We prepare it", "We complete the forms, check every document and prepare supporting letters."],
  ["Submit & appointment", "You pay the official fees and attend your appointment, fully prepared."],
  ["Tracking to decision", "We follow up and keep you updated until your document or decision arrives."],
];

const brand = (rel) =>
  `<a class="brand" href="${rel}${HOME}" aria-label="${esc(site.name)} home"><img src="${rel}assets/logo-mark-light.png" alt="" width="52" height="52"><span class="brand-text"><strong>SHAJEES</strong><span>CONSULTANCY</span></span></a>`;

// ---------- Layout ----------
function layout({ title, description, rel = "", body, active = "", schema = null }) {
  const mega = categories
    .map(
      (c) => `<div><h4>${esc(c.name)}</h4>${byCat(c.id)
        .map((s) => `<a href="${rel}services/${s.slug}.html">${esc(shortName(s))}<em>${priceLabel(s)}</em></a>`)
        .join("")}</div>`
    )
    .join("");

  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#142440">
<link rel="icon" href="${rel}assets/logo-mark.png" type="image/png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..600;1,400..600&family=Inclusive+Sans:ital,wght@0,400;0,700;1,400&family=Montserrat:wght@500;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${rel}assets/styles.css">
${schema ? `<script type="application/ld+json">${JSON.stringify(schema)}</script>` : ""}
</head>
<body>
<header class="header"><div class="wrap">
  ${brand(rel)}
  <nav class="nav" aria-label="Main">
    <div class="nav-cols">
      <a href="${rel}${HOME}" class="${active === "home" ? "active" : ""}">Home</a>
      <div class="nav-drop"><button type="button" aria-expanded="false">Services ${icon("chevron")}</button><div class="mega"><div class="mega-inner">${mega}</div></div></div>
      <a href="${rel}${HOME}#why">Why us</a>
      <a href="${rel}${HOME}#process">Process</a>
      <a href="${rel}services.html#pricing" class="${active === "pricing" ? "active" : ""}">Pricing</a>
      <a href="${rel}${HOME}#faq">FAQ</a>
      <a href="${rel}contact.html" class="${active === "contact" ? "active" : ""}">Contact</a>
    </div>
    <a class="pill pill-gold" href="${wa("Hello Shajees, I would like help with an application.")}" target="_blank" rel="noopener">${icon("whatsapp")} WhatsApp<span class="nav-num"> ${site.phoneUK}</span></a>
  </nav>
  <button class="menu-toggle" type="button" aria-expanded="false">Menu</button>
</div></header>
<main>
${body}
</main>
<footer class="footer"><div class="wrap">
  <div class="cols">
    <div>
      ${brand(rel)}
      <p class="tagline">${esc(site.tagline)}.</p>
      <p class="about">Trusted passport and immigration assistance for Indians in the UK, from our Central London office.</p>
      <div class="socials">
        <a href="${site.social.youtube}" aria-label="YouTube" target="_blank" rel="noopener">${icon("youtube")}</a>
        <a href="${site.social.instagram}" aria-label="Instagram" target="_blank" rel="noopener">${icon("instagram")}</a>
        <a href="${site.social.facebook}" aria-label="Facebook" target="_blank" rel="noopener">${icon("facebook")}</a>
      </div>
    </div>
    <div><h4>Indian services</h4><ul>${[...byCat("indian"), ...byCat("oci")].map((s) => `<li><a href="${rel}services/${s.slug}.html">${esc(shortName(s))}</a></li>`).join("")}</ul></div>
    <div><h4>UK services</h4><ul>${[...byCat("uk"), ...byCat("british"), ...byCat("travel")].map((s) => `<li><a href="${rel}services/${s.slug}.html">${esc(shortName(s))}</a></li>`).join("")}</ul></div>
    <div><h4>Contact</h4><ul>
      <li><a href="${wa()}" target="_blank" rel="noopener">WhatsApp ${site.phoneUK}</a></li>
      <li><a href="${tel(site.phoneUK)}">UK ${site.phoneUK}</a></li>
      <li><a href="${tel(site.phoneINRaw)}">India ${site.phoneIN}</a></li>
      ${site.email ? `<li><a href="mailto:${site.email}">${site.email}</a></li>` : ""}
      <li>${site.address.join(", ")}</li>
      <li>${esc(site.hours)}</li>
    </ul></div>
  </div>
  <p class="disclaimer">${esc(site.name)} is a trading name of ${esc(site.legalName)}, ICO registered and UK GDPR compliant. We are a private application-assistance service and are not affiliated with the High Commission of India, VFS Global, the Home Office, HM Passport Office or any government body. Official fees are paid separately. Decisions rest solely with the relevant authorities.</p>
  <p class="company-reg">Data Protection (ICO) ${site.icoNumber} · Company Number: ${site.companyNumber} · Registered since ${site.registeredSince}</p>
  <div class="legal"><span>© <span id="year"></span> ${esc(site.legalName)}. All rights reserved.</span><span><a href="${rel}privacy.html">Privacy policy</a> · <a href="${rel}contact.html">Contact</a></span></div>
</div></footer>
<a class="wa-float" href="${wa("Hello Shajees, I would like help with an application.")}" target="_blank" rel="noopener" aria-label="Chat on WhatsApp">${icon("whatsapp")}</a>
<script>window.SITE=${JSON.stringify({ whatsapp: site.whatsapp })}</script>
<script src="${rel}assets/main.js"></script>
</body>
</html>`;
}

// ---------- Shared blocks ----------
function serviceRow(s, rel, showCat = true) {
  const price =
    s.price == null
      ? `<span class="price req">Price on request</span>`
      : `<span class="price">£${s.price}<small>${esc(s.unit)}</small></span>`;
  return `<li data-svc-cat="${s.category}"><a class="svc-row" href="${rel}services/${s.slug}.html">
    <div>${showCat ? `<span class="svc-cat">${esc(catName(s.category))}</span>` : ""}<h3>${esc(s.name)}${NEW_SERVICES.has(s.slug) ? '<span class="badge-new">NEW</span>' : ""}</h3><p>${esc(s.short)}</p></div>
    ${price}
    <span class="arrow">${up}</span>
  </a></li>`;
}

function servicesBlock(rel, { heading, kicker, lede }) {
  return `<div class="split">
    <div class="sticky-col">
      <span class="kicker">${kicker}</span>
      <h2>${heading}</h2>
      <p class="lede">${lede}</p>
      <div class="cat-tabs" role="group" aria-label="Filter services">
        <button class="active" data-cat="all">All</button>
        ${categories.map((c) => `<button data-cat="${c.id}">${esc(c.name)}</button>`).join("")}
      </div>
    </div>
    <ul class="svc-list">${services.map((s) => serviceRow(s, rel)).join("")}</ul>
  </div>`;
}

function stepsBlock(steps = DEFAULT_STEPS) {
  return `<ol class="steps">${steps.map(([t, d]) => `<li class="step"><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join("")}</ol>`;
}

function processSection(heading = "Five simple steps", lede = "From the first WhatsApp message to the day your document arrives, you always know what happens next.", rel = "") {
  return `<section class="section dark" id="process"><div class="wrap">
    <div class="process-head">
      <div><span class="kicker">How it works</span><h2>${heading}</h2><p class="lede">${lede}</p></div>
      <figure class="photo photo-wide">${photo(rel, "consult")}</figure>
    </div>
    ${stepsBlock()}
  </div></section>`;
}

function priceTable(rel) {
  return `<div class="table-scroll"><table class="price-table"><thead><tr><th>Service</th><th>Our fee</th></tr></thead><tbody>
  ${categories
    .map(
      (c) =>
        `<tr class="cat-row"><td colspan="2">${esc(c.name)}</td></tr>` +
        byCat(c.id)
          .flatMap((s) =>
            s.priceAlt
              ? s.priceAlt.map(([label, p]) => `<tr><td><a href="${rel}services/${s.slug}.html">${esc(s.name)} — ${esc(label)}</a></td><td><strong>£${p}</strong></td></tr>`)
              : [`<tr><td><a href="${rel}services/${s.slug}.html">${esc(s.name)}</a></td><td>${s.price == null ? '<strong class="req">On request</strong>' : `<strong>£${s.price}</strong>`}</td></tr>`]
          )
          .join("")
    )
    .join("")}
  </tbody></table></div>
  <p class="fine">Our fee covers application preparation and support. Government, VFS, Home Office, HMPO and other official fees are paid separately.</p>`;
}

function pricingSection(rel) {
  return `<section class="section snow" id="pricing"><div class="wrap split">
    <div class="sticky-col">
      <span class="kicker">Service rates</span>
      <h2>Clear, <em>fixed</em> fees</h2>
      <p class="lede">No hidden charges. You know our fee before you start, and official fees are always shown separately.</p>
      <div class="seal-row">
        <img src="${rel}assets/logo-mark.png" alt="" width="64" height="64">
        <div><strong>ICO / GDPR certified</strong><span>Your data is safe with us. ${esc(site.legalName)}.</span><div class="flags">${flags.in}${flags.uk}</div></div>
      </div>
    </div>
    <div>${priceTable(rel)}</div>
  </div></section>`;
}

function faqBlock(faqs) {
  return `<div class="faq">${faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</div>`;
}

function ctaBlock(title = "Not sure where to <em>start?</em>", text = "Send us a WhatsApp message with your situation. We'll do a free case check and tell you exactly what you need, before you pay anything.", rel = "") {
  return `<section class="cta">${photo(rel, "london", "cta-bg")}<div class="wrap">
    <div><span class="kicker" style="color:var(--gold)">Free case check</span><h2>${title}</h2><p>${esc(text)}</p></div>
    <div class="actions">
      <a class="pill pill-gold pill-lg" href="${wa("Hello Shajees, I would like a free case check.")}" target="_blank" rel="noopener">${icon("whatsapp")} WhatsApp us ${up}</a>
      <a class="pill pill-outline pill-lg" href="${tel(site.phoneUK)}">Call ${site.phoneUK}</a>
    </div>
  </div></section>`;
}

const whyItems = [
  ["zap", "Quick, secure & stress-free", "Most applications are prepared within 24–48 hours, with clear updates at every step."],
  ["star", "Trusted support", "Indian families across the UK rely on us for passports, OCI and visas."],
  ["headset", "Personalised assistance", "Talk to a real person on WhatsApp or phone, with a free case check before you pay."],
  ["lock", "Your data is safe", "ICO registered and UK GDPR compliant. Documents are handled securely and never shared."],
];

const pageHero = (crumbs, inner, side = "") => `<section class="hero page-hero${side ? "" : " solo"}">
  <div class="hero-shapes" aria-hidden="true"><span class="plane p1"></span><span class="ring"></span></div>
  <div class="wrap"><div><div class="crumbs">${crumbs}</div>${inner}</div>${side}</div>
</section>`;

// ---------- Pages ----------
function homePage() {
  const featured = ["indian-passport-renewal", "newborn-indian-passport", "indian-birth-registration", "indian-pcc", "ilr-application", "fresh-oci"]
    .map((slug) => services.find((s) => s.slug === slug))
    .filter(Boolean);
  const generalFaqs = [
    ["Are official government fees included in your price?", "No. Our fees cover application preparation, document checks and support. Government, VFS, Home Office and other official fees are paid separately, and we tell you the exact amounts up front."],
    ["Do I need to visit your London office?", "No. Most of our clients are handled fully remotely over WhatsApp, phone and email. You are welcome to visit our Central London office at Great Portland Street by appointment."],
    ["Which parts of the UK do you cover?", "We help clients across England, Scotland, Wales and Northern Ireland. Your appointment will be at the VFS or visa centre nearest to you."],
    ["How do I get started?", "Send us a WhatsApp message on " + site.phoneUK + " with a short description of what you need. We'll do a free case check and send you a document checklist."],
    ["Are you affiliated with the Indian High Commission or VFS?", "No. We are an independent, private assistance service. Decisions are made solely by the relevant authorities."],
  ];
  const svc = (slug, label) => `<a href="services/${slug}.html">${label}</a>`;

  const body = `
<section class="hero">
  <div class="hero-shapes" aria-hidden="true"><span class="plane p1"></span><span class="plane p2"></span><span class="ring"></span><span class="rule"></span></div>
  <div class="wrap">
    <div class="hero-side">
      <p>Trusted passport assistance for Indians in the UK: ${svc("indian-passport-renewal", "Indian passports")}, ${svc("fresh-oci", "OCI")}, ${svc("indian-birth-registration", "birth registration")}, ${svc("ilr-application", "ILR")}, ${svc("british-citizenship-child", "British citizenship")} and ${svc("adult-visa-application", "visas")}, prepared right first time.</p>
    </div>
    <div class="hero-statement">
      <h1>Passport &amp; immigration services <em>in the UK</em></h1>
      <div class="hero-actions">
        <a class="pill pill-light" href="services.html">View all services ${up}</a>
        <a class="pill pill-outline" href="${wa("Hello Shajees, I would like a free case check.")}" target="_blank" rel="noopener">Free case check ${up}</a>
      </div>
    </div>
    <div class="hero-meta">
      <span>${icon("checkCircle")} ICO / GDPR certified</span>
      <span>${icon("pin")} Central London office</span>
      <span>${icon("clock")} 24–48h preparation</span>
    </div>
  </div>
  <div class="hero-band"><div class="wrap">
    <div><h2>Popular services</h2><p>Transparent, fixed service fees.</p><a class="pill pill-outline" href="services.html#pricing">Full price list ${up}</a></div>
    <ul class="band-list">${featured.map((s) => `<li><a href="services/${s.slug}.html"><span>${esc(shortName(s))}</span><strong>${priceLabel(s)}</strong></a></li>`).join("")}</ul>
  </div></div>
</section>

<section class="section" id="why"><div class="wrap">
  <div class="why-head">
    <div>
      <span class="kicker">Why Shajees · ${esc(site.tagline)}</span>
      <p class="statement">One trusted team for Indian families in the UK, from your newborn's <em>first passport</em> to settlement and <em>British citizenship</em>.</p>
    </div>
    <figure class="photo photo-tall">${photo("", "family")}</figure>
  </div>
  <div class="pillars">${whyItems.map(([ic, t, d]) => `<div class="pillar">${icon(ic)}<h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
</div></section>

<section class="section snow" id="services"><div class="wrap">
  ${servicesBlock("", {
    kicker: "Our services",
    heading: "Everything for Indian families <em>in the UK</em>",
    lede: "From your newborn's first passport to settlement and British citizenship. Choose a service to see documents, process and fees.",
  })}
</div></section>

${processSection()}
${pricingSection("")}

<section class="section" id="faq"><div class="wrap split">
  <div class="sticky-col"><span class="kicker">FAQ</span><h2>Common questions</h2><p class="lede">Can't see your question? Message us on WhatsApp and we'll answer it directly.</p></div>
  ${faqBlock(generalFaqs)}
</div></section>

<section class="section snow"><div class="wrap split">
  <div>
    <span class="kicker">Visit us</span><h2>Easily accessible <em>Central London</em> location</h2>
    <div class="contact-list">
      <div class="contact-item">${icon("pin")}<div><strong>Office address</strong>${site.address.join(", ")}</div></div>
      <div class="contact-item">${icon("whatsapp")}<div><strong>WhatsApp / UK</strong><a href="${wa()}" target="_blank" rel="noopener">${site.phoneUK}</a></div></div>
      <div class="contact-item">${icon("phone")}<div><strong>India</strong><a href="${tel(site.phoneINRaw)}">${site.phoneIN}</a></div></div>
    </div>
  </div>
  ${mapBlock()}
</div></section>
${ctaBlock()}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.name,
    legalName: site.legalName,
    url: site.url,
    telephone: site.phoneUK,
    address: { "@type": "PostalAddress", streetAddress: "5th Floor, 167-169 Great Portland St", addressLocality: "London", postalCode: "W1W 5PF", addressCountry: "GB" },
    areaServed: "GB",
    sameAs: Object.values(site.social),
    makesOffer: services.filter((s) => s.price).map((s) => ({ "@type": "Offer", name: s.name, price: s.price, priceCurrency: "GBP" })),
  };

  return layout({
    title: `${site.name} | Indian Passport, OCI & UK Immigration Services in London`,
    description: "Trusted passport and immigration assistance for Indians in the UK: Indian passport renewal, newborn passport, birth registration, OCI, PCC, ILR, British citizenship and visas.",
    body,
    active: "home",
    schema,
  });
}

function servicesPage() {
  const body = `
${pageHero(`<a href="${HOME}">Home</a> / Services`, `<h1>All services &amp; <em>prices</em></h1><p class="lede">${services.length} services for Indian families and professionals in the UK, with fixed, transparent fees.</p>`)}
<div class="photo-band">${photo("", "consult", "", false)}</div>
<section class="section"><div class="wrap">
  ${servicesBlock("", {
    kicker: "Services",
    heading: "Choose your <em>service</em>",
    lede: "Filter by category, then open a service to see who it's for, the documents you'll need and what our fee covers.",
  })}
</div></section>
${pricingSection("")}
${ctaBlock()}`;
  return layout({
    title: `Services & Prices | ${site.name}`,
    description: "Full list of passport, OCI, PAN, PCC, ILR, visa and British citizenship services with fixed fees.",
    body,
    active: "pricing",
  });
}

function servicePage(s) {
  const rel = "../";
  const related = services.filter((x) => x.slug !== s.slug && x.category === s.category).concat(services.filter((x) => x.category !== s.category)).slice(0, 3);
  const waText = `Hello Shajees, I need help with: ${s.name}.`;

  const priceBlock =
    s.price == null
      ? `<div class="amount req">Price on request</div><p class="lede" style="margin:8px 0 0">Message us for a fixed quote for your case.</p>`
      : `<div class="amount">£${s.price} <small>${esc(s.unit)}</small></div>${s.priceAlt ? `<ul class="tiers">${s.priceAlt.map(([l, p]) => `<li><span>${esc(l)}</span><strong>£${p}</strong></li>`).join("")}</ul>` : ""}`;

  const notes = [
    "Our fee covers application preparation and support. Official government, VFS, Home Office or other authority fees are paid separately.",
    "Processing times are set by the relevant authority and may change without notice.",
    `${site.name} is a private assistance service and is not affiliated with any government body or VFS Global. All decisions rest with the authorities.`,
  ];

  const card = `<aside class="price-card">
    <p class="label">Our service fee</p>
    ${priceBlock}
    <ul class="facts">
      <li>${icon("clock")}<span>${esc(s.turnaround)}</span></li>
      <li>${icon("checkCircle")}<span>Free case check before you pay</span></li>
      <li>${icon("info")}<span>Official fees paid separately</span></li>
    </ul>
    <div class="btns">
      <a class="pill pill-wa pill-lg pill-block" href="${wa(waText)}" target="_blank" rel="noopener">${icon("whatsapp")} Start on WhatsApp</a>
      <a class="pill pill-outline pill-lg pill-block" href="${rel}contact.html?service=${encodeURIComponent(s.name)}">Send an enquiry ${up}</a>
    </div>
    <p class="note">ICO registered · UK GDPR compliant</p>
  </aside>`;

  const body = `
${pageHero(
  `<a href="${rel}${HOME}">Home</a> / <a href="${rel}services.html">Services</a> / ${esc(catName(s.category))}`,
  `<h1>${esc(s.name)}</h1><p class="lede">${esc(s.intro)}</p><ul class="ticks">${s.highlights.map((h) => `<li>${icon("checkCircle")}${esc(h)}</li>`).join("")}</ul>`,
  card
)}
<div class="photo-band">${photo(rel, CATEGORY_PHOTO[s.category], "", false)}</div>

<section class="section"><div class="wrap">
  <span class="kicker">Who it's for</span><h2>Is this service <em>right for you?</em></h2>
  <div class="who-grid">${s.whoFor.map(([t, d]) => `<div class="who"><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`).join("")}</div>
</div></section>

<section class="section snow"><div class="wrap two-col">
  <div>
    <span class="kicker">Documents</span><h2>What you'll typically need</h2>
    <p class="lede">Every case is different. After the free case check we send you a personalised checklist.</p>
    <ul class="checklist">${s.docs.map((d) => `<li>${icon("document")}<span>${esc(d)}</span></li>`).join("")}</ul>
  </div>
  <div>
    <span class="kicker">What's included</span><h2>What your fee covers</h2>
    <p class="lede">Everything needed to get your application submitted correctly.</p>
    <ul class="checklist">${s.includes.map((d) => `<li>${icon("checkCircle")}<span>${esc(d)}</span></li>`).join("")}</ul>
  </div>
</div></section>

${processSection("What happens next", "The same clear five steps for every application.", rel)}

<section class="section snow"><div class="wrap split">
  <div class="sticky-col"><span class="kicker">FAQ</span><h2>Common questions</h2></div>
  <div>
    ${faqBlock(s.faqs)}
    <div class="notes"><h3>Important notes</h3><ul>${notes.map((n) => `<li>${esc(n)}</li>`).join("")}</ul></div>
  </div>
</div></section>

<section class="section"><div class="wrap split">
  <div><span class="kicker">Related</span><h2>Related services</h2></div>
  <ul class="svc-list">${related.map((r) => serviceRow(r, rel)).join("")}</ul>
</div></section>
${ctaBlock("Ready to start your <em>" + esc(shortName(s)) + "?</em>", "Send your details on WhatsApp for a free case check. We'll confirm your checklist and our fee before you pay anything.", rel)}`;

  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Service",
      name: s.name,
      description: s.intro,
      provider: { "@type": "ProfessionalService", name: site.name, telephone: site.phoneUK },
      areaServed: "GB",
      ...(s.price ? { offers: { "@type": "Offer", price: s.price, priceCurrency: "GBP" } } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: s.faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];

  return layout({
    title: `${s.name} in the UK${s.price ? " – £" + s.price : ""} | ${site.name}`,
    description: `${s.short} ${s.price ? "Fixed fee £" + s.price + " " + s.unit + "." : ""} Free case check on WhatsApp.`,
    rel,
    body,
    schema,
  });
}

function contactPage() {
  const body = `
${pageHero(`<a href="${HOME}">Home</a> / Contact`, `<h1>Talk to <em>our team</em></h1><p class="lede">Free case check before you pay. The fastest way to reach us is WhatsApp.</p>`)}
<section class="section snow"><div class="wrap split">
  <div>
    <span class="kicker">Get in touch</span><h2>We reply on WhatsApp</h2>
    <div class="contact-list">
      <div class="contact-item">${icon("whatsapp")}<div><strong>WhatsApp &amp; UK phone</strong><a href="${wa()}" target="_blank" rel="noopener">${site.phoneUK}</a></div></div>
      <div class="contact-item">${icon("phone")}<div><strong>India phone</strong><a href="${tel(site.phoneINRaw)}">${site.phoneIN}</a></div></div>
      ${site.email ? `<div class="contact-item">${icon("mail")}<div><strong>Email</strong><a href="mailto:${site.email}">${site.email}</a></div></div>` : ""}
      <div class="contact-item">${icon("pin")}<div><strong>Office address · visits by appointment</strong>${site.address.join("<br>")}</div></div>
      <div class="contact-item">${icon("clock")}<div><strong>Opening hours</strong>${esc(site.hours)}</div></div>
    </div>
    <div style="margin-top:32px">${mapBlock()}</div>
  </div>
  <div class="form-card">
    <h2 style="font-size:2rem">Send an enquiry</h2>
    <p class="lede">Your message opens in WhatsApp, ready to send to our team.</p>
    <form class="form" id="enquiry">
      <div class="row">
        <label for="f-name">Full name<input id="f-name" name="name" required autocomplete="name"></label>
        <label for="f-phone">Phone<input id="f-phone" name="phone" type="tel" required autocomplete="tel"></label>
      </div>
      <label for="f-email">Email (optional)<input id="f-email" name="email" type="email" autocomplete="email"></label>
      <label for="f-service">Service
        <select id="f-service" name="service" required>
          <option value="">Choose a service…</option>
          ${categories.map((c) => `<optgroup label="${esc(c.name)}">${byCat(c.id).map((s) => `<option>${esc(s.name)}</option>`).join("")}</optgroup>`).join("")}
          <option>Other / not sure</option>
        </select>
      </label>
      <label for="f-message">Message<textarea id="f-message" name="message" rows="4" placeholder="Briefly describe your situation (e.g. passport expiry date, child's age, visa type)"></textarea></label>
      <label class="consent"><input id="f-consent" type="checkbox" required> I agree to ${esc(site.name)} using these details to respond to my enquiry, as described in the <a href="privacy.html">privacy policy</a>.</label>
      <button class="pill pill-navy pill-lg pill-block" type="submit">${icon("whatsapp")} Send via WhatsApp</button>
      <a id="enquiry-link" class="pill pill-wa pill-lg pill-block" href="#" target="_blank" rel="noopener" hidden>Your message is ready. Open WhatsApp to send it ${up}</a>
    </form>
  </div>
</div></section>`;
  return layout({
    title: `Contact | ${site.name}`,
    description: `Contact ${site.name} on WhatsApp ${site.phoneUK} or visit our Central London office at Great Portland Street.`,
    body,
    active: "contact",
  });
}

function privacyPage() {
  const body = `
${pageHero(`<a href="${HOME}">Home</a> / Privacy policy`, `<h1>Privacy <em>policy</em></h1>`)}
<section class="section"><div class="wrap prose">
  <p><strong>${esc(site.legalName)}</strong>, trading as ${esc(site.name)}, is registered with the Information Commissioner's Office (ICO) and processes personal data in line with the UK GDPR and the Data Protection Act 2018.</p>
  <h2>What we collect</h2>
  <p>Contact details, identity and immigration documents, and any other information you choose to share with us so that we can prepare your application.</p>
  <h2>How we use it</h2>
  <p>Only to respond to your enquiry and to prepare and support the application you have asked us to help with. We do not sell your data or use it for unrelated marketing.</p>
  <h2>Who we share it with</h2>
  <p>Only the authorities and service providers needed for your application (for example, the High Commission of India, VFS Global, the Home Office or HM Passport Office), and only with your instruction.</p>
  <h2>How long we keep it</h2>
  <p>We keep documents only for as long as needed to complete your application and meet legal obligations, then delete them securely.</p>
  <h2>Your rights</h2>
  <p>You can ask to access, correct or delete your data at any time by contacting us on WhatsApp ${site.phoneUK}${site.email ? " or " + site.email : ""}. You also have the right to complain to the ICO (ico.org.uk).</p>
  <p><em>This is a template. Please have it reviewed and add your ICO registration number before going live.</em></p>
</div></section>`;
  return layout({ title: `Privacy policy | ${site.name}`, description: `How ${site.name} handles your personal data.`, body });
}

// ---------- Write ----------
function write(file, html) {
  const p = path.join(OUT, file);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, html);
}

// Pages get a canonical URL (extensionless, as Cloudflare Pages serves them) so www and pages.dev copies point at the real domain.
function writePage(file, html) {
  const slug = file.replace(/(^|\/)index\.html$/, "").replace(/\.html$/, "");
  const url = `${site.url}/${slug}`;
  write(file, html.replace("</head>", `<link rel="canonical" href="${url}">\n<meta property="og:url" content="${url}">\n</head>`));
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.cpSync(path.join(__dirname, "src", "assets"), path.join(OUT, "assets"), { recursive: true });
writePage(HOME, homePage());
if (ARTIFACT) {
  // claude.ai wraps the main page in its own document, so emit it without the outer tags.
  const html = homePage();
  const head = html
    .match(/<head>([\s\S]*)<\/head>/)[1]
    .replace(/<title>[\s\S]*?<\/title>/, "")
    .replace(/<meta (charset|name="viewport")[^>]*>\n?/g, "");
  const bodyHtml = html.match(/<body>([\s\S]*)<\/body>/)[1];
  write("index.html", `<title>${site.name}</title>\n${head}\n${bodyHtml}`);
}
writePage("services.html", servicesPage());
writePage("contact.html", contactPage());
writePage("privacy.html", privacyPage());
services.forEach((s) => writePage(`services/${s.slug}.html`, servicePage(s)));

// Cloudflare Pages serves pages without the .html extension.
const urls = ["", "services", "contact", "privacy", ...services.map((s) => `services/${s.slug}`)];
write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${site.url}/${u}</loc></url>`).join("\n")}\n</urlset>\n`);
// Hidden services may still be linked or indexed: send their old addresses to the services page (temporary, so they can come back).
if (!ARTIFACT && hiddenServices.length) write("_redirects", hiddenServices.map((s) => `/services/${s.slug} /services 302`).join("\n") + "\n");
write("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${site.url}/sitemap.xml\n`);

console.log(`Built ${4 + services.length} pages → ${OUT}`);
