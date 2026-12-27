/**
 * =============================================================================
 * Your Secret Scent — Seasons Calendar
 * =============================================================================
 * The storefront dresses itself for each season automatically, by Cairo date.
 *
 * Dates (both ends included):
 *   'MM-DD'       repeats every year (a range may cross New Year: 12-01 -> 01-07)
 *   'YYYY-MM-DD'  one specific year — for seasons that move, such as Ramadan and
 *                 the Eids. Add the new dates every year. Hijri dates below are
 *                 calculated and can shift by a day: adjust after the sighting.
 *
 * If two seasons overlap, the higher `priority` wins.
 * `ready: false` means the date is recorded but its design is not built yet, so
 * the store keeps its normal look.
 *
 * Preview without waiting for the date:
 *   index.html?season=christmas          a season
 *   index.html?season=newyear            a moment inside a season
 *   index.html?season=off                the normal look
 *   index.html?season-date=2027-01-05    the store as it will be on that day
 */

window.YSS_SEASONS = [
  {
    id: 'christmas',
    from: '12-01',
    to: '01-07',
    priority: 1,
    ready: true,
    eyebrow: { en: 'THE GIFTING SEASON', ar: 'موسم الهدايا' },
    announcements: [
      {
        en: 'The gifting season is here — tell us who it’s for and we’ll help you choose',
        ar: 'موسم الهدايا بدأ — أخبرنا لمن الهدية ونساعدك في الاختيار',
      },
    ],
    picksTitle: { en: 'Christmas Gift Picks', ar: 'هدايا الكريسماس' },
    picksSubtitle: {
      en: 'For her, for him, and for the one who is hard to buy for.',
      ar: 'لها، وله، ولمن يصعب اختيار هديته.',
    },
    // Product ids from js/products.js
    picks: [
      'jpg-la-belle-le-parfum',
      'armani-stronger-with-you-intensely',
      'ibraq-athaq',
      'gucci-flora-gardenia-intense',
    ],
    // A moment overrides the season's own texts and look on its days
    moments: [
      {
        id: 'newyear',
        from: '12-31',
        to: '01-01',
        eyebrow: { en: 'HAPPY NEW YEAR {year}', ar: 'كل عام وأنتم بخير {year}' },
        announcements: [
          {
            en: 'Happy New Year — begin {year} with a scent that is yours',
            ar: 'كل عام وأنتم بخير — ابدأ {year} بعطر يشبهك',
          },
        ],
        picksTitle: { en: 'New Year Gift Picks', ar: 'هدايا رأس السنة' },
      },
      {
        id: 'eastern-christmas',
        from: '01-02',
        to: '01-07',
        announcements: [
          {
            en: 'Merry Christmas to everyone celebrating on 7 January',
            ar: 'عيد ميلاد مجيد لكل المحتفلين يوم 7 يناير',
          },
        ],
      },
    ],
  },

  // --- Dates recorded, design still to come ----------------------------------
  { id: 'ramadan', from: '2027-02-08', to: '2027-03-08', priority: 5, ready: false },
  { id: 'eid-al-fitr', from: '2027-03-09', to: '2027-03-12', priority: 6, ready: false },
  { id: 'mothers-day', from: '03-14', to: '03-21', priority: 2, ready: false },
  { id: 'sham-el-nessim', from: '2027-05-03', to: '2027-05-03', priority: 2, ready: false },
  { id: 'eid-al-adha', from: '2027-05-16', to: '2027-05-19', priority: 6, ready: false },
  { id: 'egyptian-love-day', from: '11-01', to: '11-04', priority: 2, ready: false },
  { id: 'white-friday', from: '2027-11-22', to: '2027-11-26', priority: 2, ready: false },
];

window.YSS_Season = (function () {
  'use strict';

  function cairoToday() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'Africa/Cairo',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
      }).formatToParts(new Date());
      const get = (type) => parts.find((p) => p.type === type).value;
      return `${get('year')}-${get('month')}-${get('day')}`;
    } catch {
      const d = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
  }

  function isWithin(range, today) {
    if (range.from.length === 10) return today >= range.from && today <= range.to;
    const day = today.slice(5);
    return range.from <= range.to
      ? day >= range.from && day <= range.to
      : day >= range.from || day <= range.to;
  }

  // Replaces {year} with the year being celebrated (next year while in December)
  function fillYear(value, year) {
    if (typeof value === 'string') return value.replace(/\{year\}/g, year);
    if (Array.isArray(value)) return value.map((v) => fillYear(v, year));
    if (value && typeof value === 'object') {
      return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, fillYear(v, year)]));
    }
    return value;
  }

  function build(season, moment, today) {
    const year = Number(today.slice(0, 4)) + (today.slice(5, 7) === '12' ? 1 : 0);
    const merged = { ...season, ...(moment || {}), id: season.id, moment: moment ? moment.id : '' };
    return fillYear(merged, String(year));
  }

  function resolve(today, forcedId) {
    const seasons = window.YSS_SEASONS.filter((s) => s.ready);
    if (forcedId) {
      for (const season of seasons) {
        if (season.id === forcedId) return build(season, null, today);
        const moment = (season.moments || []).find((m) => m.id === forcedId);
        if (moment) return build(season, moment, today);
      }
      return null;
    }
    // An unfinished season still outranks a finished one it overlaps
    const active = window.YSS_SEASONS.filter((s) => isWithin(s, today)).sort(
      (a, b) => b.priority - a.priority
    )[0];
    if (!active || !active.ready) return null;
    const moment = (active.moments || []).find((m) => isWithin(m, today));
    return build(active, moment, today);
  }

  const params = new URLSearchParams(window.location.search);
  const dateParam = params.get('season-date') || '';
  const today = /^\d{4}-\d{2}-\d{2}$/.test(dateParam) ? dateParam : cairoToday();
  const current = resolve(today, params.get('season'));

  if (current) {
    document.documentElement.dataset.season = current.id;
    if (current.moment) document.documentElement.dataset.seasonMoment = current.moment;
  }

  return { current, resolve };
})();
