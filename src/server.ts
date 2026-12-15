import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import {
  getProductById,
  searchProductsByName,
} from "./database/product.repository.js";

// Create MCP Server
function createServer(): McpServer {
  const server = new McpServer({
    name: "ecommerce-assistant",
    version: "1.0.0",
  });

  // Register Product Search Tool
  server.registerTool(
    "search_products",
    {
      description:
        "Search for products by product name or category in the ecommerce database.",

      inputSchema: z.object({
        keyword: z
          .string()
          .min(1)
          .describe("Product name or category to search for"),
      }),
    },

    async ({ keyword }) => {
      try {
        const products = searchProductsByName(keyword);

        return {
          content: [
            {
              type: "text",
              text:
                products.length > 0
                  ? JSON.stringify(products, null, 2)
                  : `No products found for: ${keyword}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Product search failed: ${
                error instanceof Error ? error.message : String(error)
              }`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Register Product Details Tool
  server.registerTool(
    "get_product_by_id",
    {
      description: "Get complete product details using a product ID.",

      inputSchema: z.object({
        id: z.number().int().positive().describe("The ID of the product"),
      }),
    },

    async ({ id }) => {
      try {
        const product = getProductById(id);

        if (!product) {
          return {
            content: [
              {
                type: "text",
                text: `Product with ID ${id} not found.`,
              },
            ],
          };
        }

        return {
          content: [
            {
              type: "text",
              text: JSON.stringify(product, null, 2),
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to retrieve product: ${
                error instanceof Error ? error.message : String(error)
              }`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Register Get All Products Tool
  server.registerTool(
    "get_all_products",
    {
      description: "Retrieve all products from the ecommerce database.",
    },

    async () => {
      try {
        const products = getAllProducts();

        return {
          content: [
            {
              type: "text",
              text:
                products.length > 0
                  ? JSON.stringify(products, null, 2)
                  : "No products available in the database.",
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to retrieve products: ${
                error instanceof Error ? error.message : String(error)
              }`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  return server;
}

// Start MCP Server using STDIO
void serveStdio(createServer);

console.error("E-commerce MCP Server is running!");
