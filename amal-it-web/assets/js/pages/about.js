/* about.js - page script of about.html (builder: package "company"). Runs after layout.js.
 * The page is static: the only thing rendered here is the photo gallery (masonry of 12 photos).
 * Design: 4 columns of 3 tiles; a tile is 294 px wide and 400 (tall) / 200 (wide) / 294 (square) px high, so every column is 942 px high.
 * Photos are exported from the design into assets/img/company/ (people are identifiable on several: see the README review list).
 * The tiles are not clickable (the design has no lightbox). */
(function () {
  'use strict';
  var IMG = 'assets/img/company/';
  /* [file, shape, alt] per column, top to bottom */
  var COLUMNS = [
    [
      ['gallery-01.jpg', 'tall', 'Ikki hamkasb yigʻilishlar xonasida telefon ekraniga qarab turibdi'],
      ['gallery-02.jpg', 'wide', 'Konferensiya xonasida taqdimotni tinglayotgan tinglovchilar'],
      ['gallery-03.jpg', 'square', 'Laboratoriyada noutbukda ishlayotgan mutaxassis']
    ],
    [
      ['gallery-04.jpg', 'square', 'Pushti nur chiziqlari ustida turgan qora kristall'],
      ['gallery-05.jpg', 'tall', 'Ekrandagi tahliliy koʻrsatkichlar paneli'],
      ['gallery-06.jpg', 'wide', 'Tadbirda daftarga yozuv yozayotgan ishtirokchi']
    ],
    [
      ['gallery-07.jpg', 'tall', 'Zebra boʻylab yoʻlni kesib oʻtayotgan ishbilarmon'],
      ['gallery-08.jpg', 'wide', 'Stol ustidagi taomlarni telefonga suratga olayotgan qoʻllar'],
      ['gallery-09.jpg', 'square', 'Stolda qalam bilan yozayotgan qoʻl va choy piyolasi']
    ],
    [
      ['gallery-10.jpg', 'wide', 'Noutbuk va kalkulyator bilan ishlayotgan ayol'],
      ['gallery-11.jpg', 'square', 'Stol ustida turgan noutbuk'],
      ['gallery-12.jpg', 'tall', 'Qogʻozdagi eskizlar ustida marker bilan ishlayotgan qoʻl']
    ]
  ];
  var SIZE = { tall: [294, 400], wide: [294, 200], square: [294, 294] };

  function tile(t) {
    var s = SIZE[t[1]];
    return '<img class="about-gallery__img about-gallery__img--' + t[1] + '" src="' + IMG + t[0] + '" width="' + s[0] + '" height="' + s[1] + '" alt="' + UI.esc(t[2]) + '" loading="lazy" decoding="async">';
  }
  UI.mount('#about-gallery', COLUMNS.map(function (col) {
    return '<div class="about-gallery__col">' + col.map(tile).join('') + '</div>';
  }).join(''));
})();
