(() => {
  "use strict";

  const products = [
    { id: "chicken-mushroom", name: "Курица и грибы", category: "savory", categoryLabel: "Сытный пирог", weight: "1 000 г", ingredients: "Курица, шампиньоны, сливки, лук", price: 890, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/PieCrust.jpg/1280px-PieCrust.jpg", alt: "Пирог с мясной начинкой и золотистой корочкой" },
    { id: "meat-potato", name: "Мясо и картофель", category: "savory", categoryLabel: "Сытный пирог", weight: "1 000 г", ingredients: "Говядина, картофель, лук, чёрный перец", price: 950, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/Making_Pear_pie%2C_puff_pastry.jpg/1024px-Making_Pear_pie%2C_puff_pastry.jpg", alt: "Румяные мясные пироги" },
    { id: "cheese-spinach", name: "Сыр и шпинат", category: "savory", categoryLabel: "Сытный пирог", weight: "900 г", ingredients: "Сыр, шпинат, яйцо, сливочное масло", price: 820, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dc/PieCrust.jpg/1280px-PieCrust.jpg", alt: "Открытый овощной пирог с сыром" },
    { id: "apple", name: "Яблочный пирог", category: "sweet", categoryLabel: "Сладкий пирог", weight: "900 г", ingredients: "Яблоки, корица, сахар, сливочное масло", price: 690, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Apple_pie.jpg/1280px-Apple_pie.jpg", alt: "Яблочный пирог с золотистой корочкой" },
    { id: "cherry", name: "Вишнёвый пирог", category: "sweet", categoryLabel: "Сладкий пирог", weight: "900 г", ingredients: "Вишня, сахар, ваниль, пшеничная мука", price: 790, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Piece_of_Pie_%28Unsplash%29.jpg/1280px-Piece_of_Pie_%28Unsplash%29.jpg", alt: "Сладкий пирог с ягодной начинкой" },
    { id: "lemon", name: "Лимонный тарт", category: "sweet", categoryLabel: "Сладкая выпечка", weight: "800 г", ingredients: "Лимон, яйца, сливки, сливочное масло", price: 850, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/ea/Piece_of_Pie_%28Unsplash%29.jpg/1280px-Piece_of_Pie_%28Unsplash%29.jpg", alt: "Фруктовый тарт с кремом и ягодами" },
    { id: "filter-coffee", name: "Фильтр-кофе", category: "drinks", categoryLabel: "Напиток", weight: "250 мл", ingredients: "Зерновой кофе, фильтрованная вода", price: 180, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Coffee_cup.JPG/960px-Coffee_cup.JPG", alt: "Чашка кофе на столе" },
    { id: "black-tea", name: "Чёрный чай", category: "drinks", categoryLabel: "Напиток", weight: "400 мл", ingredients: "Чёрный чай, вода, бергамот", price: 140, image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/be/Coffee_cup.JPG/960px-Coffee_cup.JPG", alt: "Чашка горячего напитка" }
  ];

  const storageKey = "pekarnya4-cart-v1";
  const productGrid = document.getElementById("product-grid");
  const cartDrawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("drawer-backdrop");
  const cartItems = document.getElementById("cart-items");
  const cartEmpty = document.getElementById("cart-empty");
  const cartCheckout = document.getElementById("cart-checkout");
  const orderSuccess = document.getElementById("order-success");
  const cartCount = document.getElementById("cart-count");
  const drawerCount = document.getElementById("drawer-count");
  const toast = document.getElementById("toast");
  const orderAddress = document.getElementById("order-address");
  const addressLabel = document.getElementById("address-label");
  let cart = readCart();
  let activeFilter = "all";
  let toastTimer;
  let previousFocus = null;

  function readCart() {
    try {
      const parsed = JSON.parse(localStorage.getItem(storageKey) || "{}");
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (error) {
      return {};
    }
  }

  function saveCart() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cart));
    } catch (error) {
      // Корзина продолжит работать в памяти, если хранилище недоступно.
    }
  }

  function formatPrice(value) {
    return new Intl.NumberFormat("ru-RU").format(value) + " ₽";
  }

  function getProduct(id) {
    return products.find((product) => product.id === id);
  }

  function getCartLines() {
    return Object.entries(cart)
      .map(([id, quantity]) => ({ product: getProduct(id), quantity: Number(quantity) }))
      .filter((line) => line.product && line.quantity > 0);
  }

  function getSubtotal() {
    return getCartLines().reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  }

  function getFulfillment() {
    const selected = document.querySelector('input[name="fulfillment"]:checked');
    return selected ? selected.value : "delivery";
  }

  function renderProducts() {
    const visibleProducts = products.filter((product) => activeFilter === "all" || product.category === activeFilter);
    productGrid.innerHTML = visibleProducts.map((product) => {
      const quantity = Number(cart[product.id] || 0);
      return `
        <article class="product-card">
          <div class="product-image-wrap">
            <img class="product-image" src="${product.image}" alt="${product.alt}" loading="lazy">
            <span class="product-category">${product.categoryLabel}</span>
          </div>
          <div class="product-body">
            <div class="product-title-row"><h3 class="product-title">${product.name}</h3><span class="product-weight">${product.weight}</span></div>
            <p class="product-ingredients">${product.ingredients}</p>
            <div class="product-bottom"><strong class="product-price">${formatPrice(product.price)}</strong><button class="add-button" type="button" data-add="${product.id}">${quantity ? "В корзине · " + quantity : "В корзину"} <span aria-hidden="true">+</span></button></div>
          </div>
        </article>`;
    }).join("");
  }

  function renderCart() {
    const lines = getCartLines();
    const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
    const subtotal = getSubtotal();
    const fulfillment = getFulfillment();
    const pickupDiscount = fulfillment === "pickup" ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal - pickupDiscount;

    cartCount.textContent = String(itemCount);
    drawerCount.textContent = "(" + itemCount + ")";
    cartEmpty.hidden = lines.length > 0;
    cartCheckout.hidden = lines.length === 0;
    cartItems.innerHTML = lines.map(({ product, quantity }) => `
      <article class="cart-item">
        <img src="${product.image}" alt="" loading="lazy">
        <div><h3>${product.name}</h3><small>${product.weight} · ${formatPrice(product.price)}</small><div class="quantity-control"><button type="button" data-decrease="${product.id}" aria-label="Уменьшить количество: ${product.name}">−</button><span>${quantity}</span><button type="button" data-increase="${product.id}" aria-label="Увеличить количество: ${product.name}">+</button></div></div>
        <strong class="cart-item-price">${formatPrice(product.price * quantity)}</strong>
      </article>`).join("");

    document.getElementById("subtotal").textContent = formatPrice(subtotal);
    document.getElementById("discount-row").hidden = pickupDiscount === 0;
    document.getElementById("discount").textContent = "−" + formatPrice(pickupDiscount);
    document.getElementById("shipping-row").hidden = fulfillment === "pickup";
    document.getElementById("shipping").textContent = subtotal >= 1500 ? "Бесплатно" : "Уточняется";
    document.getElementById("grand-total").textContent = formatPrice(total);
    document.getElementById("cart-hint").textContent = fulfillment === "pickup"
      ? "Скидка 10% применена. Самовывоз: ул. Ленина, 18."
      : (subtotal >= 1500
        ? "Доставка по городу бесплатная. Время доставки согласуем при подтверждении."
        : "Бесплатная доставка от 1 500 ₽. Для меньшей суммы стоимость доставки подтвердит оператор.");

    const pickup = fulfillment === "pickup";
    orderAddress.hidden = pickup;
    orderAddress.disabled = pickup;
    addressLabel.hidden = pickup;
  }

  function addToCart(id) {
    if (!getProduct(id)) return;
    cart[id] = Number(cart[id] || 0) + 1;
    saveCart();
    renderProducts();
    renderCart();
    showToast("Добавлено в корзину");
  }

  function changeQuantity(id, amount) {
    const next = Number(cart[id] || 0) + amount;
    if (next <= 0) delete cart[id];
    else cart[id] = next;
    saveCart();
    renderProducts();
    renderCart();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 2600);
  }

  function openCart() {
    previousFocus = document.activeElement;
    cartDrawer.classList.add("is-open");
    cartDrawer.setAttribute("aria-hidden", "false");
    backdrop.hidden = false;
    requestAnimationFrame(() => backdrop.classList.add("is-visible"));
    document.body.classList.add("drawer-open");
    document.getElementById("close-cart").focus();
  }

  function closeCart() {
    cartDrawer.classList.remove("is-open");
    cartDrawer.setAttribute("aria-hidden", "true");
    backdrop.classList.remove("is-visible");
    document.body.classList.remove("drawer-open");
    window.setTimeout(() => { backdrop.hidden = true; }, 220);
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus();
  }

  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeFilter = tab.dataset.filter;
      document.querySelectorAll(".tab").forEach((item) => {
        const selected = item === tab;
        item.classList.toggle("is-active", selected);
        item.setAttribute("aria-selected", String(selected));
      });
      renderProducts();
    });
  });

  productGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-add]");
    if (button) addToCart(button.dataset.add);
  });

  cartItems.addEventListener("click", (event) => {
    const increase = event.target.closest("[data-increase]");
    const decrease = event.target.closest("[data-decrease]");
    if (increase) changeQuantity(increase.dataset.increase, 1);
    if (decrease) changeQuantity(decrease.dataset.decrease, -1);
  });

  document.getElementById("open-cart").addEventListener("click", openCart);
  document.getElementById("close-cart").addEventListener("click", closeCart);
  backdrop.addEventListener("click", closeCart);
  document.getElementById("empty-go-menu").addEventListener("click", () => {
    closeCart();
    document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
  });

  document.querySelectorAll('input[name="fulfillment"]').forEach((input) => {
    input.addEventListener("change", renderCart);
  });

  document.getElementById("checkout-button").addEventListener("click", () => {
    const lines = getCartLines();
    if (!lines.length) return;

    const name = document.getElementById("order-name").value.trim();
    const phone = document.getElementById("order-phone").value.trim();
    const address = orderAddress.value.trim();
    const fulfillment = getFulfillment();

    if (name.length < 2) {
      document.getElementById("order-name").focus();
      showToast("Укажите имя для заказа");
      return;
    }
    if (phone.replace(/\D/g, "").length < 10) {
      document.getElementById("order-phone").focus();
      showToast("Проверьте номер телефона");
      return;
    }
    if (fulfillment === "delivery" && address.length < 5) {
      orderAddress.focus();
      showToast("Укажите адрес доставки");
      return;
    }

    const orderNumber = String(Date.now()).slice(-6);
    const total = getSubtotal() - (fulfillment === "pickup" ? Math.round(getSubtotal() * 0.1) : 0);
    const orderDescription = lines.map((line) => line.product.name + " × " + line.quantity).join(", ");
    cartItems.hidden = true;
    cartEmpty.hidden = true;
    cartCheckout.hidden = true;
    orderSuccess.hidden = false;
    orderSuccess.innerHTML = `
      <div class="success-mark" aria-hidden="true">✓</div>
      <p class="eyebrow" style="justify-content:center"><span></span>ЗАЯВКА СОЗДАНА</p>
      <h3>Спасибо, ${escapeHtml(name)}.</h3>
      <p>Номер заказа №${orderNumber}.<br>${escapeHtml(orderDescription)}.<br>Сумма товаров: ${formatPrice(total)}.<br>Свяжемся по номеру ${escapeHtml(phone)} для подтверждения времени и доставки.</p>
      <p class="form-caption">Демонстрационный режим: данные не отправлены в пекарню. Для приёма реальных заказов нужно подключить серверную форму или сервис заявок.</p>
      <button class="button button-olive" id="success-close" type="button">Вернуться к меню</button>`;
    document.getElementById("success-close").addEventListener("click", () => {
      cart = {};
      saveCart();
      document.getElementById("order-name").value = "";
      document.getElementById("order-phone").value = "";
      orderAddress.value = "";
      orderSuccess.hidden = true;
      cartItems.hidden = false;
      renderProducts();
      renderCart();
      closeCart();
      document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
    });
  });

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[char]));
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) closeCart();
  });

  document.getElementById("current-year").textContent = String(new Date().getFullYear());
  renderProducts();
  renderCart();
})();