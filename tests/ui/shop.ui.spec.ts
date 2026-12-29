import { test, expect } from './fixtures';

test.beforeEach(async ({ productsPage }) => {
  await productsPage.open();
});

test('REQ-SRC-01 search shows only matching products', async ({ productsPage }) => {
  await productsPage.search('mouse');
  await expect(productsPage.items).toHaveCount(1);
  await expect(productsPage.items).toContainText('Wireless Mouse');
});

test('REQ-SRC-02 search without a match shows a message', async ({ productsPage }) => {
  await productsPage.search('laptop');
  await expect(productsPage.message).toHaveText('No products found.');
  await expect(productsPage.items).toHaveCount(0);
});

test('REQ-CRT-02 removing the last product empties the cart', async ({ productsPage, cartPage }) => {
  await productsPage.addToCart('USB Cable');
  await cartPage.open();
  await expect(cartPage.subtotal).toHaveText('100 EGP');
  await cartPage.remove('USB Cable');
  await expect(cartPage.message).toHaveText('Your cart is empty.');
  await expect(cartPage.total).toHaveText('0 EGP');
});

test('REQ-SHIP-01 shipping is charged below 1,000 EGP', async ({ productsPage, cartPage }) => {
  await productsPage.addToCart('Keyboard');
  await cartPage.open();
  await expect(cartPage.shipping).toHaveText('60 EGP');
  await expect(cartPage.total).toHaveText('510 EGP');
});

test('REQ-SHIP-01 shipping is free at exactly 1,000 EGP', async ({ productsPage, cartPage }) => {
  await productsPage.addToCart('Power Bank');
  await productsPage.addToCart('Power Bank');
  await cartPage.open();
  await expect(cartPage.subtotal).toHaveText('1,000 EGP');
  await expect(cartPage.shipping).toHaveText('0 EGP');
  await expect(cartPage.total).toHaveText('1,000 EGP');
});

test('REQ-CPN-01 SAVE10 takes 10% off the subtotal', async ({ productsPage, cartPage }) => {
  await productsPage.addToCart('Power Bank');
  await cartPage.open();
  await cartPage.applyCoupon('SAVE10');
  await expect(cartPage.discount).toHaveText('50 EGP');
  await expect(cartPage.total).toHaveText('510 EGP');
});

test('REQ-CPN-02 SAVE10 is refused below 500 EGP', async ({ productsPage, cartPage }) => {
  await productsPage.addToCart('Keyboard');
  await cartPage.open();
  await cartPage.applyCoupon('SAVE10');
  await expect(cartPage.message).toHaveText('SAVE10 needs a subtotal of at least 500 EGP.');
  await expect(cartPage.total).toHaveText('510 EGP');
});

test('REQ-ORD-01 a guest can place an order', async ({ page, productsPage, cartPage }) => {
  await productsPage.addToCart('Wireless Mouse');
  await cartPage.open();
  await expect(cartPage.total).toHaveText('310 EGP');
  await cartPage.placeOrder('Test Shopper', '01000000000');
  await expect(page.getByRole('heading', { name: 'Order confirmation' })).toBeVisible();
  await expect(page.getByRole('status')).toHaveText(/^Thank you\. Your order number is SG-\d+\.$/);
  await expect(page.getByTestId(/total/)).toHaveText('310 EGP');
});
