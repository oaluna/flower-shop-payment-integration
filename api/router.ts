import { createRouter, publicQuery } from "./middleware";
import { dbProductRouter } from "./db/products";
import { stripeRouter } from "./stripe/checkout";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  
  // Product routes (from MySQL database)
  product: dbProductRouter,
  
  // Stripe checkout routes
  stripe: stripeRouter,
});

export type AppRouter = typeof appRouter;
