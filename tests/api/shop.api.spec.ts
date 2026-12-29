import { test, expect } from '@playwright/test';

const USB_CABLE = 'P01'; // 100 EGP
const NOTEBOOK = 'P02'; // 50 EGP
const KEYBOARD = 'P04'; // 450 EGP
const POWER_BANK = 'P05'; // 500 EGP

test.describe('Products API', () => {
  test('REQ-SRC-01 search ignores case and outer spaces', async ({ request }) => {
    const response = await request.get('/api/products', { params: { q: '  usb ' } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([{ id: USB_CABLE, name: 'USB Cable', price: 100 }]);
  });

  test('REQ-SRC-02 search without a match returns an empty list', async ({ request }) => {
    const response = await request.get('/api/products', { params: { q: 'laptop' } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual([]);
  });
});

test.describe('Cart API', () => {
  for (const qty of [1, 10]) {
    test(`REQ-CRT-01 quantity ${qty} is accepted`, async ({ request }) => {
      const response = await request.post('/api/cart', { data: { id: USB_CABLE, qty } });
      expect(response.status()).toBe(200);
      expect(await response.json()).toMatchObject({ subtotal: 100 * qty });
    });
  }

  for (const qty of [0, 11, 1.5]) {
    test(`REQ-CRT-01 quantity ${qty} is refused`, async ({ request }) => {
      const response = await request.post('/api/cart', { data: { id: USB_CABLE, qty } });
      expect(response.status()).toBe(422);
      expect(await response.json()).toEqual({ error: 'Choose a quantity from 1 to 10.' });
      const cart = await (await request.get('/api/cart')).json();
      expect(cart.items).toEqual([]);
    });
  }

  test('REQ-SHIP-01 shipping is 60 EGP just below 1,000 EGP', async ({ request }) => {
    await request.post('/api/cart', { data: { id: KEYBOARD, qty: 2 } });
    const response = await request.post('/api/cart', { data: { id: NOTEBOOK, qty: 1 } });
    expect(await response.json()).toMatchObject({ subtotal: 950, shipping: 60, total: 1010 });
  });

  test('REQ-SHIP-01 shipping is free at exactly 1,000 EGP', async ({ request }) => {
    const response = await request.post('/api/cart', { data: { id: POWER_BANK, qty: 2 } });
    expect(await response.json()).toMatchObject({ subtotal: 1000, shipping: 0, total: 1000 });
  });
});

test.describe('Coupon and order API', () => {
  test('REQ-CPN-01 SAVE10 takes 10% off from 500 EGP', async ({ request }) => {
    await request.post('/api/cart', { data: { id: POWER_BANK, qty: 1 } });
    const response = await request.post('/api/coupon', { data: { code: 'SAVE10' } });
    expect(response.status()).toBe(200);
    expect(await response.json()).toMatchObject({ discount: 50, shipping: 60, total: 510 });
  });

  test('REQ-CHK-01 a 10-digit mobile number is refused', async ({ request }) => {
    await request.post('/api/cart', { data: { id: USB_CABLE, qty: 1 } });
    const response = await request.post('/api/orders', { data: { name: 'Test Shopper', mobile: '0100000000' } });
    expect(response.status()).toBe(422);
    expect((await response.json()).error).toContain('11-digit mobile number');
  });

  test('REQ-ORD-01 an order keeps the cart total and empties the cart', async ({ request }) => {
    await request.post('/api/cart', { data: { id: USB_CABLE, qty: 2 } });
    const response = await request.post('/api/orders', { data: { name: 'Test Shopper', mobile: '01000000000' } });
    expect(response.status()).toBe(201);
    expect(await response.json()).toMatchObject({ number: expect.stringMatching(/^SG-\d+$/), total: 260 });
    expect(await (await request.get('/api/cart')).json()).toMatchObject({ items: [], total: 0 });
  });
});
