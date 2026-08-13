import fs from "fs";
import path from "path";

export function appendProductToJson(product: any, fileName: string = "ProductsDB.json") {
  const dirPath = path.join(process.cwd(), "src", "data");
  const filePath = path.join(dirPath, fileName);

  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  let products = [];
  if (fs.existsSync(filePath)) {
    const fileContent = fs.readFileSync(filePath, "utf-8");
    if (fileContent.trim()) {
      try {
        products = JSON.parse(fileContent);
      } catch (e) {
        console.error("Error parsing existing JSON file, starting fresh.", e);
      }
    }
  }

  // Ensure unique by slug
  const existingIndex = products.findIndex((p: any) => p.slug === product.slug);
  if (existingIndex > -1) {
    products[existingIndex] = product; // Update
  } else {
    products.push(product); // Add
  }

  fs.writeFileSync(filePath, JSON.stringify(products, null, 2), "utf-8");
  console.log(`Saved product "${product.name}" to ${fileName}. Total products: ${products.length}`);
}
