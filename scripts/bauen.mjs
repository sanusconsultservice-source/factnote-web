/** Erzeugt alle Seiten aus texte/*.json, angaben.mjs und recht/*.json (Kopien aus der App): `node scripts/bauen.mjs`. Braucht keine Pakete. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { ADRESSE, ANBIETER, APP_NAME, STORES } from './angaben.mjs';

/** Neue Sprache: texte/<kürzel>.json, recht/<kürzel>.json und Bilder dazulegen, hier eintragen. */
const SPRACHEN = [
  'de', 'en', 'es', 'ca', 'gl', 'eu', 'fr', 'pt', 'it', 'sc', 'fur', 'co', 'ro', 'la', 'eo', 'nl', 'af', 'fy', 'da', 'sv', 'nb', 'nn', 'is', 'fi',
  'et', 'lv', 'lt', 'pl', 'cs', 'sk', 'sl', 'hr', 'bs', 'sr', 'mk', 'bg', 'sq', 'el', 'hu', 'mt', 'ga', 'cy', 'tr', 'az', 'ru', 'uk', 'be', 'ka',
  'hy', 'kk', 'ky', 'uz', 'tg', 'mn', 'ar', 'he', 'fa', 'ps', 'ku', 'ckb', 'ur', 'hi', 'bn', 'as', 'ne', 'si', 'gu', 'pa', 'mr', 'or', 'ta', 'te',
  'kn', 'ml', 'th', 'lo', 'km', 'my', 'vi', 'id', 'ms', 'jv', 'fil', 'ceb', 'mg', 'sw', 'am', 'so', 'ha', 'yo', 'zu', 'sn', 'rw', 'ht', 'zh',
  'zh-Hant', 'ja', 'ko',
];
/** Kennung im HTML, wo sie vom Kürzel abweicht. */
const KENNUNG = { pt: 'pt-BR', zh: 'zh-Hans', sr: 'sr-Latn' };
const RECHTS_NACH_LINKS = ['ar', 'fa', 'ur', 'he', 'ps', 'ckb'];
/** Fraunces kann nur Latein. Dort stehen auch Überschriften in der Textschrift (siehe style.css). */
const OHNE_FRAUNCES = ['ru', 'uk', 'be', 'bg', 'mk', 'kk', 'ky', 'mn', 'tg', 'ha', 'el', 'hy', 'ka', 'am', 'he', 'ar', 'fa', 'ur', 'ps', 'ckb', 'hi', 'bn', 'as', 'ne', 'si', 'gu', 'pa', 'mr', 'or', 'ta', 'te', 'kn', 'ml', 'my', 'km', 'lo', 'th', 'zh', 'zh-Hant', 'ja', 'ko'];
const DATEI = { start: 'index.html', support: 'support.html', nutzung: 'terms.html', datenschutz: 'privacy.html', impressum: 'legal-notice.html' };
const DATEI_DE = { start: DATEI.start, support: DATEI.support, nutzung: 'nutzungsbedingungen.html', datenschutz: 'datenschutz.html', impressum: 'impressum.html' };

const lies = (pfad) => JSON.parse(readFileSync(pfad, 'utf8'));
const TEXTE = Object.fromEntries(SPRACHEN.map((s) => [s, {
  ...lies(`scripts/texte/${s}.json`),
  kennung: KENNUNG[s] ?? s,
  seiten: s === 'de' ? DATEI_DE : Object.fromEntries(Object.entries(DATEI).map(([k, v]) => [k, `${s}/${v}`])),
}]));
const h = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const seitenVon = (s) => Object.keys(TEXTE[s].seiten);
const mit = (seite) => SPRACHEN.filter((s) => TEXTE[s].seiten[seite]);
const oeffentlich = (pfad) => ADRESSE + pfad.replace(/(^|\/)index\.html$/, '$1');

