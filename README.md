# KorosWebMachine - E-Commerce Platform

<div align="center">

[![PHP](https://img.shields.io/badge/PHP-8.2+-0071C5?style=flat-square&logo=php)](https://www.php.net/)
[![React](https://img.shields.io/badge/React-19.2-61DAFB?style=flat-square&logo=react)](https://react.dev/)
[![Laravel](https://img.shields.io/badge/Laravel-12.0-FF2D20?style=flat-square&logo=laravel)](https://laravel.com/)
[![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

A modern e-commerce platform with API-First architecture, real-time communication support, and comprehensive product management.

</div>

---

## 📋 Table of Contents
- [Introduction](#-introduction)
- [Key Features](#-key-features)
- [System Requirements](#-system-requirements)
- [Installation](#-installation)
- [Project Structure](#-project-structure)
- [Usage](#-usage)
- [API Documentation](#-api-documentation)
- [Technology Stack](#-technology-stack)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Introduction

**KorosWebMachine** is a comprehensive e-commerce application built with modern architecture, clearly separating the Backend (REST API) from the Frontend (React SPA). The application supports:

- ✅ Complete product, category, and brand management
- ✅ Smart shopping cart and order system
- ✅ Secure user authentication (OTP + Token)
- ✅ Real-time chat between customers and support
- ✅ Product reviews and comments
- ✅ Wishlist functionality
- ✅ Queue processing for background tasks
- ✅ Centralized admin management

---

## ✨ Key Features

### For Customers (Client)
- 🛍️ Browse and search products by category and brand
- 🛒 Real-time shopping cart management
- 💳 Checkout and order tracking
- ⭐ Rate products and write reviews
- ❤️ Save favorite products
- 💬 Live chat with customer support
- 👤 Manage profile and delivery addresses

### For Administrators (Admin)
- 📊 Dashboard analytics overview
- 📦 Product management (CRUD)
- 🏷️ Category and brand management
- 👥 User management
- 📋 Order management
- 💬 Customer support via chat

---

## 🔧 System Requirements

### Backend
- **PHP**: 8.2 or higher
- **Composer**: 2.0 or higher
- **Database**: MySQL 8.0+ or PostgreSQL 12+
- **Node.js**: 18+ (for Vite build)

### Frontend
- **Node.js**: 18 or higher
- **npm**: 9+ or **yarn**

### Optional
- **Redis**: For caching and queue
- **Pusher**: For real-time communication (or use alternative broadcast driver)

---

## 📦 Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd KorosWebMachine
```

### 2. Setup Backend (Laravel)

```bash
cd Backend

# Install dependencies
composer install

# Copy .env file
cp .env.example .env

# Generate application key
php artisan key:generate

# Run migrations
php artisan migrate

# (Optional) Seed database
php artisan db:seed

# Install npm dependencies
npm install

# Build assets
npm run build
```

### 3. Setup Frontend (React)

```bash
cd ../Frontend

# Install dependencies
npm install

# Create .env file if needed
# cp .env.example .env
```

### 4. Configure Environment Variables

**Backend (.env):**
```env
APP_NAME=KorosWebMachine
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=koros_db
DB_USERNAME=root
DB_PASSWORD=

# Pusher Config (if using real-time)
PUSHER_APP_ID=
PUSHER_APP_KEY=
PUSHER_APP_SECRET=
PUSHER_APP_CLUSTER=mt1

# API Configuration
SANCTUM_STATEFUL_DOMAINS=localhost:5173
```

**Frontend (.env or env.local):**
```env
VITE_API_URL=http://localhost:8000/api
VITE_PUSHER_APP_KEY=
VITE_PUSHER_CLUSTER=mt1
```

---

## 🚀 Usage

### Development Mode (Auto Reload Enabled)

**Option 1: Using integrated npm script**

```bash
cd Backend
npm run dev
```

This script will run simultaneously:
- Laravel Development Server (port 8000)
- Queue listener
- Vite dev server

**Option 2: Run each service separately**

Terminal 1 - Backend:
```bash
cd Backend
php artisan serve
```

Terminal 2 - Queue (optional):
```bash
cd Backend
php artisan queue:listen --tries=1
```

Terminal 3 - Frontend:
```bash
cd Frontend
npm run dev
```

### Production Build

**Backend:**
```bash
cd Backend
composer install --optimize-autoloader --no-dev
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

**Frontend:**
```bash
cd Frontend
npm run build
```

---

## 📁 Project Structure

```
KorosWebMachine/
├── Backend/                    # Laravel API Backend
│   ├── app/
│   │   ├── Events/            # Application Events
│   │   │   ├── CartUpdatedEvent.php
│   │   │   ├── MessageSentEvent.php
│   │   │   ├── OrderUpdatedEvent.php
│   │   │   ├── ProductUpdatedEvent.php
│   │   │   └── WishlistUpdatedEvent.php
│   │   ├── Http/
│   │   │   ├── Controllers/
│   │   │   │   ├── Admin/     # Admin controllers
│   │   │   │   ├── Client/    # Client controllers
│   │   │   │   ├── Auth/      # Authentication
│   │   │   │   └── ChatController.php
│   │   ├── Models/            # Database Models
│   │   │   ├── Product.php
│   │   │   ├── Order.php
│   │   │   ├── Cart.php
│   │   │   ├── User.php
│   │   │   ├── Category.php
│   │   │   ├── Brand.php
│   │   │   ├── Chat/         # Chat & Messaging
│   │   │   └── ...
│   │   ├── Mail/              # Email Templates
│   │   ├── Providers/         # Service Providers
│   │   └── observer/          # Model Observers
│   ├── config/                # Configuration Files
│   ├── database/
│   │   ├── migrations/        # Database Migrations
│   │   ├── seeders/          # Database Seeders
│   │   └── factories/        # Model Factories
│   ├── routes/
│   │   ├── api.php           # API Routes
│   │   ├── web.php           # Web Routes
│   │   ├── channels.php      # Broadcasting Channels
│   │   └── console.php       # Console Commands
│   ├── storage/              # Files, Logs, Cache
│   ├── tests/                # Unit & Feature Tests
│   ├── composer.json
│   ├── package.json
│   └── README.md
│
├── Frontend/                  # React SPA Frontend
│   ├── src/
│   │   ├── api/             # API Integration
│   │   ├── assets/          # Static Assets
│   │   ├── component/       # Reusable Components
│   │   ├── context/         # React Context
│   │   ├── hook/            # Custom Hooks
│   │   ├── page/            # Page Components
│   │   ├── style/           # Global Styles
│   │   ├── utils/           # Utility Functions
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── public/              # Public Assets
│   ├── package.json
│   ├── vite.config.js
│   ├── eslint.config.js
│   └── index.html
│
├── TemplatePrompt/          # HTML Templates (Reference)
│   ├── Admin/               # Admin Templates
│   ├── Client/              # Client Templates
│   │   ├── home.html
│   │   ├── products.html
│   │   ├── product-details.html
│   │   ├── cart.html
│   │   ├── checkout.html
│   │   ├── order-tracking.html
│   │   ├── wishlist.html
│   │   ├── profile.html
│   │   ├── profile-edit.html
│   │   ├── pc-builder.html
│   │   └── feedback.html
│   └── css/                 # Template Styles
│
└── README.md               # This File
```

---

## 📚 Models & Database

### Important Models

| Model | Description |
|-------|-------------|
| **User** | System users |
| **Product** | Retail products |
| **ProductImage** | Product images |
| **ProductVariant** | Product variants (sizes, colors, etc.) |
| **ProductSpec** | Product specifications |
| **ProductReview** | Product reviews |
| **Category** | Product categories |
| **Brand** | Product brands |
| **Cart** | User shopping carts |
| **CartItem** | Shopping cart items |
| **Order** | Customer orders |
| **OrderItem** | Order items |
| **Wishlist** | Wishlist items |
| **UserAddress** | Delivery addresses |
| **Conversation** | Chat conversations |
| **ChatMessage** | Chat messages |
| **Otp** | OTP authentication |

---

## 🔌 API Documentation

### Main Endpoints

#### Authentication
```
POST   /api/auth/register        - Register account
POST   /api/auth/login           - Login
POST   /api/auth/logout          - Logout
POST   /api/auth/send-otp        - Send OTP code
POST   /api/auth/verify-otp      - Verify OTP code
```

#### Products
```
GET    /api/products             - Product list
GET    /api/products/{id}        - Product details
POST   /api/products             - Create product (Admin)
PUT    /api/products/{id}        - Update product (Admin)
DELETE /api/products/{id}        - Delete product (Admin)
GET    /api/products/{id}/reviews - Product reviews
```

#### Cart
```
GET    /api/cart                 - Get cart
POST   /api/cart/add             - Add to cart
PUT    /api/cart/update/{id}     - Update cart
DELETE /api/cart/{id}            - Remove from cart
```

#### Orders
```
GET    /api/orders               - Order list
POST   /api/orders               - Create order
GET    /api/orders/{id}          - Order details
PUT    /api/orders/{id}          - Update order (Admin)
```

#### Chat
```
GET    /api/conversations        - Conversation list
POST   /api/conversations        - Create conversation
GET    /api/conversations/{id}/messages - Message history
POST   /api/messages             - Send message
```

*For detailed API documentation, see routes/api.php*

---

## 💻 Technology Stack

### Backend Stack
- **Framework**: Laravel 12.x
- **Language**: PHP 8.2+
- **Authentication**: Laravel Sanctum
- **Database ORM**: Eloquent
- **Real-time**: Pusher, Laravel Broadcasting
- **Queue**: Laravel Queue
- **Testing**: PHPUnit
- **Build Tool**: Vite (for Assets)

### Frontend Stack
- **Framework**: React 19.x
- **Build Tool**: Vite 7.x
- **Routing**: React Router DOM 7.x
- **Styling**: Tailwind CSS 4.x
- **HTTP Client**: Axios
- **Real-time**: Laravel Echo + Pusher
- **Linting**: ESLint

### Additional
- **Database**: MySQL/PostgreSQL
- **Package Manager**: Composer (Backend), npm/yarn (Frontend)

---

## 🧪 Testing

### Backend Testing

```bash
cd Backend

# Run all tests
composer test

# Run with coverage
php artisan test --coverage

# Run specific test
php artisan test tests/Feature/AuthTest.php
```

### Frontend Testing

```bash
cd Frontend

# Linting
npm run lint

# (Optional) Run unit tests if available
npm test
```

---

## 📝 Useful Scripts

### Backend (composer scripts)
```bash
composer setup    # Full setup (migrations, build, etc.)
composer dev      # Run development mode
composer test     # Run tests
```

### Frontend (npm scripts)
```bash
npm run dev       # Run development server
npm run build     # Build production
npm run lint      # Lint code
npm run preview   # Preview build
```

---

## 🔐 Security

- ✅ CORS Configuration
- ✅ CSRF Protection
- ✅ Rate Limiting
- ✅ Password Hashing (bcrypt)
- ✅ Token-based Authentication (Sanctum)
- ✅ Input Validation & Sanitization
- ✅ SQL Injection Prevention (Eloquent ORM)

**Note:** Make sure to update `.env` and enable HTTPS on production.

---

## 📞 Support & Contact

If you encounter issues or have questions:

1. Check logs in `Backend/storage/logs/`
2. Review configuration in `Backend/config/`
3. Run migrations if you just cloned the project
4. Check environment variables in `.env`

---

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Development Guidelines

- Follow PSR-12 (PHP) and Airbnb (JavaScript) style guides
- Write tests for new features
- Update documentation
- Don't commit `.env` files

---

## 📜 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Laravel Community](https://laravel.com)
- [React Community](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)

---

**Last Updated**: March 20, 2026

For more information and updates, visit the project repository.
