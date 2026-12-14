import db from "./db.js";

export interface Product {
  id: number;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  category: string;
  created_at: string;
}

export function getAllProducts(): Product[] {
  const products = db.prepare("SELECT * FROM products").all() as Product[];
  return products;
}

export function getProductById(id: number): Product | undefined {
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as
    | Product
    | undefined;
  return product;
}

export function searchProductsByName(keyword: string): Product[] {
  const products = db
    .prepare("SELECT * FROM products WHERE name LIKE ? OR category LIKE ?")
    .all(`%${keyword}%`, `%${keyword}%`) as Product[];
  return products;
}
