export type ProductCard = {
  id: number;
  title: string;
  price: number;
  image: string;
  rating: { rate: number; count: number };
};

export type ProductsPage = {
  items: ProductCard[];
  total: number;
  nextCursor: number | null;
};

export type ApiError = { error: string };
