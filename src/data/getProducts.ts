import type { ProductType } from "../types/product.type.js";

async function getProducts(): Promise<ProductType[]> {
  const products: ProductType[] = [
    { id: 1, name: "Product 1" },
    { id: 2, name: "Product 2" },
    { id: 3, name: "Product 3" },
  ];

  await new Promise((resolve) => setTimeout(resolve, 2000));

  return products;
}

export default getProducts;
