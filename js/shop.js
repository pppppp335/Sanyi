const productCards = Array.from(document.querySelectorAll('.shop-product'));
const quantities = new Map(productCards.map((card) => [card.dataset.productId, 0]));
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const result = document.getElementById('order-result');
const checkoutButton = document.getElementById('make-order-summary');
const checkoutDialog = document.getElementById('checkout-dialog');
const cartAddedDialog = document.getElementById('cart-added-dialog');
const cartAddedImage = document.getElementById('cart-added-image');
const cartAddedName = document.getElementById('cart-added-name');
const cartAddedQuantity = document.getElementById('cart-added-quantity');
const cartAddedCount = document.getElementById('cart-added-count');
const cartAddedContinue = document.getElementById('cart-added-continue');
const cartAddedCheckout = document.getElementById('cart-added-checkout');
let lastAddTrigger = null;
let moveToCheckoutAfterClose = false;

const money = (amount) => `NT$ ${amount.toLocaleString('zh-TW')}`;
const setCardQuantity = (card, value) => {
  const quantity = Math.max(1, Math.min(99, value));
  card.querySelector('[data-qty-value]').textContent = String(quantity);
};

productCards.forEach((card) => {
  card.querySelectorAll('[data-qty]').forEach((button) => {
    button.addEventListener('click', () => {
      const current = Number(card.querySelector('[data-qty-value]').textContent) || 1;
      setCardQuantity(card, current + (button.dataset.qty === 'plus' ? 1 : -1));
    });
  });
  card.querySelector('.add-to-cart').addEventListener('click', (event) => {
    const id = card.dataset.productId;
    const amount = Number(card.querySelector('[data-qty-value]').textContent) || 1;
    lastAddTrigger = event.currentTarget;
    quantities.set(id, Math.min(99, (quantities.get(id) || 0) + amount));
    renderCart();
    result.textContent = `已加入購物車：「${card.dataset.name}」× ${amount}。`;
    cartAddedName.textContent = card.dataset.name;
    const productImage = card.querySelector('.shop-product-art img');
    cartAddedImage.src = productImage.src;
    cartAddedImage.alt = productImage.alt;
    cartAddedQuantity.textContent = String(amount);
    cartAddedCount.textContent = cartCount.textContent;
    cartAddedDialog.showModal();
  });
});

const renderCart = () => {
  const selected = productCards.filter((card) => (quantities.get(card.dataset.productId) || 0) > 0);
  const count = selected.reduce((sum, card) => sum + quantities.get(card.dataset.productId), 0);
  const total = selected.reduce((sum, card) => sum + Number(card.dataset.price) * quantities.get(card.dataset.productId), 0);
  cartCount.textContent = String(count);
  cartCount.closest('.cart-indicator').setAttribute('aria-label', `前往購物車，目前共 ${count} 件商品`);
  cartTotal.textContent = money(total);
  if (!selected.length) {
    cartItems.innerHTML = '<p class="cart-empty">購物車目前是空的，先挑一份喜歡的擂茶吧。</p>';
    return;
  }
  cartItems.replaceChildren(...selected.map((card) => {
    const id = card.dataset.productId;
    const quantity = quantities.get(id);
    const row = document.createElement('article');
    row.className = 'cart-item';
    const info = document.createElement('div');
    const name = document.createElement('h3');
    name.textContent = card.dataset.name;
    const price = document.createElement('p');
    price.textContent = `${money(Number(card.dataset.price))}／件`;
    info.append(name, price);
    const controls = document.createElement('div');
    controls.className = 'cart-item-controls';
    const minus = document.createElement('button');
    minus.type = 'button'; minus.textContent = '−'; minus.setAttribute('aria-label', `減少${card.dataset.name}數量`);
    const amount = document.createElement('span'); amount.textContent = String(quantity);
    const plus = document.createElement('button');
    plus.type = 'button'; plus.textContent = '＋'; plus.setAttribute('aria-label', `增加${card.dataset.name}數量`);
    const remove = document.createElement('button');
    remove.type = 'button'; remove.className = 'remove-item'; remove.textContent = '移除'; remove.setAttribute('aria-label', `移除${card.dataset.name}`);
    minus.addEventListener('click', () => updateQuantity(id, quantity - 1));
    plus.addEventListener('click', () => updateQuantity(id, quantity + 1));
    remove.addEventListener('click', () => updateQuantity(id, 0));
    controls.append(minus, amount, plus, remove);
    const subtotal = document.createElement('strong');
    subtotal.className = 'cart-line-total';
    subtotal.textContent = money(Number(card.dataset.price) * quantity);
    row.append(info, controls, subtotal);
    return row;
  }));
};

const updateQuantity = (id, value) => {
  quantities.set(id, Math.max(0, Math.min(99, value)));
  renderCart();
  result.textContent = '';
};

checkoutButton.addEventListener('click', () => {
  const selected = productCards.filter((card) => (quantities.get(card.dataset.productId) || 0) > 0);
  if (!selected.length) {
    result.textContent = '購物車目前沒有商品，請先加入至少一項商品。';
    return;
  }
  const buyer = document.getElementById('buyer-name').value.trim();
  const count = selected.reduce((sum, card) => sum + quantities.get(card.dataset.productId), 0);
  const total = selected.reduce((sum, card) => sum + Number(card.dataset.price) * quantities.get(card.dataset.productId), 0);
  const lines = selected.map((card) => {
    const quantity = quantities.get(card.dataset.productId);
    const line = document.createElement('li');
    line.textContent = `${card.dataset.name} × ${quantity}｜${money(Number(card.dataset.price) * quantity)}`;
    return line;
  });
  document.getElementById('checkout-lines').replaceChildren(...lines);
  document.getElementById('checkout-count').textContent = `${count} 件`;
  document.getElementById('checkout-total').textContent = money(total);
  document.getElementById('checkout-buyer').textContent = buyer || '未填寫';
  result.textContent = '已完成結帳確認。';
  checkoutDialog.showModal();
});

document.getElementById('checkout-close').addEventListener('click', () => checkoutDialog.close());
checkoutDialog.addEventListener('click', (event) => {
  if (event.target === checkoutDialog) checkoutDialog.close();
});
checkoutDialog.addEventListener('close', () => checkoutButton.focus());

cartAddedContinue.addEventListener('click', () => cartAddedDialog.close());
cartAddedCheckout.addEventListener('click', () => {
  moveToCheckoutAfterClose = true;
  cartAddedDialog.close();
});
cartAddedDialog.addEventListener('click', (event) => {
  if (event.target === cartAddedDialog) cartAddedDialog.close();
});
cartAddedDialog.addEventListener('close', () => {
  if (moveToCheckoutAfterClose) {
    moveToCheckoutAfterClose = false;
    document.getElementById('cart').scrollIntoView({ behavior: 'smooth', block: 'start' });
    checkoutButton.focus({ preventScroll: true });
    return;
  }
  if (lastAddTrigger) lastAddTrigger.focus();
});
