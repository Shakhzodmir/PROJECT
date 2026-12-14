window.DEMO = window.DEMO || {};
DEMO.config = { hub: "../index.html", name: "amal-it-web", title: "Amal IT", stage: "desktop", home: "index", designWidth: 1440, designHeight: 900, lang: "uz", toast: "Demo — bu funksiya namunada" };
DEMO.routes = [
  { route: "services", title: "Xizmatlarimiz", pkg: "services", frame: "2:102262" },
  { route: "service-web", title: "Veb saytlar", pkg: "services", frame: "2:102275" },
  { route: "index", title: "Bosh sahifa", pkg: "home", frame: "2:101787" },
  { route: "about", title: "Biz haqimizda", pkg: "company", frame: "2:102235" },
  { route: "contact", title: "Biz bilan bo’glanish", pkg: "company", frame: "2:102376" },
  { route: "news", title: "Yangiliklar", pkg: "content", frame: "2:102314" },
  { route: "news-article", title: "Web 3.0 nima?", pkg: "content", frame: "2:102411" },
  { route: "portfolio", title: "Portfolio", pkg: "content", frame: "2:102337" }
];
DEMO.frameRoute = {
  "2:102262": "services",
  "2:102275": "service-web",
  "2:101787": "index",
  "2:102235": "about",
  "2:102376": "contact",
  "2:102314": "news",
  "2:102411": "news-article",
  "2:102337": "portfolio"
};
