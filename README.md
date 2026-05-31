<div align="center">

# 🔥 Sizzle & Snap

### Real-Time Restaurant Management & Ordering Platform

A full-stack, real-time restaurant ecosystem — from customer self-ordering kiosk to kitchen display, cashier checkout, and admin command center — all connected through WebSockets for instant communication.

[![Laravel](https://img.shields.io/badge/Backend-Laravel%2011-FF2D20?style=for-the-badge&logo=laravel&logoColor=white)](https://laravel.com)
[![React](https://img.shields.io/badge/Frontend-React%2018-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Bundler-Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![WebSocket](https://img.shields.io/badge/Realtime-Laravel%20Reverb-FF6B35?style=for-the-badge&logo=websocket&logoColor=white)](#-real-time-architecture)
[![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)

> ⚠️ **This is a showcase repository.** Source code is private. This repo is for demonstration and portfolio purposes only.

---

</div>

## 📋 Table of Contents

- [Overview](#-overview)
- [Screenshots](#-screenshots)
  - [Customer Kiosk — Menu](#-customer-kiosk--menu)
  - [Order Tracking](#-real-time-order-tracking)
  - [Kitchen Order Board](#-kitchen-order-board)
  - [Cashier Checkout Point](#-cashier-checkout-point)
  - [Admin Dashboard](#-admin-revenue-dashboard)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Real-Time Architecture](#-real-time-architecture)
- [Contact](#-contact)

---

## 🚀 Overview

**Sizzle & Snap** is a high-performance, full-stack restaurant management platform designed for modern fast-food environments. It provides a complete end-to-end solution that connects every role in a restaurant — from the customer placing their order to the kitchen preparing it, the cashier processing payment, and the owner monitoring business performance.

Every interface is connected in real-time through **WebSockets (Laravel Reverb)**, meaning changes propagate instantly across all screens — no refreshing, no polling, no delays.

### The Problem It Solves

Traditional restaurant operations rely on disconnected systems — paper tickets, manual POS entries, and fragmented inventory tracking. Sizzle & Snap replaces all of that with a single, unified platform where:

- **Customers** browse, order, and track from a self-service kiosk
- **Kitchen staff** see orders the instant they're placed
- **Cashiers** process payments efficiently with full order context
- **Admins** monitor sales, inventory, and performance in real-time

---

## 📸 Screenshots

### 🛒 Customer Kiosk — Menu

The customer-facing ordering interface features a clean, modern design with dynamic category navigation, real-time product search, and high-quality product imagery. Items are clearly labeled with pricing, descriptions, and **stock availability** (items show "Out of Stock" badges when unavailable). Popular items are highlighted to guide customer choices.

<div align="center">
  <img src="menu.png" width="100%" alt="Customer Kiosk — Menu Interface" />
  <br/>
  <em>Interactive menu with category sidebar, product cards, popularity badges & stock indicators</em>
</div>

<br/>

---

### 📍 Real-Time Order Tracking

After placing an order, customers can track its progress through every stage — **Waiting for Payment → Paid → In Preparation → Ready for Pickup → Completed** — all updating in real-time via WebSockets. The order summary panel shows a full itemized breakdown including subtotal, tax calculation (8.5%), and grand total. Customers also see which pickup location to head to.

<div align="center">
  <img src="order tracking by customer.png" width="100%" alt="Real-Time Order Tracking" />
  <br/>
  <em>Live order status timeline with itemized summary, tax breakdown & pickup location</em>
</div>

<br/>

---

### 🍳 Kitchen Order Board

The Kitchen Display System (KDS) is designed for speed and clarity. Orders are organized into a **Kanban-style board** with three columns:

| Column | Purpose |
|--------|---------|
| **🍔 New Incoming** | Fresh orders just placed by customers |
| **🔥 Sizzling & Cooking** | Orders currently being prepared on the grill |
| **✅ Ready for Pickup** | Completed orders waiting to be handed to customers |

Kitchen staff can advance orders with a single tap — **"Sizzle & Cook"** to start preparation, **"Call at Counter"** to notify customers, and **"Delivered / Handed Over"** to mark completion. A live connection indicator and auto-refresh badge confirm real-time sync.

<div align="center">
  <img src="kitchen staff menu.png" width="100%" alt="Kitchen Order Board" />
  <br/>
  <em>Kanban-style kitchen display — New Incoming → Sizzling & Cooking → Ready for Pickup</em>
</div>

<br/>

---

### 💰 Cashier Checkout Point

The cashier terminal provides a streamlined payment processing interface. The left panel shows an **Orders Queue** with active orders waiting for payment, each displaying the customer name, phone number, total amount, and item count. Clicking an order reveals the full breakdown on the right panel with options to process payment via **Card (Slide Terminal)** or **Cash (Collect Cash)**.

<div align="center">
  <img src="cachier dashboard.png" width="100%" alt="Cashier Checkout Point" />
  <br/>
  <em>Split-view cashier terminal — order queue (left) with detailed checkout panel (right)</em>
</div>

<br/>

---

### 📊 Admin Revenue Dashboard

The admin command center gives restaurant owners a complete birds-eye view of their operation:

- **KPI Cards** — Today's Sales, Total Orders, and Average Order Value at a glance
- **Weekly Performance Chart** — Visual revenue trend line with percentage change indicators
- **Real-Time Stock Alerts** — Automatic notifications when products hit low-stock thresholds or sell out entirely, with a bulk-disable action button
- **Popular Selling Items** — Ranked leaderboard of top-performing menu items with order counts

Beyond the dashboard, the admin portal provides full **CRUD management** for Products, Categories, Orders, Coupon Codes, Store Locations, and Bundle Deals — all accessible from the top navigation bar.

<div align="center">
  <img src="admin revenue dashboard.png" width="100%" alt="Admin Revenue Dashboard" />
  <br/>
  <em>Admin command center — KPIs, weekly trends, stock alerts & top sellers</em>
</div>

<br/>

---

## ✨ Features

### Customer Experience
| Feature | Description |
|---------|-------------|
| **Interactive Menu** | Browse products by category with real-time search and filtering |
| **Product Cards** | High-quality images, descriptions, pricing, and stock/popularity badges |
| **Premium Bundle Deals** | Curated meal packages with calculated savings percentages |
| **Live Order Tracking** | Real-time status timeline from payment to pickup — powered by WebSockets |
| **Coupon System** | Apply promotional discount codes at checkout |
| **Multi-Location Support** | View and select pickup from multiple store locations |

### Kitchen Operations
| Feature | Description |
|---------|-------------|
| **Kanban Order Board** | Three-column workflow: New → Cooking → Ready |
| **Instant Order Arrival** | New orders appear on screen the moment they're placed |
| **One-Tap Progression** | Advance order status with a single button press |
| **Auto-Refresh** | Live WebSocket connection with visual connectivity indicator |

### Cashier Terminal
| Feature | Description |
|---------|-------------|
| **Order Queue** | All pending payment orders in a searchable list |
| **Split-View Layout** | Order queue + detailed checkout panel side by side |
| **Dual Payment Methods** | Card terminal swipe or cash collection |
| **Order Search** | Find orders by ID or customer name |

### Admin Dashboard
| Feature | Description |
|---------|-------------|
| **Revenue Analytics** | Daily sales, order count, and average order value KPIs |
| **Performance Charts** | Weekly trend visualization with percentage change |
| **Stock Alerts** | Real-time low-stock and sold-out notifications |
| **Top Sellers** | Ranked product leaderboard by order volume |
| **Full CRUD** | Manage Products, Categories, Orders, Coupons, Locations, and Bundles |

---

## 🛠 Tech Stack

### Backend — *The Brain*
| Technology | Purpose |
|------------|---------|
| **Laravel 11** | RESTful API framework (PHP 8.2+) |
| **Laravel Reverb** | Native WebSocket server for real-time broadcasting |
| **Eloquent ORM** | Database abstraction and query building |
| **Laravel Queues** | Background job processing for non-blocking broadcasts |
| **PostgreSQL** | Primary relational database |

### Frontend — *The Beauty*
| Technology | Purpose |
|------------|---------|
| **React 18** | Component-based UI library |
| **Vite** | Lightning-fast dev server and build tool |
| **Tailwind CSS** | Utility-first CSS framework for rapid UI development |
| **Framer Motion** | Premium animations and micro-interactions |
| **Lucide Icons** | Clean, consistent icon set |
| **Context API** | Global state management with real-time sync |

---

## ⚡ Real-Time Architecture

Sizzle & Snap uses **Laravel Reverb** (Laravel's first-party WebSocket server) to create a fully real-time experience across every interface. Here's how an order flows through the system:

```
┌──────────────┐    HTTP POST     ┌──────────────┐    WebSocket     ┌──────────────────┐
│   Customer   │ ───────────────► │   Laravel    │ ──────────────► │  Kitchen Display │
│    Kiosk     │                  │   Backend    │                  │     (KDS)        │
└──────────────┘                  └──────┬───────┘                  └──────────────────┘
                                         │
                                         │ WebSocket
                                         │
                              ┌──────────▼──────────┐
                              │  Cashier Terminal   │
                              └──────────┬──────────┘
                                         │
                                         │ Status Update (WebSocket)
                                         │
                              ┌──────────▼──────────┐
                              │  Customer Tracker   │
                              │  (Live Timeline)    │
                              └─────────────────────┘
```

**How it works:**
1. **Customer places an order** → HTTP request hits the Laravel API
2. **Laravel broadcasts an event** → The `ORDER_CREATED` event is pushed to the Reverb WebSocket server
3. **Kitchen sees it instantly** → The KDS listens on the orders channel and renders the new ticket
4. **Cashier gets notified** → Payment queue updates in real-time
5. **Kitchen updates status** → Each status change broadcasts back to the customer's tracking page
6. **Customer sees live updates** → The order timeline animates through each stage automatically

No polling. No refreshing. Pure real-time.

---

## 📬 Contact

**Zakaria** — [GitHub Profile](https://github.com/zakaria0dev)

---

<div align="center">
  <sub>Built with ❤️ using Laravel, React & WebSockets</sub>
</div>
