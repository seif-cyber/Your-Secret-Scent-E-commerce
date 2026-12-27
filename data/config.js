/**
 * =============================================================================
 * Your Secret Scent — Central Store Configuration
 * =============================================================================
 * Edit this file to update your brand contact details, WhatsApp ordering
 * number, currency, social media handles, and top announcement bar messages.
 *
 * IMPORTANT: Never hardcode the WhatsApp number in other files. All WhatsApp
 * links and checkout flows read directly from YSS_CONFIG.whatsappNumber.
 */

window.YSS_CONFIG = {
  brandName: {
    en: 'Your Secret Scent',
    ar: 'يور سيكرت سنت',
  },

  brandTagline: {
    en: 'PARFUMS',
    ar: 'عطور فاخرة',
  },

  /**
   * WhatsApp Business number in international format WITHOUT "+", spaces, or dashes.
   */
  whatsappNumber: '201015285830',

  displayPhone: '+20 101 528 5830',
  email: 'hello@yoursecretscent.com',
  location: {
    en: 'Cairo, Egypt — Delivery Available Nationwide',
    ar: 'القاهرة، مصر — التوصيل متاح لجميع المحافظات',
  },
  workingHours: {
    en: 'Daily: 10:00 AM – 10:00 PM',
    ar: 'يومياً: 10:00 صباحاً – 10:00 مساءً',
  },

  currency: {
    code: 'EGP',
    label: {
      en: 'EGP',
      ar: 'ج.م',
    },
  },

  /**
   * Centralized bottle size & pricing tiers (inherited by all 43 perfumes).
   * Edit a price here to update the entire storefront, cart, and WhatsApp orders.
   */
  sizeOptions: [
    { id: '30ml', label: '30 ml', price: 300 },
    { id: '50ml', label: '50 ml', price: 300, default: true },
    // { id: '100ml', label: '100 ml', price: 450 }, // Uncomment & set price whenever 100 ml is added
    { id: '200ml', label: '200 ml', price: 600 },
  ],

  /**
   * "New Arrival" badge on products marked `badge: 'new'` in js/products.js.
   * Off because 40 of 43 perfumes are marked new, which makes the badge meaningless.
   * Turn on after marking only the genuinely recent arrivals.
   */
  showNewBadge: false,

  social: {
    instagram: 'https://instagram.com/yoursecretscent',
    facebook: 'https://facebook.com/yoursecretscent',
    tiktok: 'https://tiktok.com/@yoursecretscent',
  },

  /**
   * Organized brand assets inside ./img/brand/
   */
  assets: {
    logoTransparent: 'img/brand/logo-transparent.png',
    logoCream: 'img/brand/logo-cream.jpg',
    monogram: 'img/brand/monogram.jpg',
  },

  announcements: [
    {
      en: 'Curated Luxury Fragrances — Order Directly via WhatsApp',
      ar: 'مجموعة مختارة من العطور الفاخرة — اطلب الآن مباشرة عبر واتساب',
    },
    {
      en: 'New Arrivals Now Available — Discover Women’s & Men’s Collections',
      ar: 'وصلتنا إصدارات جديدة — استكشف مجموعتي الحريمي والرجالي',
    },
    {
      en: 'Personal Scent Assistance Available Daily on WhatsApp',
      ar: 'خدمة المساعدة الشخصية لاختيار عطرك متاحة يومياً عبر واتساب',
    },
  ],

  storageKeys: {
    cart: 'yss_cart_v1',
    wishlist: 'yss_wishlist_v1',
    lang: 'yss_lang_v1',
  },

  defaultLang: 'en',
};
