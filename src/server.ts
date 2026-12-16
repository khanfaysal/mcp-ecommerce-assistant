import { McpServer, ResourceTemplate } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";
import {
  checkProductStock,
  getAllProducts,
  getProductById,
  getProductsByCategoryName,
  searchProductsByName,
} from "./database/product.repository.js";

// Create MCP Server
function createServer(): McpServer {
  const server = new McpServer({
    name: "ecommerce-assistant",
    version: "1.0.0",
  });

  // ALL tools are registered here. Each tool corresponds to a specific functionality of the e-commerce assistant.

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

  // Register Get Products By Category Tool
  server.registerTool(
    "get_products_by_category",
    {
      description: "Retrieve all products belonging to a specific category.",

      inputSchema: {
        category: z.string().describe("The product category to search for."),
      },
    },

    async ({ category }) => {
      try {
        const productsByCategory = getProductsByCategoryName(category);

        return {
          content: [
            {
              type: "text",
              text:
                productsByCategory.length > 0
                  ? JSON.stringify(productsByCategory, null, 2)
                  : `No products found in category: ${category}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to retrieve products by category: ${
                error instanceof Error ? error.message : String(error)
              }`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // Register Check Product Stock Tool
  server.registerTool(
    "check_product_stock",
    {
      description: "Check the available stock quantity of a product.",

      inputSchema: {
        id: z.number().describe("The ID of the product to check stock for."),
      },
    },

    async ({ id }) => {
      try {
        const product = checkProductStock(id);

        return {
          content: [
            {
              type: "text",
              text: product
                ? JSON.stringify(product, null, 2)
                : `Product with ID ${id} not found.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Failed to check product stock: ${
                error instanceof Error ? error.message : String(error)
              }`,
            },
          ],
          isError: true,
        };
      }
    },
  );

  // ALL RESOURCES are registered here. Each resource corresponds to a specific data source or external service that the e-commerce assistant can interact with.

  // Register All Products Resource
  server.registerResource(
    "all-products",
    "products://all",
    {
      description: "Get all products from the ecommerce database.",
      mimeType: "application/json",
    },
    async (uri) => {
      try {
        const products = getAllProducts();

        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(products, null, 2),
            },
          ],
        };
      } catch (error) {
        throw new Error(
          `Failed to retrieve products: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    },
  );

  // Register Product Categories Resource
  server.registerResource(
    "product-categories",
    "products://categories",
    {
      description: "Get all unique product categories.",
      mimeType: "application/json",
    },
    async (uri) => {
      try {
        const products = getAllProducts();

        const categories = [
          ...new Set(products.map((product) => product.category)),
        ];

        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(categories, null, 2),
            },
          ],
        };
      } catch (error) {
        throw new Error(
          `Failed to retrieve product categories: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    },
  );

  // Register Store Information Resource
  server.registerResource(
    "store-information",
    "store://information",
    {
      description: "Get general information about the ecommerce store.",
      mimeType: "application/json",
    },
    async (uri) => {
      const storeInfo = {
        name: "MCP E-commerce Demo Store",
        description: "An example ecommerce store for MCP integration.",
        currency: "USD",
        platform: "MCP E-commerce Server",
      };

      return {
        contents: [
          {
            uri: uri.href,
            mimeType: "application/json",
            text: JSON.stringify(storeInfo, null, 2),
          },
        ],
      };
    },
  );

  // Register Single Product Resource Template
  server.registerResource(
    "single-product",
    new ResourceTemplate("products://{productId}", {
      list: undefined,
    }),
    {
      description: "Get a single product by its ID.",
      mimeType: "application/json",
    },
    async (uri, { productId }) => {
      try {
        const product = getProductById(Number(productId));

        if (!product) {
          throw new Error(`Product with ID ${productId} not found.`);
        }

        return {
          contents: [
            {
              uri: uri.href,
              mimeType: "application/json",
              text: JSON.stringify(product, null, 2),
            },
          ],
        };
      } catch (error) {
        throw new Error(
          `Failed to retrieve product: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    },
  );

  // All promts are registered here. Each prompt corresponds to a specific user interaction or query that the e-commerce assistant can handle.

  // Register Product Recommendation Prompt
  server.registerPrompt(
    "product-recommendation",
    {
      title: "Product Recommendation",
      description: "Generate product recommendations based on a category.",
      argsSchema: {
        category: z.string().describe("Product category"),
      },
    },
    async ({ category }) => {
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `Find products in the ${category} category.
        Analyze their prices and features.
        Recommend the most suitable products to the customer.
        Explain why each product is recommended.`,
                    },
                  },
                ],
              };
            },
          );

          // Register Product Comparison Prompt
          server.registerPrompt(
            "product-comparison",
            {
              title: "Product Comparison",
              description: "Compare products based on category and budget.",
              argsSchema: {
                category: z.string().describe("Product category"),
                budget: z.string().describe("Maximum budget"),
              },
            },
            async ({ category, budget }) => {
              return {
                messages: [
                  {
                    role: "user",
                    content: {
                      type: "text",
                      text: `Compare products in the ${category} category.

        The customer's maximum budget is ${budget}.

        Analyze product prices, features, and value for money.
        Identify the best options within the budget.
        Recommend the best product and explain why.`,
            },
          },
        ],
      };
    },
  );

  return server;
}

// Start MCP Server using STDIO
void serveStdio(createServer);

console.error("E-commerce MCP Server is running!");