/** Macht Adressen im Text antippbar. rtl: Zeilen ohne arabische oder hebräische Schrift behalten ihre Richtung, sonst stünde die Postleitzahl hinter dem Ort. */
const LINKS = ['apple.com/legal/privacy', 'policies.google.com/privacy', 'docs.github.com/site-policy'];
const verlinkt = (s, rtl = false) => {
  let t = h(s).replaceAll(ANBIETER.email, `<a dir="ltr" href="mailto:${ANBIETER.email}">${ANBIETER.email}</a>`);
  t = t.replaceAll(ANBIETER.telefon, `<a dir="ltr" href="tel:${ANBIETER.telefon.replace(/ /g, '')}">${ANBIETER.telefon}</a>`);
  for (const l of LINKS) t = t.replaceAll(l, `<a dir="ltr" href="https://${l}" rel="noopener">${l}</a>`);
  return t.split('\n').map((z) => (rtl && !/[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(z) ? `<bdi dir="ltr">${z}</bdi>` : z)).join('<br>');
};

const SYMBOLE = {
  wohnung: '<path d="M4 11l8-7 8 7v9H4z"/><path d="M10 20v-6h4v6"/>',
  fahrzeug: '<path d="M3.5 16.5v-4l2-5.5h13l2 5.5v4zM3.5 12.5h17"/><circle cx="7.5" cy="17" r="2"/><circle cx="16.5" cy="17" r="2"/>',
  schaden: '<path d="M12 3.5s6 6.4 6 10.7a6 6 0 0 1-12 0C6 9.9 12 3.5 12 3.5z"/><path d="M9.3 14.5a2.8 2.8 0 0 0 2.7 2.7"/>',
};

/** Nummer der App aus dem Link zum App Store. Damit zeigt Safari auf dem iPhone oben den Hinweis zur App. */
const appNummer = STORES.apple.match(/\/id(\d+)/)?.[1];

const rahmen = (sprache, seite, inhalt) => {
  const t = TEXTE[sprache];
  const w = sprache === 'de' ? '' : '../';
  const link = (s, ziel = sprache) => w + TEXTE[ziel].seiten[s];
  const { titel, beschreibung } = t[seite];
  const adresse = oeffentlich(t.seiten[seite]);
  return `<!DOCTYPE html>
<html lang="${t.kennung}"${RECHTS_NACH_LINKS.includes(sprache) ? ' dir="rtl"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${h(titel)}</title>
<meta name="description" content="${h(beschreibung)}">
<link rel="canonical" href="${adresse}">
${mit(seite).map((s) => `<link rel="alternate" hreflang="${TEXTE[s].kennung}" href="${oeffentlich(TEXTE[s].seiten[seite])}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${oeffentlich((TEXTE.en.seiten[seite] ? TEXTE.en : TEXTE.de).seiten[seite])}">
<link rel="icon" href="${w}favicon.ico" sizes="any">
<link rel="icon" type="image/png" sizes="32x32" href="${w}img/icon-32.png">
<link rel="apple-touch-icon" href="${w}img/apple-touch-icon.png">
<meta name="theme-color" content="#17365d">
${appNummer ? `<meta name="apple-itunes-app" content="app-id=${appNummer}">\n` : ''}<meta property="og:type" content="website">
<meta property="og:site_name" content="${APP_NAME}">
<meta property="og:title" content="${h(titel)}">
<meta property="og:description" content="${h(beschreibung)}">
<meta property="og:url" content="${adresse}">
<meta property="og:image" content="${ADRESSE}img/vorschau-${sprache}.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="${t.ort}">
<meta name="twitter:card" content="summary_large_image">
${OHNE_FRAUNCES.includes(sprache) ? '' : `<link rel="preload" href="${w}schriften/fraunces.woff2" as="font" type="font/woff2" crossorigin>\n`}<link rel="stylesheet" href="${w}style.css">
</head>
<body>
<a class="sprung" href="#inhalt">${t.zumInhalt}</a>
<header>
  <div class="breite kopf">
    <a class="marke" href="${link('start')}"><img src="${w}img/zeichen-weiss.svg" alt="" width="42" height="42"><span><strong>${APP_NAME}</strong><small>${t.untertitel}</small></span></a>
    <nav aria-label="${t.menue}">
      ${seitenVon(sprache).map((s) => `<a href="${link(s)}"${s === seite ? ' aria-current="page"' : ''}>${t.nav[s]}</a>`).join('\n      ')}
    </nav>
    <details class="sprachen">
      <summary aria-label="${t.sprache}: ${t.name}">${t.name}</summary>
      <ul>
        ${SPRACHEN.map((s) => `<li><a href="${link(TEXTE[s].seiten[seite] ? seite : 'start', s)}" lang="${TEXTE[s].kennung}" hreflang="${TEXTE[s].kennung}"${s === sprache ? ' aria-current="true"' : ''}><bdi>${TEXTE[s].name}</bdi></a></li>`).join('\n        ')}
      </ul>
    </details>
  </div>
</header>
<main id="inhalt"${seite === 'start' ? '' : ' class="breite schmal"'}>
${inhalt(t, w, link, sprache)}
</main>
<footer>
  <div class="breite fuss">
    <span>© ${new Date().getFullYear()} ${ANBIETER.firma}</span>
    ${seitenVon(sprache).slice(1).map((s) => `<a href="${link(s)}">${t.nav[s]}</a>`).join('\n    ')}
  </div>
</footer>
</body>
</html>
`;
};

const stores = (t) => {
  const { apple, google } = STORES;
  if (!apple && !google) return `<p class="geraete">${t.start.geraete}</p>`;
  return `<p class="stores">${apple && `<a href="${apple}" rel="noopener">${t.storeApple}</a>`}${google && `<a href="${google}" rel="noopener">${t.storeGoogle}</a>`}</p>`;
};

const bild = (t, w, sprache, id, art = 'loading="lazy"') =>
  `<img class="schirm" src="${w}img/screens/${sprache}-${id}.jpg" alt="${h(t.start.bilder[id])}" width="585" height="1266" decoding="async" ${art}>`;

/** Name, Rolle und Motivation des Gründers. Aufbau wie auf der Support-Seite von Posmova. */
const gruender = (t, w, kontakt = '') => `<div class="gruender">
  <img src="${w}img/jan-lukas-maushagen.jpg" alt="${ANBIETER.inhaber}" width="480" height="600" loading="lazy">
  <div>
    <p class="name">${ANBIETER.inhaber}</p>
    <p class="klein">${t.support.rolle}</p>
    <blockquote>${t.support.motivation}</blockquote>${kontakt}
  </div>
</div>`;

const start = (t, w, link, sprache) => {
  const s = t.start;
  return `<section class="auftakt">
  <div class="breite">
    <div class="ansage">
      <h1>${s.h1}</h1>
      <p class="lead">${s.lead}</p>
      <p class="preiszeile">${s.preisZeile} <span>${s.preisOrt}</span></p>
      ${stores(t)}
    </div>
    <div class="buehne">
      <img class="seite" src="${w}img/screens/${sprache}-seite.jpg" alt="${h(s.bilder.seite)}" width="900" height="1273" fetchpriority="high">
      ${bild(t, w, sprache, 'punkt', 'fetchpriority="high"')}
    </div>
  </div>
</section>

<section class="breite">
  <h2>${s.wegTitel}</h2>
  <ol class="weg">
    ${s.weg.map(([titel, text], i) => `<li>${bild(t, w, sprache, ['raum', 'unterschrift', 'bericht'][i])}<h3>${titel}</h3><p>${text}</p></li>`).join('\n    ')}
  </ol>
  <p class="klein">${s.bilderHinweis}</p>
</section>

<section class="breite">
  <h2>${s.vorlagenTitel}</h2>
  <div class="vorlagen">
    ${s.vorlagen.map(([id, titel, text]) => `<div><svg viewBox="0 0 24 24" aria-hidden="true">${SYMBOLE[id]}</svg><h3>${titel}</h3><p>${text}</p></div>`).join('\n    ')}
  </div>
</section>

<section class="vergleich">
  <div class="breite">
    <div>
      <h2>${s.vergleichTitel}</h2>
      <p>${s.vergleichText}</p>
    </div>
    <div class="fenster">${bild(t, w, sprache, 'vergleich')}</div>
  </div>
</section>

<section class="breite">
  <h2>${s.kannTitel}</h2>
  <dl class="kann">
    ${s.kann.map(([titel, text]) => `<div><dt>${titel}</dt><dd>${text}</dd></div>`).join('\n    ')}
  </dl>
</section>

<section class="breite" id="preis">
  <h2>${s.preis.titel}</h2>
  <div class="preise">
    ${s.preis.karten.map(([name, betrag, punkte]) => `<div><h3>${name}</h3><p class="betrag">${betrag}</p><ul>${punkte.map((x) => `<li>${x}</li>`).join('')}</ul></div>`).join('\n    ')}
  </div>
  <p class="klein">${s.preis.hinweis}</p>
</section>

<section class="daten">
  <div class="breite">
    <h2>${s.datenTitel}</h2>
    <p>${s.datenText}</p>
    <p><a href="${link('datenschutz')}">${s.datenLink}</a></p>
  </div>
</section>

<section class="breite" id="gruender">
  <h2>${s.gruenderTitel}</h2>
  ${gruender(t, w)}
  <p class="mehr"><a href="${link('support')}">${s.mehr}</a></p>
</section>`;
};

/** Ziele der Sprunglinks oben auf der Support-Seite, nach Gruppe und Frage. Diese Fragen sind schon geöffnet. */
const ZIELE = { '1,1': 'sicherung', '3,0': 'kauf' };

const support = (t, w) => {
  const s = t.support;
  const kontakt = `
    <p id="kontakt">${s.email}: ${verlinkt(ANBIETER.email)}<br>${s.telefon}: ${verlinkt(ANBIETER.telefon)}</p>
    <address><bdi dir="ltr">${ANBIETER.strasse}, ${ANBIETER.ort}</bdi><br>${s.land}</address>`;
  return `<h1>${s.h1}</h1>
<p class="lead">${s.lead}</p>
<p class="hilfe"><span>${s.sprung.titel}</span>${['kauf', 'sicherung', 'kontakt'].map((x) => `<a href="#${x}">${s.sprung[x]}</a>`).join(' ')}</p>
${gruender(t, w, kontakt)}
<p class="klein">${s.hinweis}</p>
<h2>${s.faqTitel}</h2>
${s.faq.map(([gruppe, fragen], g) => `<h3>${gruppe}</h3>\n<div class="fragen">${fragen.map(([f, a], i) => `<details${ZIELE[[g, i]] ? ` id="${ZIELE[[g, i]]}" open` : g + i === 0 ? ' open' : ''}><summary>${f}</summary><p>${h(a)}</p></details>`).join('\n')}</div>`).join('\n')}`;
};

const einsetzen = (s) => s.replace(/\{(\w+)\}/g, (ganz, k) => ({ app: APP_NAME, name: APP_NAME, ...ANBIETER })[k] ?? ganz);

/** Rechtstext aus der App, dazu der Abschnitt über die Website vor dem letzten Abschnitt (Stand). */
const recht = (id, zusatz) => (t, w, link, sprache) => {
  const abschnitte = lies(`recht/${sprache}.json`)[id];
  const alle = zusatz ? [...abschnitte.slice(0, -1), t[zusatz], abschnitte.at(-1)] : abschnitte;
  return `<h1>${t[id].h1}</h1>
<p class="lead">${t[id].lead}</p>
${alle.map(({ titel, absaetze }) => `<h2>${h(einsetzen(titel))}</h2>\n${absaetze.map((a) => `<p>${verlinkt(einsetzen(a), RECHTS_NACH_LINKS.includes(sprache))}</p>`).join('\n')}`).join('\n')}`;
};

const INHALT = { start, support, nutzung: recht('nutzung'), datenschutz: recht('datenschutz', 'webDatenschutz'), impressum: recht('impressum', 'webImpressum') };

for (const sprache of SPRACHEN) {
  if (sprache !== 'de') mkdirSync(sprache, { recursive: true });
  for (const seite of seitenVon(sprache)) writeFileSync(TEXTE[sprache].seiten[seite], rahmen(sprache, seite, INHALT[seite]));
}

// GitHub zeigt 404.html auch für tiefere Pfade, deshalb hier volle Adressen.
writeFileSync('404.html', `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${TEXTE.de.fehlt.titel}</title>
<link rel="stylesheet" href="${ADRESSE}style.css">
</head>
<body>
<main class="breite schmal">
<h1>404</h1>
${SPRACHEN.map((s) => `<section lang="${TEXTE[s].kennung}"${RECHTS_NACH_LINKS.includes(s) ? ' dir="rtl"' : ''}><h2>${TEXTE[s].fehlt.titel}</h2><p>${TEXTE[s].fehlt.text} <a href="${oeffentlich(TEXTE[s].seiten.start)}">${TEXTE[s].fehlt.link}</a></p></section>`).join('\n')}
</main>
</body>
</html>
`);
writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${SPRACHEN.flatMap((s) => seitenVon(s).map((x) => `<url><loc>${oeffentlich(TEXTE[s].seiten[x])}</loc></url>`)).join('\n')}
</urlset>
`);
