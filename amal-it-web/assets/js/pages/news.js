/* news.js - page script of news.html (builder: package "content"). Runs after layout.js.
 * The design repeats ONE article for all 12 cards (same date, title and excerpt) with 12 different covers, so the text comes from
 * DEMO.data.newsItem() and only the cover differs. Every card is the shared .news-card (ui.js) and links to news-article.html
 * (the design has a single article page). Covers: assets/img/content/news-1.jpg ... news-12.jpg (exported from the Figma cards, card order). */
(function () {
  'use strict';
  var COVER_COUNT = 12;
  var cards = [];
  for (var i = 0; i < COVER_COUNT; i++) {
    var item = Object.assign(DEMO.data.newsItem(i), { img: 'assets/img/content/news-' + (i + 1) + '.jpg', alt: '' });
    cards.push(UI.newsCard(item, 2));                        /* the card title is an h2 (the page title is the h1) */
  }
  UI.mount('#news-grid', cards.join(''));
})();
