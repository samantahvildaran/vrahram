import type { CartItem, CartProductInput } from "@/types/cart.types";

const CART_KEY = "vrahram_cart";

export const readCart = (): CartItem[] => {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY) || "[]");
  } catch {
    return [];
  }
};

export const writeCart = (items: CartItem[]) => {
  localStorage.setItem(CART_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event("cart-updated"));
};

export const addCartItem = (product: CartProductInput) => {
  const items = readCart();
  const current = items.find((item) => item.product_id === product.id);
  const stock = Number(product.stock_quantity);

  if (current) {
    current.quantity = Math.min(current.quantity + 1, stock);
  } else {
    items.push({
      product_id: product.id,
      name: product.name,
      sku: product.sku,
      price: Number(product.price),
      quantity: 1,
      image: product.images?.[0]?.url,
      stock,
    });
  }

  writeCart(items);
};
