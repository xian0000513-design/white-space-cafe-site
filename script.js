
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
