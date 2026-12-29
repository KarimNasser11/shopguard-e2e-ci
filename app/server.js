// ShopGuard demo shop. No dependencies, no accounts, synthetic data only.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { PRODUCTS, priceCart, checkCoupon } = require('./pricing');

const PORT = Number(process.env.PORT) || 3000;
const MAX_QTY = 10;
const FILES = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/cart': ['cart.html', 'text/html; charset=utf-8'],
  '/order': ['order.html', 'text/html; charset=utf-8'],
  '/shop.js': ['shop.js', 'text/javascript; charset=utf-8'],
  '/shop.css': ['shop.css', 'text/css; charset=utf-8'],
};

// One guest session per browser context: { lines: [{ id, qty }], coupon, orders: [] }
const sessions = new Map();
let nextOrder = 1001;

function getSession(req, headers) {
  const id = /(?:^|; )sid=([\w-]+)/.exec(req.headers.cookie || '')?.[1];
  if (id && sessions.has(id)) return sessions.get(id);
  const sid = crypto.randomUUID();
  const session = { lines: [], coupon: null, orders: [] };
  sessions.set(sid, session);
  headers['Set-Cookie'] = `sid=${sid}; HttpOnly; SameSite=Lax; Path=/`;
  return session;
}

const validQty = (qty) => Number.isInteger(qty) && qty >= 1 && qty <= MAX_QTY;
const qtyError = { error: `Choose a quantity from 1 to ${MAX_QTY}.` };

// Each route returns [status, body].
const routes = {
  'GET /api/products': ({ query }) => {
    const text = (query.get('q') || '').trim().toLowerCase();
    return [200, PRODUCTS.filter((p) => p.name.toLowerCase().includes(text))];
  },
  'GET /api/cart': ({ session }) => [200, priceCart(session)],
  'POST /api/cart': ({ session, body }) => {
    if (!PRODUCTS.some((p) => p.id === body.id)) return [404, { error: 'Product not found.' }];
    const line = session.lines.find((l) => l.id === body.id);
    const qty = (line ? line.qty : 0) + body.qty;
    if (!validQty(body.qty) || !validQty(qty)) return [422, qtyError];
    if (line) line.qty = qty;
    else session.lines.push({ id: body.id, qty });
    return [200, priceCart(session)];
  },
  'DELETE /api/cart': ({ session, query }) => {
    session.lines = session.lines.filter((l) => l.id !== query.get('id'));
    return [200, priceCart(session)];
  },
  'POST /api/coupon': ({ session, body }) => {
    const code = String(body.code || '').trim().toUpperCase();
    const error = checkCoupon(code, priceCart(session).subtotal);
    if (error) return [422, { error }];
    session.coupon = code;
    return [200, priceCart(session)];
  },
  'POST /api/orders': ({ session, body }) => {
    const cart = priceCart(session);
    if (!cart.items.length) return [409, { error: 'Your cart is empty.' }];
    if (!String(body.name || '').trim()) return [422, { error: 'Full name is required.' }];
    if (!/^01[0125]\d{8}$/.test(body.mobile || '')) {
      return [422, { error: 'Enter an 11-digit mobile number that starts with 010, 011, 012 or 015.' }];
    }
    const order = { number: `SG-${nextOrder++}`, ...cart };
    session.orders.push(order);
    session.lines = [];
    session.coupon = null;
    return [201, order];
  },
  'GET /api/order': ({ session, query }) => {
    const order = session.orders.find((o) => o.number === query.get('n'));
    return order ? [200, order] : [404, { error: 'Order not found.' }];
  },
};

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch (e) { reject(e); }
    });
  });
}

http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const headers = { 'Cache-Control': 'no-store' };
  const send = (status, type, body) => {
    res.writeHead(status, { ...headers, 'Content-Type': type });
    res.end(body);
  };
  const json = (status, body) => send(status, 'application/json; charset=utf-8', JSON.stringify(body));

  if (url.pathname === '/health') return json(200, { status: 'ok' });
  if (FILES[url.pathname]) {
    const [file, type] = FILES[url.pathname];
    return send(200, type, fs.readFileSync(path.join(__dirname, 'public', file)));
  }
  const route = routes[`${req.method} ${url.pathname}`];
  if (!route) return json(404, { error: 'Not found.' });
  let body;
  try { body = await readJson(req); } catch { return json(400, { error: 'The request body is not valid JSON.' }); }
  const session = getSession(req, headers);
  const [status, result] = route({ session, body: body ?? {}, query: url.searchParams });
  return json(status, result);
}).listen(PORT, () => console.log(`ShopGuard shop on http://localhost:${PORT}`));
