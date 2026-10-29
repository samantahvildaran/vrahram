export type CartItem = {
  product_id: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  image?: string;
  stock: number;
};

export type CartProductInput = {
  id: number;
  name: string;
  sku: string;
  price: number | string;
  stock_quantity: number | string;
  images?: Array<{
    url?: string;
  }>;
};
