# 🔥 Sizzle & Snap: Premium Self-Ordering Kiosk & Management System

<div align="center">
  <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuC7LmIOyd2eDxLtUEtc6JMwy_OdR3IE6L3mp4wlAOgUQTSSf8OPfv0cjFJ6UPppGsg0iyuHZsI9wmAfs7B2eYkg-YMoyMCg8alle2OgJOScZsSucAs-0tl1QgG7UywV7ywbYq-bDSBIe0MxKTXAPg95Kkry_tMFlyJea7ddWNHiGqwDghxmYMcytBOdtiZHyNErl3mgRKZ0dHsm77YPY9iBItTpAztDiSAK5uLX8xo-8EkHlmvI0W6F0mhCR0yhjJ9s8SK8qv2lYltH" width="100%" alt="Sizzle and Snap Banner" />
</div>

## 🚀 Overview
**Sizzle & Snap** is a high-performance, full-stack restaurant management system designed for modern fast-food environments. It features a stunning customer self-ordering kiosk, a real-time kitchen display system, a dedicated cashier payment portal, and a comprehensive administrative command center.

The platform leverages **Laravel 11** for a robust backend and **React (Vite)** for a fluid, ultra-responsive frontend, unified by **WebSockets** for instant inter-component communication.

---

## ✨ Core Features

### 🛒 Customer Kiosk
- **Interactive Menu**: Dynamic category browsing and real-time product search.
- **Premium Bundle Deals**: Exclusive meal packages with calculated savings percentages.
- **Live Order Tracking**: Customers can monitor their order status from "In Preparation" to "Ready for Pickup" in real-time.
- **Coupon System**: Support for promotional discount codes at checkout.

### 🍱 Management Portals
- **Admin Dashboard**: Full control over menu items, categories, store locations, coupons, and bundle deals. Includes live sales analytics and stock alerts.
- **Kitchen Display System (KDS)**: Real-time update channel for chefs to manage prep queues and notify customers when food is ready.
- **Cashier Terminal**: High-speed payment processing interface for handling card and cash transactions.

---

## 🛠 Tech Stack

### Backend (The Brain)
- **Framework**: Laravel 11 (PHP 8.2+)
- **Broadcasting**: Laravel Reverb (WebSocket Server)
- **Queues**: Database-backed Job Queue for non-blocking broadcasts.
- **Database**: PostgreSQL / MySQL support via Eloquent ORM.

### Frontend (The Beauty)
- **Library**: React 18 with Vite
- **Styling**: Tailwind CSS & Lucide Icons
- **State Management**: Context-based Global Store with real-time sync.
- **Animations**: Framer Motion for premium UI transitions.

---

## 📦 Installation & Setup

### 1. Prerequisites
- PHP 8.2+ & Composer
- Node.js & npm
- XAMPP / Local Database Server

### 2. Backend Setup
```bash
cd laravel-backend
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Real-time Services
Ensure these processes are running simultaneously:
- **WebSocket Server**: `php artisan reverb:start`
- **Queue Worker**: `php artisan queue:work`
- **API Server**: `php artisan serve`

---

## 🔐 Default Credentials
- **Admin**: `admin` / `admin`
- **Cashier**: `cashier` / `sizzle`
- **Kitchen**: `kitchen` / `sizzle`

---
<div align="center">
  Generated with ❤️ by Antigravity for Sizzle & Snap
</div>
