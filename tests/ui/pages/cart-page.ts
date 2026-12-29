import type { Locator, Page } from '@playwright/test';

export class CartPage {
  readonly message: Locator;
  readonly subtotal: Locator;
  readonly discount: Locator;
  readonly shipping: Locator;
  readonly total: Locator;

  constructor(private readonly page: Page) {
    this.message = page.getByRole('status');
    this.subtotal = page.getByTestId('subtotal');
    this.discount = page.getByTestId('discount');
    this.shipping = page.getByTestId('shipping');
    this.total = page.getByTestId('total');
  }

  async open() {
    await this.page.goto('/cart');
  }

  async remove(product: string) {
    await this.page.getByRole('button', { name: `Remove ${product}` }).click();
  }

  async applyCoupon(code: string) {
    await this.page.getByLabel('Coupon code').fill(code);
    await this.page.getByRole('button', { name: 'Apply coupon' }).click();
  }

  async placeOrder(name: string, mobile: string) {
    await this.page.getByLabel('Full name').fill(name);
    await this.page.getByLabel('Mobile number').fill(mobile);
    await this.page.getByRole('button', { name: 'Place order' }).click();
  }
}
