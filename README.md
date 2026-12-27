# Your Secret Scent

واجهة متجر عطور بالعربي والإنجليزي. صفحة ثابتة، من غير خطوة بناء ولا مكتبات تتحمّل.

**الموقع:** https://seif-cyber.github.io/Your-Secret-Scent-E-commerce/

## التعديل

| عايز تغيّر | الملف |
| --- | --- |
| رقم الواتساب والأحجام والأسعار | `data/config.js` |
| العطور وأسماءها وأقسامها | `data/products.js` |
| مواعيد المواسم ونصوصها | `data/seasons.js` |
| لون خلفية كل عطر وصورته | `looks.js` |
| الشكل | `prototype.css` |
| الحركة والتفاعل | `prototype.js` |
| صورة المشاركة على واتساب | `img/share.jpg` (1200×630) |

عطر جديد محتاج سطر في `data/products.js`، وسطر بنفس الـ id في `looks.js`، وصورة في `img/p/<id>.webp` بمقاس 600×800.

## روابط مفيدة

- قسم معين: `#women` أو `#men` أو `#unisex`
- تجربة موسم: `?season=christmas` أو `?season=newyear` أو `?season=off`
- الإنجليزي: `?lang=en`

## التشغيل على جهازك

```
python -m http.server 8000
```

وافتح http://localhost:8000

لو لينك الموقع اتغير، عدّل `og:url` و`og:image` في `index.html` عشان صورة واتساب تفضل تظهر.
