const $ = (selector) => document.querySelector(selector);
const egp = (amount) => `${amount.toLocaleString('en-US')} EGP`;
const say = (text) => { $('#message').textContent = text; };

async function api(method, url, body) {
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function row(texts, button) {
  const li = document.createElement('li');
  for (const text of texts) li.append(Object.assign(document.createElement('span'), { textContent: text }));
  if (button) {
    const el = Object.assign(document.createElement('button'), { textContent: button.text, onclick: button.onClick });
    el.setAttribute('aria-label', button.label);
    li.append(el);
  }
  return li;
}

function showTotals(cart) {
  for (const key of ['subtotal', 'discount', 'shipping', 'total']) {
    $(`[data-testid=${key}]`).textContent = egp(cart[key]);
  }
}

const pages = {
  async products() {
    const load = async () => {
      const products = await api('GET', `/api/products?q=${encodeURIComponent($('#q').value)}`);
      say(products.length ? '' : 'No products found.');
      $('#products').replaceChildren(...products.map((p) => row([p.name, egp(p.price)], {
        text: 'Add to cart',
        label: `Add ${p.name} to cart`,
        onClick: () => api('POST', '/api/cart', { id: p.id, qty: 1 })
          .then(() => say(`${p.name} was added to your cart.`), (e) => say(e.message)),
      })));
    };
    $('#search').onsubmit = (event) => { event.preventDefault(); load(); };
    await load();
  },

  async cart() {
    const show = (cart) => {
      say(cart.items.length ? '' : 'Your cart is empty.');
      showTotals(cart);
      $('#items').replaceChildren(...cart.items.map((i) => row([i.name, `Qty ${i.qty}`, egp(i.lineTotal)], {
        text: 'Remove',
        label: `Remove ${i.name}`,
        onClick: () => api('DELETE', `/api/cart?id=${i.id}`).then(show),
      })));
    };
    $('#coupon').onsubmit = (event) => {
      event.preventDefault();
      api('POST', '/api/coupon', { code: $('#code').value }).then(show, (e) => say(e.message));
    };
    $('#checkout').onsubmit = (event) => {
      event.preventDefault();
      api('POST', '/api/orders', { name: $('#name').value, mobile: $('#mobile').value })
        .then((order) => { location.href = `/order?n=${order.number}`; }, (e) => say(e.message));
    };
    show(await api('GET', '/api/cart'));
  },

  async order() {
    const number = new URLSearchParams(location.search).get('n') || '';
    try {
      const order = await api('GET', `/api/order?n=${encodeURIComponent(number)}`);
      say(`Thank you. Your order number is ${order.number}.`);
      $('#items').replaceChildren(...order.items.map((i) => row([i.name, `Qty ${i.qty}`, egp(i.lineTotal)])));
      showTotals(order);
    } catch (e) { say(e.message); }
  },
};

pages[document.body.dataset.page]();
