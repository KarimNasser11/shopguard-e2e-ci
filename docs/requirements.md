# ShopGuard requirements

Prices are in EGP. Shoppers check out as guests, so the shop has no accounts.

| ID | Requirement |
|---|---|
| REQ-SRC-01 | Search returns every product whose name contains the search text and no other product. Letter case and outer spaces are ignored. |
| REQ-SRC-02 | When no product matches, the page shows "No products found." |
| REQ-CRT-01 | A cart line holds a whole quantity from 1 to 10. Anything else is refused with "Choose a quantity from 1 to 10." and the cart does not change. |
| REQ-CRT-02 | An empty cart shows "Your cart is empty." |
| REQ-SHIP-01 | Shipping is 60 EGP when the subtotal is below 1,000 EGP and 0 EGP when the subtotal is 1,000 EGP or more. |
| REQ-CPN-01 | Coupon SAVE10 takes 10% off the subtotal when the subtotal is 500 EGP or more. |
| REQ-CPN-02 | A refused coupon leaves the total unchanged and shows the reason. |
| REQ-CHK-01 | Full name and an 11-digit mobile number that starts with 010, 011, 012 or 015 are required to place an order. |
| REQ-ORD-01 | The confirmation page shows the order number and the same total as the cart. |
