
const DEFAULT_BANNERS = [
  "assets/images/banner/banner1.jpg",
  "assets/images/banner/banner2.jpg",
  "assets/images/banner/banner3.jpg",
  "assets/images/banner/banner4.jpg"
];

let currentSlide = 0;
let slideTimer = null;
let banners = DEFAULT_BANNERS;
let products = [];
let currentCategory = "全部";

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : fallback;
}

function safeImage(path) {
  return safeText(path, "");
}

function setImage(element, path, alt) {
  if (!element || !path) return;
  element.src = path;
  element.alt = alt || "";
  element.onerror = () => {
    element.style.display = "none";
  };
}

async function loadJSON(path, fallback) {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error("無法載入 " + path);
    return await response.json();
  } catch (error) {
    console.error(error);
    return fallback;
  }
}

function showSlide(index) {
  if (!banners.length) return;

  currentSlide = (index + banners.length) % banners.length;

  const hero = document.getElementById("hero-image");
  if (hero) {
    hero.style.backgroundImage =
      `url("${banners[currentSlide]}")`;
  }

  document.querySelectorAll("#hero-dots button").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentSlide);
  });
}

function startSlideshow() {
  if (slideTimer) clearInterval(slideTimer);
  slideTimer = setInterval(() => {
    showSlide(currentSlide + 1);
  }, 5000);
}

function setupSlideshow() {
  const dots = document.getElementById("hero-dots");
  dots.innerHTML = "";

  banners.forEach((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-label", `切換到第 ${index + 1} 張圖片`);
    button.addEventListener("click", () => {
      showSlide(index);
      startSlideshow();
    });
    dots.appendChild(button);
  });

  document.getElementById("prev-slide").addEventListener("click", () => {
    showSlide(currentSlide - 1);
    startSlideshow();
  });

  document.getElementById("next-slide").addEventListener("click", () => {
    showSlide(currentSlide + 1);
    startSlideshow();
  });

  showSlide(0);
  startSlideshow();
}

async function loadSiteSettings() {
  const site = await loadJSON("data/site.json", {});

  document.getElementById("brand-en").textContent =
    safeText(site.brandName, "White Space Cafe");

  document.getElementById("brand-zh").textContent =
    safeText(site.brandChinese, "拾光留白");

  document.getElementById("hero-title").textContent =
    safeText(site.brandName, "White Space Cafe");

  document.getElementById("hero-slogan").textContent =
    safeText(site.slogan, "留白，是為了品嚐一杯好咖啡。");

  document.getElementById("about-title").textContent =
    safeText(site.aboutTitle, "在生活中，留一點空白");

  document.getElementById("about-text").textContent =
    safeText(site.aboutText, "讓每個人都能放慢腳步，享受一杯咖啡。");

  setImage(
    document.getElementById("about-image"),
    safeImage(site.aboutImage),
    "拾光留白品牌故事"
  );

  document.getElementById("contact-address").textContent =
    safeText(site.address, "尚未設定");

  document.getElementById("contact-hours").textContent =
    safeText(site.hours, "尚未設定");

  document.getElementById("contact-phone").textContent =
    safeText(site.phone, "尚未設定");

  const instagram = document.getElementById("instagram-link");
  const instagramUrl = safeText(site.instagram);

  if (instagramUrl && /^https:\/\/(www\.)?instagram\.com\//i.test(instagramUrl)) {
    instagram.href = instagramUrl;
  } else {
    instagram.hidden = true;
  }

  document.getElementById("footer-brand").textContent =
    `${safeText(site.brandName, "White Space Cafe")} ${safeText(site.brandChinese, "拾光留白")}`;

  if (Array.isArray(site.banners) && site.banners.length) {
    banners = site.banners.filter(item => typeof item === "string" && item.trim());
  }
}

function makeProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

  const image = document.createElement("img");
  image.src = safeImage(product.image);
  image.alt = safeText(product.name, "商品圖片");
  image.loading = "lazy";
  image.onerror = () => {
    image.style.display = "none";
  };

  const info = document.createElement("div");
  info.className = "product-info";

  const name = document.createElement("h3");
  name.textContent = safeText(product.name, "未命名商品");

  const description = document.createElement("p");
  description.textContent = safeText(product.description);

  const meta = document.createElement("div");
  meta.className = "product-meta";

  const category = document.createElement("span");
  category.className = "product-tag";
  category.textContent = safeText(product.category);

  const price = document.createElement("span");
  price.className = "product-price";
  const amount = Number(product.price);
  price.textContent = Number.isFinite(amount) ? `NT$ ${amount}` : "";

  meta.append(category, price);
  info.append(name, description, meta);
  card.append(image, info);

  return card;
}

function renderMenu() {
  const grid = document.getElementById("menu-grid");
  grid.innerHTML = "";

  const visible = products.filter(product =>
    product.active !== false &&
    (currentCategory === "全部" || product.category === currentCategory)
  );

  if (!visible.length) {
    grid.innerHTML = '<p class="empty-message">目前沒有這個分類的商品。</p>';
    return;
  }

  visible.forEach(product => grid.appendChild(makeProductCard(product)));
}

function setupFilters() {
  document.querySelectorAll(".filter-button").forEach(button => {
    button.addEventListener("click", () => {
      currentCategory = button.dataset.category;
      document.querySelectorAll(".filter-button").forEach(item => {
        item.classList.toggle("active", item === button);
      });
      renderMenu();
    });
  });
}

async function loadProducts() {
  const result = await loadJSON("data/products.json", []);
  products = Array.isArray(result) ? result : [];

  renderMenu();

  const popularGrid = document.getElementById("popular-grid");
  popularGrid.innerHTML = "";

  const popularItems = products
    .filter(product => product.active !== false && product.popular === true)
    .sort((a, b) => Number(a.rank || 999) - Number(b.rank || 999));

  if (!popularItems.length) {
    popularGrid.innerHTML = '<p class="empty-message">人氣商品即將推出。</p>';
    return;
  }

  popularItems.forEach(product => {
    popularGrid.appendChild(makeProductCard(product));
  });
}

async function loadNews() {
  const result = await loadJSON("data/news.json", []);
  const grid = document.getElementById("news-grid");
  grid.innerHTML = "";

  const items = (Array.isArray(result) ? result : [])
    .filter(item => item.active !== false);

  if (!items.length) {
    grid.innerHTML = '<p class="empty-message">目前沒有最新消息。</p>';
    return;
  }

  items.forEach(item => {
    const card = document.createElement("article");
    card.className = "news-card";

    const image = document.createElement("img");
    image.src = safeImage(item.image);
    image.alt = safeText(item.title, "最新消息圖片");
    image.loading = "lazy";
    image.onerror = () => {
      image.style.display = "none";
    };

    const info = document.createElement("div");
    info.className = "news-info";

    const date = document.createElement("span");
    date.className = "news-date";
    date.textContent = safeText(item.date);

    const title = document.createElement("h3");
    title.textContent = safeText(item.title, "最新消息");

    const description = document.createElement("p");
    description.textContent = safeText(item.description);

    info.append(date, title, description);
    card.append(image, info);
    grid.appendChild(card);
  });
}

async function init() {
  document.getElementById("year").textContent = new Date().getFullYear();

  await loadSiteSettings();
  setupSlideshow();
  setupFilters();
  await loadProducts();
  await loadNews();
}

document.addEventListener("DOMContentLoaded", init);
