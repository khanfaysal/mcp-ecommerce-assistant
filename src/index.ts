import db from "./database/db";

function main() {
  const products = db.prepare("SELECT * FROM products").all();
  console.log("Products:", products);
  console.table(products);
}
main();
