import { z } from "zod";
import Stripe from "stripe";
import { createRouter, publicQuery } from "../middleware";
import dotenv from "dotenv";
dotenv.config();

// Initialize Stripe
const stripe = new Stripe(process.env.VITE_STRIPE_SECRET_KEY || "", {
  apiVersion: "2026-04-22.dahlia",
});

export const stripeRouter = createRouter({
  createSession: publicQuery
    .input(
      z.object({
        items: z.array(
          z.object({
            name: z.string(),
            price: z.number(),
            quantity: z.number(),
            image: z.string().optional(),
          })
        ),
        successUrl: z.string(),
        cancelUrl: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const { items, successUrl, cancelUrl } = input;

      // Create line items for Stripe
      const lineItems = items.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name,
            images: item.image ? [item.image] : undefined,
          },
          unit_amount: Math.round(item.price * 100), // Convert to cents
        },
        quantity: item.quantity,
      }));

      // Create checkout session
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: successUrl,
        cancel_url: cancelUrl,
        shipping_address_collection: {
          allowed_countries: ["US", "CA", "VN"],
        },
        phone_number_collection: {
          enabled: true,
        },
      });

      return { sessionId: session.id, url: session.url };
    }),

  getSession: publicQuery
    .input(z.object({ sessionId: z.string() }))
    .query(async ({ input }) => {
      const session = await stripe.checkout.sessions.retrieve(input.sessionId, {
        expand: ["line_items", "customer"],
      });
      return session;
    }),
});
