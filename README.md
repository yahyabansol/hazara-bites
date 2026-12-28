# Hazara Bites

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
