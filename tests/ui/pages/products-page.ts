import { expect, type Locator, type Page } from '@playwright/test';

export class ProductsPage {
  readonly message: Locator;
  readonly items: Locator;

  constructor(private readonly page: Page) {
    this.message = page.getByRole('status');
    this.items = page.getByRole('list', { name: 'Products' }).getByRole('listitem');
  }

  async open() {
    await this.page.goto('/');
  }

  async search(text: string) {
    await this.page.getByLabel('Search products').fill(text);
    await this.page.getByRole('button', { name: 'Search' }).click();
  }

  async addToCart(product: string) {
    await this.page.getByRole('button', { name: `Add ${product} to cart` }).click();
    await expect(this.message).toHaveText(`${product} was added to your cart.`);
  }
}
