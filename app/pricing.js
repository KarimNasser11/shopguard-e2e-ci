// Pricing rules of the shop. Requirement IDs refer to docs/requirements.md.
const PRODUCTS = [
  { id: 'P01', name: 'USB Cable', price: 100 },
  { id: 'P02', name: 'Notebook', price: 50 },
  { id: 'P03', name: 'Wireless Mouse', price: 250 },
  { id: 'P04', name: 'Keyboard', price: 450 },
  { id: 'P05', name: 'Power Bank', price: 500 },
];

const FREE_SHIPPING_FROM = 1000; // REQ-SHIP-01
const SHIPPING_FEE = 60; // REQ-SHIP-01
const COUPONS = { SAVE10: { percent: 10, minSubtotal: 500 } }; // REQ-CPN-01

/** Returns the reason a coupon is refused, or null when it can be used. */
function checkCoupon(code, subtotal) {
  const coupon = COUPONS[code];
  if (!coupon) return 'This coupon is not valid.';
  if (subtotal < coupon.minSubtotal) {
    return `${code} needs a subtotal of at least ${coupon.minSubtotal} EGP.`;
  }
  return null;
}

function shippingFor(subtotal) {
  if (subtotal === 0) return 0;
  return subtotal >= FREE_SHIPPING_FROM ? 0 : SHIPPING_FEE;
}

function priceCart({ lines, coupon }) {
  const items = lines.map(({ id, qty }) => {
    const { name, price } = PRODUCTS.find((p) => p.id === id);
    return { id, name, price, qty, lineTotal: price * qty };
  });
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const usable = coupon && checkCoupon(coupon, subtotal) === null;
  const discount = usable ? (subtotal * COUPONS[coupon].percent) / 100 : 0;
  const shipping = shippingFor(subtotal);
  return { items, subtotal, coupon: usable ? coupon : null, discount, shipping, total: subtotal - discount + shipping };
}

module.exports = { PRODUCTS, priceCart, checkCoupon };
