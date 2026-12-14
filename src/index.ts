import {
  getAllProducts,
  getProductById,
  searchProductsByName,
} from "./database/product.repository.js";

function main() {
  const products = getAllProducts();
  console.log("Products:", products);
  console.table(products);

  console.log("Total Products:", products.length);

  console.log(getProductById(1));
  console.log(searchProductsByName("Samsung Galaxy S25"));
}
main();
