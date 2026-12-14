/* news-article.js - page script of news-article.html (builder: package "content"). Runs after layout.js.
 * The design has ONE article page: h1, a 1248x700 cover (the cover of news card 1) and a single long 20 px text block that repeats the same
 * placeholder paragraph 6 times. The paragraph is DEMO.data.newsText.excerpt (same copy as the news cards). Static page, nothing to click
 * except the shared header / footer (the header item "Yangiliklar" is the current section and leads back to the list). */
(function () {
  'use strict';
  var REPEAT = 6;
  var text = DEMO.data.newsText.excerpt, parts = [];
  for (var i = 0; i < REPEAT; i++) parts.push(text);
  var el = document.getElementById('article-text');
  if (el) el.textContent = parts.join(' ');
})();
