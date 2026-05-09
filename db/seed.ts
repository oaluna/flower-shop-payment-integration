import { drizzle } from "drizzle-orm/mysql2";
import { createConnection } from "mysql2/promise";
import * as schema from "./schema";
import { env } from "../api/lib/env";

// Product data from the JSON file
const productsData = [
  {
    name: "Cosmopolitan Bouquet",
    description: "A mix seasonal bloom wrapped stylist wrapped.",
    price: "79",
    category: "Anytime & Any Occasion",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/cosmopolitan",
  },
  {
    name: "5'' City Centerpiece - small",
    description: "An arrangement for the centerpiece table.",
    price: "59",
    category: "Anytime & Any Occasion",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/city-centerpiece",
  },
  {
    name: "Metropolitan in Glass Water Vase",
    description: "A minimalist art design for home decor arrange in unique ceramic vase.",
    price: "109",
    category: "Anytime & Any Occasion",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/metropolitan",
  },
  {
    name: "Mini Succulent Garden",
    description: "Small succulent arrangement in a pot.",
    price: "55",
    category: "Anytime & Any Occasion",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/succulent-garden",
  },
  {
    name: "The Art of Bouquet",
    description: "Custom luxury arrangement (Please give 24hrs notice).",
    price: "225",
    category: "Special Made to Order",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/art-of-bouquet",
  },
  {
    name: "Tropical Bali Dance",
    description: "Tropical themed floral arrangement (Please give 24hrs notice).",
    price: "179",
    category: "Special Made to Order",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/tropical-bali-dance",
  },
  {
    name: "Your Favorite Choices of Bloom",
    description: "A classic and chic arrangement in one of one: Rose, Lily, Tulips, Sunflowers, Anemone, Orchids, Peonies, Lisianthus.",
    price: "275",
    category: "Special Made to Order",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/chic-arrangement",
  },
  {
    name: "Blushing Peony (seasonal)",
    description: "Stunning arrangement of fresh peonies.",
    price: "209",
    category: "Featured",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/peony",
  },
  {
    name: "Gift Box Arrangement",
    description: "Elegantly boxed floral gift.",
    price: "125",
    category: "Featured",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/gift-box",
  },
  {
    name: "Classic Rose Centerpiece",
    description: "Traditional rose arrangement.",
    price: "40",
    category: "Featured",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/roses-centerpiece",
  },
  {
    name: "Ikebana",
    description: "Japanese-inspired floral design.",
    price: "279",
    category: "New Arrangements",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/v1776897505/glowingflowers.shop/art-of-bouquet.jpg",
  },
  {
    name: "Contemporary (minimalis)",
    description: "Contemporary floral arrangement.",
    price: "179",
    category: "New Arrangements",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/contemporary",
  },
  {
    name: "Yellow Meadow Bouquet",
    description: "A bright and cheerful bouquet featuring yellow meadow flowers.",
    price: "69",
    category: "Special Made to Order",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/yellow-meadow",
  },
  {
    name: "City Hall Orchid (2 stems of Phaenalepsis)",
    description: "Elegant arrangement featuring 2 stems of Phalaenopsis orchids.",
    price: "149",
    category: "Special Made to Order",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/v1776897516/glowingflowers.shop/city-hall-orchid.jpg",
  },
  {
    name: "7'' Half Dozen Roses/Tulips Centerpiece",
    description: "A classic 7-inch centerpiece with a half dozen roses or tulips.",
    price: "169",
    category: "Anytime & Any Occasion",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/tulips",
  },
  {
    name: "Birthday Package",
    description: "Complete birthday floral package including 1 bouquet, 2 centerpieces, and 1 welcome arrangement.",
    price: "750",
    category: "Events",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/v1776897505/glowingflowers.shop/Apr_22_2026_3_09_35_2_ntsund.jpg",
  },
  {
    name: "Wedding Package",
    description: "Comprehensive wedding floral package with bridal and bridesmaid bouquets, centerpieces, and a welcome arrangement.",
    price: "1750",
    category: "Events",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/wedding",
  },
  {
    name: "Funeral Package",
    description: "Respectful funeral package including a half cascade, 2 praying table arrangements, and 1 cross photo frame.",
    price: "2250",
    category: "Events",
    imageUrl: "https://res.cloudinary.com/dgdnpkfun/image/upload/e_background_removal/f_png/glowingflowers.shop/funeral",
  },
];

async function seed() {
  console.log("Seeding database...");

  const connection = await createConnection(env.databaseUrl);
  const db = drizzle(connection, { schema, mode: "planetscale" });

  // Clear existing products
  await db.delete(schema.products);
  console.log("Cleared existing products");

  // Insert all products
  for (const product of productsData) {
    await db.insert(schema.products).values({
      name: product.name,
      description: product.description,
      price: product.price,
      category: product.category,
      imageUrl: product.imageUrl,
    });
    console.log(`Inserted: ${product.name}`);
  }

  console.log("Seeding complete!");
  await connection.end();
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
