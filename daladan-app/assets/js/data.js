/* data.js - mock data of Daladan: DEMO.data.  Plain data, no DOM.  Photos: file names inside assets/img/products/ (use DEMO.data.img()).
 * Texts are copied from the Figma frames (typographic apostrophes U+2019 and U+02BB are kept on purpose).  Personal data are placeholders. */
window.DEMO = window.DEMO || {};
(function (D) {
  'use strict';
  var DESC = 'Poliz ekinlari - oziq-ovqat, yem-xashak va texnika maqsadlarida ekiladigan, palak otib oʻsadigan madaniy ekinlar guruhi. Ayrim olimlar Poliz ekinlariga faqat tarvuz, kovun va qovoqnn kiritadilar; chirmashib yoki yerda yotib usadi.';
  var FAQ_A = 'Kartoshka dunyoning turli mintaqalarida etishtiriladi, ularning eng yirik ishlab chiqaruvchilari Xitoy, Hindiston, Rossiya va AQShdir. Ular odatda bahorda ekilgan va kuzda yig\'ib olinadi. Kartoshka moslashuvchanligi bilan mashhur va uni turli iqlim va tuproq turlarida etishtirish mumkin.';

  /* product defaults = the values shown on every card of the design */
  function P(o) {
    var p = { cat: 'sabzavot', unit: 'kg', weight: '3.5 tonna', stock: '3,2 tonna', date: '23.12.2023', views: 234, desc: DESC, long: DESC + ' ' + DESC + ' ' + DESC, feed: true };
    for (var k in o) p[k] = o[k];
    if (!p.photos) p.photos = [p.photo];
    return p;
  }
  var products = [
    /* 1-9: the cards of the home / product frames (1 = the product page of the design) */
    P({ id: 1, title: 'Kartoshka Aqrab navi', section: 'Kartoshka', price: 3000, region: 'Qashqadaryo', district: 'Yakkabog’', photo: 'potato.jpg', photos: ['potato-hero.jpg', 'potato-pile.jpg', 'potato-baskets.jpg', 'potato-hero.jpg', 'potato-hero.jpg'] }),
    P({ id: 2, title: 'Handalak', cat: 'poliz', section: 'Qovun', price: 3000, region: 'Surxondaryo', district: 'Termiz', photo: 'melon.jpg' }),
    P({ id: 3, title: 'Piyoz', section: 'Piyoz', price: 3000, region: 'Jizzax', district: 'Zomin', photo: 'onion.jpg' }),
    P({ id: 4, title: 'Qavoq', cat: 'poliz', section: 'Qavoq', price: 3000, region: 'Samarqand', district: 'Urgut', photo: 'pumpkin.jpg' }),
    P({ id: 5, title: 'Ko’kat', section: 'Ko’kat', price: 3000, region: 'Toshkent', district: 'Chirchiq', photo: 'greens.jpg' }),
    P({ id: 6, title: 'Piyoz', section: 'Piyoz', price: 3000, region: 'Buxoro', district: 'G’ijduvon', photo: 'onion-red.jpg' }),
    P({ id: 7, title: 'Bulg’or qalampir', section: 'Bulg’or qalampir', price: 3000, region: 'Andijon', district: 'Asaka', photo: 'pepper.jpg' }),
    P({ id: 8, title: 'Tarvuz', cat: 'poliz', section: 'Tarvuz', price: 3000, region: 'Qashqadaryo', district: 'Yakkabog’', photo: 'watermelon.jpg' }),
    P({ id: 9, title: 'Qizil sabzi', section: 'Sabzi', price: 5000, priceText: '5 000 so’m', region: 'Farg’ona', district: 'Marg’ilon', photo: 'carrot.jpg' }),
    /* 10-13: the rows of favourites / my products / search results (all "Piyoz", 2 200 so'm/kg, Qashqadaryo v. Yakkabog' t.); not shown in the home grid */
    P({ id: 10, title: 'Piyoz', section: 'Piyoz', price: 2200, region: 'Qashqadaryo', district: 'Yakkabog’', photo: 'onion.jpg', feed: false }),
    P({ id: 11, title: 'Piyoz', section: 'Piyoz', price: 2200, region: 'Qashqadaryo', district: 'Yakkabog’', photo: 'potato.jpg', feed: false }),
    P({ id: 12, title: 'Piyoz', section: 'Piyoz', price: 2200, region: 'Qashqadaryo', district: 'Yakkabog’', photo: 'potato-hand.jpg', feed: false }),
    P({ id: 13, title: 'Piyoz', section: 'Piyoz', price: 2200, region: 'Qashqadaryo', district: 'Yakkabog’', photo: 'onion-red.jpg', feed: false })
  ];
  /* 14-22: more cards for the home grid (same photos, other regions / prices / dates) */
  (function () {
    var more = [['Xorazm', 'Urganch'], ['Namangan', 'Chust'], ['Navoiy', 'Zarafshon'], ['Sirdaryo', 'Guliston'], ['Qoraqalpog’iston', 'Nukus'], ['Toshkent', 'Zangiota'], ['Farg’ona', 'Qo’qon'], ['Samarqand', 'Pastdarg’om'], ['Buxoro', 'Kogon']];
    var price = [2800, 3200, 3500, 2600, 3000, 4000, 3300, 2900, 3100], dates = ['22.12.2023', '21.12.2023', '20.12.2023'];
    for (var i = 0; i < more.length; i++) {
      var b = products[(i * 3 + 1) % 8];
      products.push(P({ id: 14 + i, title: b.title, cat: b.cat, section: b.section, price: price[i], region: more[i][0], district: more[i][1], photo: b.photo, date: dates[i % 3], views: 90 + i * 31 }));
    }
  })();

  var categories = [
    { key: 'hot', label: 'Mashhur', icon: 'fire' },
    { key: 'poliz', label: 'Poliz ekinlar', icon: 'watermelon' },
    { key: 'sabzavot', label: 'Sabzavotlar', icon: 'tomato' },
    { key: 'dukkak', label: 'Dukkakli ekinlar', icon: 'peas' },
    { key: 'don', label: 'Donli ekinlar', icon: 'wheat' },
    { key: 'moy', label: 'Moyli ekinlar', icon: 'sunflower' },
    { key: 'meva', label: 'Mevalar', icon: 'apple' }
  ];
  var sections = {
    poliz: ['Qavoq', 'Tarvuz', 'Qovun'],                               /* = the sub-chips of the home "Poliz ekinlar" state after "Hammasi" (design order); every section has a product */
    sabzavot: ['Kartoshka', 'Piyoz', 'Sabzi', 'Bulg’or qalampir', 'Ko’kat', 'Pomidor'],
    dukkak: ['Loviya', 'No’xat', 'Mosh'],
    don: ['Bug’doy', 'Makkajo’xori', 'Sholi'],
    moy: ['Kungaboqar', 'Zig’ir', 'Kunjut'],
    meva: ['Olma', 'Nok', 'Uzum', 'Anor']
  };
  var regions = [
    { name: 'Andijon', districts: ['Asaka', 'Shahrixon', 'Xo’jaobod', 'Marhamat', 'Baliqchi'] },
    { name: 'Buxoro', districts: ['G’ijduvon', 'Kogon', 'Vobkent', 'Romitan', 'Qorako’l'] },
    { name: 'Farg’ona', districts: ['Marg’ilon', 'Qo’qon', 'Quva', 'Beshariq', 'Rishton'] },
    { name: 'Jizzax', districts: ['Zomin', 'Forish', 'G’allaorol', 'Do’stlik', 'Paxtakor'] },
    { name: 'Namangan', districts: ['Chust', 'Pop', 'Uchqo’rg’on', 'Kosonsoy', 'Norin'] },
    { name: 'Navoiy', districts: ['Zarafshon', 'Karmana', 'Nurota', 'Konimex', 'Xatirchi'] },
    { name: 'Qashqadaryo', districts: ['Yakkabog’', 'Qarshi', 'Shahrisabz', 'Koson', 'Kitob', 'Chiroqchi', 'G’uzor'] },
    { name: 'Qoraqalpog’iston', districts: ['Nukus', 'Xo’jayli', 'Qo’ng’irot', 'Beruniy', 'Taxiatosh'] },
    { name: 'Samarqand', districts: ['Urgut', 'Pastdarg’om', 'Kattaqo’rg’on', 'Jomboy', 'Bulung’ur'] },
    { name: 'Sirdaryo', districts: ['Guliston', 'Sardoba', 'Boyovut', 'Xovos', 'Sayxunobod'] },
    { name: 'Surxondaryo', districts: ['Termiz', 'Denov', 'Sherobod', 'Boysun', 'Jarqo’rg’on'] },
    { name: 'Toshkent', districts: ['Chirchiq', 'Zangiota', 'Yunusobod', 'Chilonzor', 'Parkent'] },
    { name: 'Xorazm', districts: ['Urganch', 'Xiva', 'Shovot', 'Bog’ot', 'Gurlan'] }
  ];

  var NDATE = '21.12.2023 | 1:50 PM';
  function note(id, read) { return { id: id, title: 'Piyoz', text: DESC, long: DESC + ' ' + DESC, date: NDATE, read: !!read }; }
  var faq = [];
  for (var q = 1; q <= 6; q++) faq.push({ id: q, q: 'Biz bilan bog’lanish', a: FAQ_A });

  D.data = {
    user: { name: 'Ism Familiya', phone: '+998 00 000 00 00' },                                   /* placeholder profile (store key "user" overrides it after the sign-up) */
    seller: { name: 'Ism Familiya', photo: 'assets/img/shared/seller.jpg' },
    contact: { telegram: '@daladan_demo', phone: '+998 00 000 00 00' },
    categories: categories,
    sections: sections,
    regions: regions,
    products: products,
    notifications: [note(1), note(2), note(3, true)],                                              /* tab "Yangiliklar" */
    complaints: [note(4), note(5, true), note(6, true)],                                           /* tab "Shikoyatlar" */
    faq: faq,
    languages: [
      { key: 'uz', label: 'O’zbek (lotincha)', flag: 'assets/img/flags/uz.png' },
      { key: 'uz-cyrl', label: 'Ўзбек (кириллча)', flag: 'assets/img/flags/uz.png' },
      { key: 'ru', label: 'Русский', flag: 'assets/img/flags/ru.png' }
    ],
    searchPopular: ['Kartoshka', 'Olma', 'Piyoz', 'Sabzi', 'Nok'],
    defaults: {                                  /* first-run values of the store keys, see BUILD_NOTES "store keys" */
      favourites: [10, 11, 12, 13],              /* ids shown on the favourites screen of the design */
      myProducts: [10, 11, 12],                  /* ids shown on "my products" of the design */
      recent: ['Kartoshka', 'Olma', 'Piyoz', 'Sabzi', 'Nok'],
      lang: 'uz'
    },
    img: function (file) { return 'assets/img/products/' + file; },
    catIcon: function (icon) { return 'assets/img/categories/' + icon + '.svg'; }
  };
})(window.DEMO);
