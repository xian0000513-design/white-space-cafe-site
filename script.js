
let products = [];
let currentCategory = "全部";
let banners = [];
let currentSlide = 0;
let slideTimer = null;

function safeText(value, fallback = "") {
  return typeof value === "string" && value.trim()
    ? value.trim()
    : fallback;
}

async function loadJSON(path, fallback) {
  try {
    const response = await fetch(path);
    if (!response.ok) throw new Error("讀取失敗：" + path);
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
    hero.style.backgroundImage = `url("${banners[currentSlide]}")`;
  }

  document.querySelectorAll("#hero-dots button").forEach((dot, i) => {
    dot.classList.toggle("active", i === currentSlide);
  });
}

function setupSlideshow() {
  const dots = document.getElementById("hero-dots");
  const prev = document.getElementById("prev-slide");
  const next = document.getElementById("next-slide");

  if (!dots) return;

  dots.innerHTML = "";

  banners.forEach((_, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.addEventListener("click", () => {
      showSlide(index);
      startSlideshow();
    });
    dots.appendChild(button);
  });

  if (prev) {
    prev.addEventListener("click", () => {
      showSlide(currentSlide - 1);
      startSlideshow();
    });
  }

  if (next) {
    next.addEventListener("click", () => {
      showSlide(currentSlide + 1);
      startSlideshow();
    });
  }

  showSlide(0);
  startSlideshow();
}

function startSlideshow() {
  if (slideTimer) clearInterval(slideTimer);
  if (banners.length > 1) {
    slideTimer = setInterval(() => {
      showSlide(currentSlide + 1);
    }, 5000);
  }
}

async function loadSiteSettings() {
  const site = await loadJSON("data/site.json", {});

  const setText = (id, value, fallback) => {
    const element = document.getElementById(id);
    if (element) element.textContent = safeText(value, fallback);
  };

  setText("brand-en", site.brandName, "White Space Cafe");
  setText("brand-zh", site.brandChinese, "拾光留白");
  setText("hero-title", site.brandName, "White Space Cafe");
  setText("hero-slogan", site.slogan, "留白，是為了品嚐一杯好咖啡。");
  setText("about-title", site.aboutTitle, "在生活中，留一點空白");
  setText("about-text", site.aboutText, "歡迎來到拾光留白。");
  setText("contact-address", site.address, "台北市中山區赤峰街49號");
  setText("contact-hours", site.hours, "11:00-20:00");
  setText("contact-phone", site.phone, "02-2001-7746");

  setText(
    "footer-brand",
    `${safeText(site.brandName, "White Space Cafe")} ${safeText(site.brandChinese, "拾光留白")}`,
    "White Space Cafe 拾光留白"
  );

  const aboutImage = document.getElementById("about-image");
  if (aboutImage && site.aboutImage) {
    aboutImage.src = site.aboutImage;
    aboutImage.onerror = () => {
      aboutImage.style.display = "none";
    };
  }

  const instagram = document.getElementById("instagram-link");
  if (instagram) {
    const url = safeText(site.instagram);
    if (/^https:\/\/(www\.)?instagram\.com\//i.test(url)) {
      instagram.href = url;
    } else {
      instagram.hidden = true;
    }
  }

  banners = Array.isArray(site.banners) ? site.banners : [];
}

function makeProductCard(product) {
  const card = document.createElement("article");
  card.className = "product-card";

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
  price.textContent = Number.isFinite(amount)
    ? `NT$ ${amount}`
    : "";

  meta.append(category, price);
  info.append(name, description, meta);
  card.append(info);

  return card;
}

function renderMenu() {
  const grid = document.getElementById("menu-grid");
  if (!grid) return;

  grid.innerHTML = "";

  const visible = products.filter(product =>
    product.active !== false &&
    (currentCategory === "全部" ||
      product.category === currentCategory)
  );

  if (!visible.length) {
  if (currentCategory === "輕食") {
    grid.innerHTML =
      '<p class="empty-message">尚未開賣，敬請期待</p>';
  } else {
    grid.innerHTML =
      '<p class="empty-message">目前沒有這個分類的商品。</p>';
  }
  return;
}

  visible.forEach(product => {
    grid.appendChild(makeProductCard(product));
  });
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

  const grid = document.getElementById("popular-grid");
  if (!grid) return;

  grid.innerHTML = "";

  const popularItems = products
    .filter(product =>
      product.active !== false && product.popular === true
    )
    .sort((a, b) =>
      Number(a.rank || 999) - Number(b.rank || 999)
    );

  if (!popularItems.length) {
    grid.innerHTML =
      '<p class="empty-message">人氣商品即將推出。</p>';
    return;
  }

  popularItems.forEach(product => {
    grid.appendChild(makeProductCard(product));
  });
}

async function loadNews() {
  const result = await loadJSON("data/news.json", []);
  const grid = document.getElementById("news-grid");
  if (!grid) return;

  grid.innerHTML = "";

  const items = (Array.isArray(result) ? result : [])
    .filter(item => item.active !== false);

  if (!items.length) {
    grid.innerHTML =
      '<p class="empty-message">目前沒有最新消息。</p>';
    return;
  }

  items.forEach(item => {
    const card = document.createElement("article");
    card.className = "news-card";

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
    card.append(info);
    grid.append(card);
  });
}

async function init() {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  await loadSiteSettings();
  setupSlideshow();
  setupFilters();
  await loadProducts();
  await loadNews();
}

document.addEventListener("DOMContentLoaded", init);
