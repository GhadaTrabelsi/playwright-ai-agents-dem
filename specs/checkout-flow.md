# Checkout Flow Test Plan - GreenKart

Author: Ghada Trabelsi

## Application Overview

This plan covers the main purchase journey on GreenKart: adding Brocolli and Cauliflower, opening the cart, proceeding to checkout, then simulating country selection. Scenarios include happy path, validations, and negative cases.

## Test Scenarios

### 1. Checkout Flow

**Seed:** `tests/seed.spec.ts`

#### 1.1. Happy path: Brocolli + Cauliflower to checkout

**File:** `tests/checkout/checkout-happy-path.spec.ts`

**Steps:**
  1. Open https://rahulshettyacademy.com/seleniumPractise/#/ with a clean session.
    - expect: The GREENKART page loads correctly.
    - expect: The cart counter shows Items: 0 and Price: 0.
  2. Add Brocolli - 1 Kg using the ADD TO CART button.
    - expect: Brocolli is added to cart.
    - expect: Items counter becomes 1.
    - expect: Total price reflects 120.
  3. Add Cauliflower - 1 Kg using ADD TO CART.
    - expect: Cauliflower is added to cart.
    - expect: Items counter becomes 2.
    - expect: Total price becomes 180 (120 + 60).
  4. Open mini-cart using Cart.
    - expect: Mini-cart shows Brocolli and Cauliflower.
    - expect: PROCEED TO CHECKOUT button is visible and enabled.
  5. Click PROCEED TO CHECKOUT.
    - expect: Checkout/cart page is displayed.
    - expect: Table contains both items with quantity 1 each.
    - expect: Summary shows Total Amount = 180 and Total After Discount = 180.
    - expect: Place Order button is visible.
  6. Click Place Order to open country selection.
    - expect: #/country page is displayed.
    - expect: Choose Country selector is present.
    - expect: Agree to the Terms & Conditions checkbox and Proceed button are visible.
  7. Select India from the country list.
    - expect: Combobox selected value becomes India.
    - expect: No blocking error appears before final submission.

#### 1.2. Country checkout functional validation

**File:** `tests/checkout/checkout-country-validation.spec.ts`

**Steps:**
  1. On the country page, keep Select as value, then click Proceed (with terms checked).
    - expect: Flow should be blocked, or validation feedback should indicate a valid country is required.
  2. Select India but do not check Agree to the Terms & Conditions, then click Proceed.
    - expect: Flow should be blocked, or an alert should indicate terms acceptance is required.
  3. Check the terms checkbox after selecting the country, then click Proceed (simulation).
    - expect: Flow becomes submittable without immediate UI blocking.

#### 1.3. Edge cases and robustness

**File:** `tests/checkout/checkout-edge-cases.spec.ts`

**Steps:**
  1. Remove one item from mini-cart before checkout, then verify totals.
    - expect: Items and Price are recalculated correctly.
    - expect: Checkout contains only remaining products.
  2. Use product search to filter Brocolli/Cauliflower, then add to cart.
    - expect: Filtering does not break add-to-cart behavior.
    - expect: Correct products are added despite filtering.
  3. Navigate back from country page to cart.
    - expect: Cart state is preserved.
    - expect: Total remains consistent after navigation.
