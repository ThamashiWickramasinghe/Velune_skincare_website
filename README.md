# VÉLUNE – Skincare E-Commerce Website

<p align="center">
  <strong>An Elegant Online Skincare Shopping Experience</strong>
</p>

VÉLUNE is a responsive skincare e-commerce website developed to provide customers with a convenient and user-friendly online shopping experience. The platform allows customers to explore skincare products from different brands, manage their shopping carts and wishlists, and place orders through multiple payment methods.

The system also includes an administrative dashboard for managing products, customers, orders, and sales information.

## ✨ Main Features

### Customer Features
- Customer registration and login.
- Browse skincare products by brand.
- Search and explore skincare products.
- View product details.
- Add products to the shopping cart.
- Manage wishlist items.
- Place orders through the checkout system.
- Cash on Delivery (COD).
- Bank Transfer payment option.
- View purchase history.

### Admin Features
- Secure admin login.
- Admin dashboard.
- Add, update, and manage skincare products.
- View and manage customer information.
- View and manage customer orders.
- Monitor purchasing information.
- Generate and view sales reports.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| HTML5 | Website structure |
| CSS3 | Styling and responsive design |
| JavaScript | Frontend functionality |
| PHP | Backend development |
| MySQL | Database management |
| WAMP Server | Local development environment |
| Git & GitHub | Version control |

## 📁 Project Structure

```text
Velune_skincare_website/
│
├── backend/
│   ├── admin/
│   ├── api/
│   │   └── admin/
│   ├── config/
│   └── uploads/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── admin/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── Shop.jsx
│   │   ├── shop.css
│   │   └── ...
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/ThamashiWickramasinghe/Velune_skincare_website.git
```

### 2. Configure the Backend

1. Copy the project backend folder into the WAMP `www` directory.
2. Start the WAMP server.
3. Open phpMyAdmin.
4. Create the MySQL database named `velune_db`.
5. Import the project's database SQL file.
6. Configure the database connection in the backend configuration file.

### 3. Run the Frontend

Open the frontend folder in the terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in the terminal, normally:

```text
http://localhost:5173
```

### 4. Backend URL

The local PHP backend API is configured to run through WAMP:

```text
http://localhost/velune/backend/api/
```

Make sure the frontend API configuration matches your local project folder.

## 🎨 Website Design

VÉLUNE uses a sophisticated skincare-inspired visual theme with:
- Warm brown and beige tones.
- White and neutral backgrounds.
- Elegant typography.
- Modern product presentation.
- Responsive layouts for desktop and mobile devices.

## 🔐 Payment Methods

The checkout system supports:
- **Cash on Delivery:** Payment is made when the order is delivered.
- **Bank Transfer:** Customers can select bank transfer. Orders remain pending until payment arrangements are verified.

## 👩‍💻 Developer

**Thamashi Wickramasinghe**

Software Engineering Undergraduate  
Cardiff Metropolitan University, UK

## 📌 Project

**VÉLUNE – Skincare E-Commerce Website**

GitHub Repository:  
https://github.com/ThamashiWickramasinghe/Velune_skincare_website

---

*Developed as a web-based skincare e-commerce project.*
