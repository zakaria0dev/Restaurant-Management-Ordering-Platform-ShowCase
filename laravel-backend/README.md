# Sizzle & Snap Laravel Backend

This is the production-ready Laravel RESTful API migrated from Node.js Express.

## Prerequisites

- PHP 8.2+
- Composer
- A Database (PostgreSQL recommended, MySQL or SQLite also supported)

## Setup Instructions

1.  **Extract/Move Files**: Ensure all files are in your project root.
2.  **Install Dependencies**:
    ```bash
    composer install
    ```
3.  **Environment Configuration**:
    - Copy `.env.example` to `.env`.
    - Configure your database credentials in `.env`.
    - Set `BROADCAST_CONNECTION=reverb` (or `pusher` if using Pusher).
4.  **Generate App Key**:
    ```bash
    php artisan key:generate
    ```
5.  **Run Migrations**:
    ```bash
    php artisan migrate
    ```
6.  **Install Sanctum & Reverb**:
    ```bash
    php artisan install:api
    php artisan install:broadcasting
    ```
7.  **Start the Server**:
    ```bash
    php artisan serve
    ```
8.  **Start Reverb (Real-time events)**:
    ```bash
    php artisan reverb:start
    ```

## API Features

- **Authentication**: Uses Laravel Sanctum. Login at `/api/auth/login`.
- **Real-time**: Events are broadcasted on the `sizzle-snap-events` channel via Laravel Reverb.
- **Models**: Includes Categories, Products, Orders, Coupons, Locations, and StaffUsers.
