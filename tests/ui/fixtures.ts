import { test as base } from '@playwright/test';
import { CartPage } from './pages/cart-page';
import { ProductsPage } from './pages/products-page';

export const test = base.extend<{ productsPage: ProductsPage; cartPage: CartPage }>({
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
});
export { expect } from '@playwright/test';
