# Hazara Bites

## Vercel storefront

The public preview lives in `menu/`. Run `node build-menu.mjs` and then `python3 -m http.server 8080 --directory menu`. The dependency-free build reads sample dishes and area fees from the existing server seed. The tile order for the two generated food illustration sheets is in the build script. Keep catalog.js generated. The mascot and dish images are illustrative.

Saved dishes, delivery area and bag quantities stay in this browser. The preview never places an order or requests payment. Confirm the restaurant details and connect a persistent backend before enabling checkout. Only the menu folder is served by Vercel. The original Hatch client, kitchen tools, actions and migrations below require their native SDK and remain separate.

## Original application

Online ordering app for Hazara Bites, Abbottabad, built by **Bansol**.

## What it does

- Photo menu with search and category filters
- Cart with delivery fees by area and free delivery over Rs 1,500
- Checkout with Cash on Delivery, JazzCash, or Easypaisa
- Order codes with a live order-status timeline
- PIN-locked kitchen view for today's orders, revenue, order status, sold-out items, and price edits

## Status

The menu items and prices in the demo data are samples. They must be replaced with Hazara Bites' real menu, prices, delivery areas, payment details, and opening hours before the app is treated as final for customers.

Live preview: https://hazara-bites.vercel.app

## Repository notes

This public repository contains the application source and database migrations. It intentionally excludes the local database, owner PIN/test-order data, build output, audit screenshots, and third-party dish photos. Add licensed or restaurant-owned photos under `client/src/assets/` before building the client.

## Stack

- React + TypeScript
- TanStack Query
- Zod
- Drizzle ORM + SQL migrations
- Bun

