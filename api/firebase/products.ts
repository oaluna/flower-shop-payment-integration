import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { rtdb } from "./config"

export const productRouter = createRouter({
  list: publicQuery.query(async () => {
    const products = await rtdb();
    return products;
  }),

  getById: publicQuery
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      const product = await getProductById(input.id);
      return product;
    }),
});
