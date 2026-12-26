
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronRight,
  Heart,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  UserRound,
  X
} from "lucide-react";
import "./shop.css";

import anuaImage from "./assets/anuaB.jpg";
import centellaImage from "./assets/centell4.jpg";
import ceraveImage from "./assets/ceraveB.jpg";
import kameliaImage from "./assets/kamelia3.jpg";
import medicubeImage from "./assets/medicubeB.jpg";
import ordinaryImage from "./assets/ordB.jpg";
import pixiImage from "./assets/pixiB.jpg";
import shopHeroImage from "./assets/home4.jpg";
import sectionImage from "./assets/home2.jpg";


// BRANDS
const brands = [
  { id: "pixi", name: "PIXI", note: "Botanical-inspired skincare", image: pixiImage },
  { id: "centella", name: "SKIN1004 CENTELLA", note: "Calming centella care", image: centellaImage },
  { id: "ordinary", name: "THE ORDINARY", note: "Ingredient-led essentials", image: ordinaryImage },
  { id: "medicube", name: "MEDICUBE", note: "Targeted skincare solutions", image: medicubeImage },
  { id: "anua", name: "ANUA", note: "Gentle daily skincare", image: anuaImage },
  { id: "cerave", name: "CeraVe", note: "Barrier-focused care", image: ceraveImage },
  { id: "kamelia", name: "KAMELIA", note: "Everyday beauty rituals", image: kameliaImage }
];


// NORMALISE BRAND NAMES FOR DATABASE MATCHING
const normaliseBrand = (value = "") =>
  String(value).toLowerCase().replace(/[^a-z0-9]/g, "");

// Backend base URL. The project folder is /velune and uploads are in
// backend/uploads/products/.
const BACKEND_BASE_URL = "http://localhost/velune/backend";

// Convert the image value stored in MySQL into a browser URL.
// Supported values include:
// product1.jpg
// uploads/products/product1.jpg
// backend/uploads/products/product1.jpg
// /velune/backend/uploads/products/product1.jpg
// Full http/https URLs.
const productImageUrl = (image) => {
  if (!image) return "";

  const value = String(image).trim().replace(/\\/g, "/");
  if (!value) return "";

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  if (value.startsWith("/velune/")) {
    return `http://localhost${value}`;
  }

  if (value.startsWith("velune/")) {
    return `http://localhost/${value}`;
  }

  if (value.startsWith("/backend/")) {
    return `http://localhost/velune${value}`;
  }

  if (value.startsWith("backend/")) {
    return `http://localhost/velune/${value}`;
  }

  if (value.startsWith("/")) {
    return `http://localhost${value}`;
  }

  if (value.startsWith("uploads/")) {
    return `${BACKEND_BASE_URL}/${value}`;
  }

  // A plain filename is assumed to be inside backend/uploads/products/.
  return `${BACKEND_BASE_URL}/uploads/products/${value}`;
};

const money = (value) =>
  `Rs. ${Number(value).toLocaleString("en-LK")}`;

// BRAND LOGO
function BrandMark() {
  return (
    <a className="brand" href="/" aria-label="VÉLUNE home">
      <span className="brand-symbol">✳</span>
      <span className="brand-name">VÉLUNE</span>
      <span className="brand-caption">SKINCARE STUDIO</span>
    </a>
  );
}

// HEADER
function SiteHeader({ onLogin, onCart, cartCount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="announcement">
        <span>THE VÉLUNE EDIT</span>
        <span className="announcement-divider">✦</span>
        <span>A LITTLE MORE CARE, EVERY DAY</span>
        <a href="#shop-offers">
          DISCOVER OFFERS <ArrowUpRight size={12} />
        </a>
      </div>

      <header className="site-header">
        <button
          className="mobile-menu-toggle icon-button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>

        <BrandMark />

        <nav
          className={`main-nav ${menuOpen ? "is-open" : ""}`}
          aria-label="Main navigation"
        >
          <a href="/">Home</a>
          <a href="/our-story">Our Story</a>
          <a href="/shop" className="active" onClick={closeMenu}>
            Shop
          </a>
        </nav>

        <div className="header-actions">
          <button
            className="header-cart-icon"
            onClick={onLogin}
            aria-label="Login"
            title="Login"
          >
            <UserRound size={19} strokeWidth={1.5} />
          </button>

          <button
            className="header-cart-icon"
            onClick={onCart}
            aria-label="Shopping cart"
            title="Cart"
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="bag-count">{cartCount}</span>
          </button>
        </div>
      </header>
    </>
  );
}

// FOOTER
function SiteFooter() {
  return (
    <footer className="site-footer" id="contact">
      <div className="footer-main">

        <div className="footer-brand-col">
          <BrandMark />

          <p>
            Thoughtful skincare for the everyday moments that make you, you.
          </p>

          <div className="social-links">
            <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">◎</a>
            <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">f</a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noreferrer" aria-label="TikTok">♪</a>
          </div>
        </div>

        <div className="footer-column">
          <h4>EXPLORE</h4>
          <a href="/">Home</a>
          <a href="/our-story">Our Story</a>
          <a href="/shop">Shop All</a>
        </div>

        <div className="footer-column">
          <h4>HELP & INFO</h4>
          <a href="#contact">Contact Us</a>
          <a href="#contact">Delivery Information</a>
          <a href="#contact">Returns Policy</a>
          <a href="#contact">Privacy Policy</a>
        </div>

        <div className="footer-column contact-column">
          <h4>LET'S TALK</h4>
          <a href="mailto:hello@velune.lk">hello@velune.lk</a>
          <p>Colombo, Sri Lanka</p>
          <small>We would love to hear from you.</small>
        </div>

      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} VÉLUNE. ALL RIGHTS RESERVED.</span>
        <span>MADE WITH CARE, FOR YOUR EVERYDAY.</span>
        <a href="#top">BACK TO TOP ↑</a>
      </div>
    </footer>
  );
}

// LOGIN AND REGISTER MODAL
function AccountModal({ mode, setMode, onClose, onSuccess }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (mode === "register" && password !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await onSuccess({
        name: name.trim() || email.split("@")[0],
        email: email.trim().toLowerCase(),
        password,
        mode
      });

      if (result === false) {
        setError("Unable to sign in. Please check your details and try again.");
      } else if (result && result.success === false) {
        setError(result.message || "Registration failed. Please try again.");
      }
    } catch (requestError) {
      setError(requestError.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="shop-modal-backdrop"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section
        className="account-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="account-title"
      >
        <button
          className="modal-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X />
        </button>

        <div
          className="account-modal-image"
          style={{
            backgroundImage: `linear-gradient(0deg,rgba(42,35,29,.24),rgba(42,35,29,.05)),url(${shopHeroImage})`
          }}
        >
          <span>VÉLUNE</span>
          <small>A MOMENT FOR YOURSELF</small>
        </div>

        <div className="account-modal-content">
          <p className="eyebrow">WELCOME TO VÉLUNE</p>

          <h2 id="account-title">
            {mode === "login"
              ? <>Welcome <em>back.</em></>
              : <>Create your <em>account.</em></>}
          </h2>

          <p className="account-subtitle">
            {mode === "login"
              ? "Sign in to continue your skincare ritual."
              : "Join us and make room for a little more care."}
          </p>

          <div className="account-tabs">
            <button
              className={mode === "login" ? "selected" : ""}
              onClick={() => {
                setMode("login");
                setError("");
              }}
            >
              LOGIN
            </button>

            <button
              className={mode === "register" ? "selected" : ""}
              onClick={() => {
                setMode("register");
                setError("");
              }}
            >
              CREATE ACCOUNT
            </button>
          </div>

          <form onSubmit={submit} className="account-form">

            {mode === "register" && (
              <label>
                YOUR NAME
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your name"
                  required
                  autoComplete="name"
                />
              </label>
            )}

            <label>
              EMAIL ADDRESS
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                autoComplete="email"
              />
            </label>

            <label>
              PASSWORD
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                minLength={6}
                autoComplete={
                  mode === "login"
                    ? "current-password"
                    : "new-password"
                }
              />
            </label>

            {mode === "register" && (
              <label>
                CONFIRM PASSWORD
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                />
              </label>
            )}

            {error && <p className="form-error">{error}</p>}

            <button
              className="button button-dark account-submit"
              type="submit"
              disabled={submitting}
            >
              {submitting ? "PLEASE WAIT..." : mode === "login" ? "SIGN IN" : "CREATE ACCOUNT"}
              <ArrowUpRight size={15} />
            </button>
          </form>

          <p className="account-footnote">
            Your account details are handled securely by VÉLUNE.
          </p>
        </div>
      </section>
    </div>
  );
}

// SHOPPING CART MODAL
function CartModal({ cart, onClose, onRemove, onCheckout }) {
  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0), 0);

  return (
    <div className="shop-modal-backdrop" role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <section className="cart-modal" role="dialog" aria-modal="true" aria-labelledby="cart-title">
        <div className="cart-heading">
          <div>
            <p className="eyebrow">YOUR VÉLUNE EDIT</p>
            <h2 id="cart-title">Shopping <em>bag.</em></h2>
          </div>
          <button className="modal-close inline-close" onClick={onClose} aria-label="Close"><X /></button>
        </div>

        {cart.length === 0 ? (
          <div className="empty-cart">
            <ShoppingBag size={34} />
            <h3>Your bag is waiting.</h3>
            <p>Discover a few thoughtful essentials for your daily ritual.</p>
            <button className="button button-dark" onClick={onClose}>
              CONTINUE SHOPPING <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cart.map((item, index) => (
                <article className="cart-item" key={`${item.id}-${index}`}>
                  {item.image ? <img src={item.image} alt={item.name} /> : <div className="cart-item-placeholder">VÉLUNE</div>}
                  <div>
                    <p>{item.brand}</p>
                    <h3>{item.name}</h3>
                    <strong>{money(item.price)}</strong>
                    <button onClick={() => onRemove(index)}>REMOVE</button>
                  </div>
                </article>
              ))}
            </div>

            <div className="cart-total">
              <span>Subtotal</span>
              <strong>{money(subtotal)}</strong>
            </div>
            <p className="cart-note">Delivery charges, if applicable, will be confirmed by VÉLUNE.</p>
            <button className="button button-dark account-submit" onClick={onCheckout}>
              PROCEED TO CHECKOUT <ArrowRight size={15} />
            </button>
          </>
        )}
      </section>
    </div>
  );
}

// CUSTOMER CHECKOUT — BANK TRANSFER OR CASH ON DELIVERY
function CheckoutModal({ cart, user, onClose, onOrderPlaced }) {
  const [customerName, setCustomerName] = useState(user?.name || "");
  const [customerEmail, setCustomerEmail] = useState(user?.email || "");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Cash on Delivery");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + Number(item.price || 0), 0);

  const placeOrder = async (event) => {
    event.preventDefault();
    setError("");

    if (!cart.length) {
      setError("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch(
        "http://localhost/velune/backend/api/customer_checkout.php",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            customer_name: customerName.trim(),
            customer_email: customerEmail.trim(),
            customer_phone: customerPhone.trim(),
            delivery_address: deliveryAddress.trim(),
            payment_method: paymentMethod,
            items: cart.map((item) => ({
              product_id: Number(item.id),
              quantity: 1
            }))
          })
        }
      );

      const data = await response.json();
      if (!response.ok || data.success !== true) {
        throw new Error(data.message || "Unable to place your order.");
      }

      onOrderPlaced(data.order);
    } catch (requestError) {
      setError(requestError.message || "Could not connect to the checkout server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="shop-modal-backdrop" role="presentation"
      onMouseDown={(e) => { if (e.target === e.currentTarget && !submitting) onClose(); }}>
      <section className="checkout-modal" role="dialog" aria-modal="true" aria-labelledby="checkout-title">
        <div className="cart-heading">
          <div>
            <p className="eyebrow">ALMOST YOURS</p>
            <h2 id="checkout-title">Complete your <em>order.</em></h2>
            <p className="checkout-intro">Add your delivery details and choose how you would like to pay.</p>
          </div>
          <button className="modal-close inline-close" onClick={onClose} aria-label="Close" disabled={submitting}><X /></button>
        </div>

        <form className="checkout-form" onSubmit={placeOrder}>
          <div className="checkout-fields">
            <label>FULL NAME
              <input value={customerName} onChange={(e) => setCustomerName(e.target.value)} required autoComplete="name" />
            </label>
            <label>EMAIL ADDRESS
              <input type="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required autoComplete="email" />
            </label>
            <label>PHONE NUMBER
              <input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required placeholder="07X XXX XXXX" autoComplete="tel" />
            </label>
            <label className="checkout-address">DELIVERY ADDRESS
              <textarea value={deliveryAddress} onChange={(e) => setDeliveryAddress(e.target.value)} required rows={3} placeholder="House number, street, city and postal code" autoComplete="street-address" />
            </label>
          </div>

          <div className="checkout-payment">
            <p className="checkout-label">SELECT PAYMENT METHOD</p>
            <label className={`payment-option ${paymentMethod === "Cash on Delivery" ? "selected" : ""}`}>
              <input type="radio" name="paymentMethod" value="Cash on Delivery" checked={paymentMethod === "Cash on Delivery"} onChange={(e) => setPaymentMethod(e.target.value)} />
              <span><strong>Cash on Delivery</strong><small>Pay when your order is delivered.</small></span>
            </label>
            <label className={`payment-option ${paymentMethod === "Bank Transfer" ? "selected" : ""}`}>
              <input type="radio" name="paymentMethod" value="Bank Transfer" checked={paymentMethod === "Bank Transfer"} onChange={(e) => setPaymentMethod(e.target.value)} />
              <span><strong>Bank Transfer</strong><small>Place your order and follow the bank transfer instructions provided by VÉLUNE.</small></span>
            </label>
            {paymentMethod === "Bank Transfer" && (
              <div className="bank-transfer-note">
                <strong>Bank transfer instructions</strong>
                <p>Your order will be recorded as payment pending. VÉLUNE will provide the bank account details and confirm your payment after receiving your transfer. Please use your order number as the transfer reference.</p>
              </div>
            )}
          </div>

          <div className="checkout-summary">
            <span>Order subtotal</span><strong>{money(subtotal)}</strong>
            <span>Delivery</span><strong>Confirmed separately</strong>
          </div>

          {error && <p className="form-error">{error}</p>}
          <button className="button button-dark account-submit" type="submit" disabled={submitting}>
            {submitting ? "PLACING ORDER..." : "PLACE ORDER"} <ArrowUpRight size={15} />
          </button>
        </form>
      </section>
    </div>
  );
}

// MAIN SHOP PAGE
export default function Shop() {
  const [brandSearch, setBrandSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");

  // Products loaded from the MySQL database
  const [shopProducts, setShopProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [accountOpen, setAccountOpen] = useState(false);
  const [accountMode, setAccountMode] = useState("login");

  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [cart, setCart] = useState([]);

  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState("");
  const [pendingProduct, setPendingProduct] = useState(null);

  // FETCH ACTIVE PRODUCTS FROM MYSQL
  useEffect(() => {
    const controller = new AbortController();

    const fetchProducts = async () => {
      try {
        setProductsLoading(true);
        setProductsError("");

        const response = await fetch(
          "http://localhost/velune/backend/api/products.php",
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error(`Product API error (${response.status}).`);
        }

        const data = await response.json();

        if (data?.success === false) {
          throw new Error(data.message || "Unable to load products.");
        }

        const rows = Array.isArray(data)
          ? data
          : Array.isArray(data?.products)
            ? data.products
            : Array.isArray(data?.data)
              ? data.data
              : [];

        const activeProducts = rows
          .filter((product) => {
            const status = String(product.product_status ?? product.status ?? "active")
              .toLowerCase();
            return status === "active" || status === "1";
          })
          .map((product) => ({
            id: product.id,
            name: product.product_name ?? product.name ?? "Unnamed product",
            brand: String(product.brand ?? "").trim(),
            detail: String(product.category ?? product.product_category ?? "SKINCARE").trim(),
            price: Number(product.price ?? 0),
            oldPrice: Number(product.old_price ?? product.original_price ?? 0),
            stock: Math.max(0, Number(product.stock_quantity ?? product.stock ?? 0)),
            image: productImageUrl(product.image ?? product.image_url ?? ""),
            tag: String(product.tag ?? product.category ?? "SKINCARE ESSENTIAL").toUpperCase(),
          }))
          .filter((product) => product.id !== undefined && product.id !== null);

        setShopProducts(activeProducts);
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Product loading error:", error);
          setProductsError(error.message || "Unable to load products.");
          setShopProducts([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setProductsLoading(false);
        }
      }
    };

    fetchProducts();

    return () => controller.abort();
  }, []);

  // OPEN LOGIN AUTOMATICALLY WHEN REDIRECTED FROM HOME OR OUR STORY
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("login") === "1") {
      setAccountMode("login");
      setAccountOpen(true);

      window.history.replaceState(
        {},
        "",
        window.location.pathname
      );
    }
  }, []);

  // SEARCH BRANDS THAT HAVE PRODUCTS IN MYSQL
  const filteredBrands = useMemo(() => {
    const search = brandSearch.trim().toLowerCase();

    const availableBrands = brands.filter((brand) =>
      shopProducts.some(
        (product) =>
          normaliseBrand(product.brand) === normaliseBrand(brand.name)
      )
    );

    return availableBrands.filter((brand) =>
      `${brand.name} ${brand.note}`.toLowerCase().includes(search)
    );
  }, [shopProducts, brandSearch]);

  // SEARCH PRODUCTS FROM MYSQL
  const filteredProducts = useMemo(() => {
    const search = productSearch.trim().toLowerCase();

    return shopProducts.filter((product) =>
      `${product.name} ${product.brand} ${product.detail}`
        .toLowerCase()
        .includes(search)
    );
  }, [shopProducts, productSearch]);

  // OPEN LOGIN
  const openLogin = (product = null) => {
    setPendingProduct(product);
    setAccountMode("login");
    setAccountOpen(true);
  };

  // ADD TO CART
  const addToCart = (product) => {
    if (Number(product.stock) <= 0) {
      setNotice("Sorry, this product is currently out of stock.");
      return;
    }

    if (!user) {
      openLogin(product);
      setNotice(
        "Please sign in or create an account before adding items to your bag."
      );
      return;
    }

    setCart((current) => [...current, product]);
    setNotice(`${product.name} added to your bag.`);
  };

  // CUSTOMER REGISTRATION + ADMIN/CUSTOMER LOGIN
  const completeDemoLogin = async (profile) => {
    const isRegistering = profile.mode === "register";

    try {
      const endpoint = isRegistering
        ? "customer_register.php"
        : "customer_login.php";

      const response = await fetch(
        `http://localhost/velune/backend/api/${endpoint}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(
            isRegistering
              ? {
                  full_name: profile.name,
                  email: profile.email,
                  password: profile.password
                }
              : {
                  email: profile.email,
                  password: profile.password
                }
          )
        }
      );

      const data = await response.json();

      // Admin login is kept separate and only checked after customer login fails.
      if (!isRegistering && !response.ok) {
        const adminResponse = await fetch(
          "http://localhost/velune/backend/api/admin_login.php",
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({
              email: profile.email,
              password: profile.password
            })
          }
        );

        const adminData = await adminResponse.json();

        if (adminResponse.ok && adminData.success === true && adminData.admin?.role === "admin") {
          const checkResponse = await fetch(
            "http://localhost/velune/backend/api/admin_check.php",
            { credentials: "include" }
          );
          const checkData = await checkResponse.json();

          if (checkResponse.ok && checkData.success === true && checkData.admin?.role === "admin") {
            setAccountOpen(false);
            setPendingProduct(null);
            window.location.assign("/admin");
            return true;
          }
        }

        return {
          success: false,
          message: data.message || adminData.message || "Invalid email or password."
        };
      }

      if (!response.ok || data.success !== true) {
        return {
          success: false,
          message: data.message || "Unable to complete your account request."
        };
      }

      const customerProfile = {
        id: data.customer?.id ?? null,
        name: data.customer?.full_name || profile.name || profile.email.split("@")[0],
        email: data.customer?.email || profile.email,
        role: "customer"
      };

      setUser(customerProfile);
      setAccountOpen(false);

      if (pendingProduct) {
        setCart((current) => [...current, pendingProduct]);
        setNotice(`${customerProfile.name}, ${pendingProduct.name} added to your bag.`);
        setPendingProduct(null);
      } else {
        setNotice(isRegistering
          ? `Welcome to VÉLUNE, ${customerProfile.name}. Your account has been created.`
          : `Welcome back, ${customerProfile.name}.`);
      }

      return { success: true };
    } catch (error) {
      console.error("Customer account error:", error);
      return {
        success: false,
        message: "Could not connect to the account server. Please check that WAMP is running."
      };
    }
  };

  const handleOrderPlaced = (order) => {
    setCheckoutOpen(false);
    setCartOpen(false);
    setCart([]);
    setNotice(`Thank you! Order ${order.order_number} has been placed. Payment: ${order.payment_method}.`);
  };

  // REMOVE CART ITEM
  const removeFromCart = (index) => {
    setCart((current) =>
      current.filter((_, itemIndex) => itemIndex !== index)
    );
  };

  return (
    <div className="site-shell shop-page" id="top">

      <SiteHeader
        onLogin={() => openLogin()}
        onCart={() => user ? setCartOpen(true) : openLogin()}
        cartCount={cart.length}
      />

      <main>

        {/* SHOP HERO */}
        <section className="shop-hero">
          <img src={shopHeroImage} alt="VÉLUNE skincare editorial" />

          <div className="shop-hero-shade" />

          <div className="shop-hero-copy">
            <p className="eyebrow">THE VÉLUNE SKINCARE EDIT</p>

            <h1>
              Find your everyday
              <br />
              <em>kind of glow.</em>
            </h1>

            <p>
              Explore considered skincare favourites from the brands you love,
              chosen to make your daily ritual feel special.
            </p>

            <a href="#shop-brands" className="button button-dark">
              EXPLORE THE BRANDS <ArrowUpRight size={15} />
            </a>
          </div>

          <span className="shop-hero-caption">
            A LITTLE MORE CARE, EVERY DAY
          </span>
        </section>

        {/* INTRO STRIP */}
        <section className="shop-intro-strip">
          <span>
            <Sparkles size={17} /> THOUGHTFULLY SELECTED
          </span>
          <i />
          <span>EVERYDAY SKINCARE ESSENTIALS</span>
          <i />
          <span>YOUR RITUAL, YOUR WAY</span>
        </section>

        {/* BRAND SECTION */}
        <section className="shop-brands-section" id="shop-brands">

          <div className="shop-section-heading">
            <p className="eyebrow">DISCOVER YOUR FAVOURITES</p>
            <h2>Shop by <em>brand.</em></h2>
            <p>
              Explore a curated edit from skincare names worth knowing.
            </p>
          </div>

          <div className="brand-search-wrap">
            <Search size={18} />

            <input
              aria-label="Search brands"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder="Search your favourite brand..."
            />

            {brandSearch && (
              <button
                onClick={() => setBrandSearch("")}
                aria-label="Clear brand search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="shop-brand-grid">
            {productsLoading ? (
              <p className="no-results">Loading brands...</p>
            ) : productsError ? (
              <p className="no-results">{productsError}</p>
            ) : filteredBrands.map((brand) => (
              <a
                className="shop-brand-card"
                href={`#brand-${brand.id}`}
                key={brand.id}
              >
                <div className="shop-brand-image">
                  <img
                    src={brand.image}
                    alt={`${brand.name} skincare`}
                  />
                  <span>
                    <ArrowUpRight size={18} />
                  </span>
                </div>

                <h3>{brand.name}</h3>
                <p>{brand.note}</p>
              </a>
            ))}

            {filteredBrands.length === 0 && (
              <p className="no-results">
                No brands found. Try another search.
              </p>
            )}
          </div>
        </section>

        {/* LITTLE SOMETHING EXTRA - UPDATED HEIGHT */}
        <section className="shop-feature-offer" id="shop-offers">

          <div className="offer-image">
            <img
              src={sectionImage}
              alt="Skincare essentials for a daily routine"
            />
          </div>

          <div className="offer-copy">
            <p className="eyebrow">A LITTLE SOMETHING EXTRA</p>

            <h2>
              Your routine,
              <br />
              <em>with a little reward.</em>
            </h2>

            <p>
              Discover selected skincare favourites at special introductory
              prices. Find a new essential to make your everyday routine
              feel even better.
            </p>

            <a href="#brand-pixi" className="button button-dark">
              SHOP THE EDIT <ArrowUpRight size={15} />
            </a>

            <span className="offer-stamp">
              THE
              <br />
              VÉLUNE
              <br />
              EDIT
            </span>
          </div>
        </section>

        {/* PRODUCTS */}
        <section className="shop-products-section" id="shop-products">

          <div className="shop-section-heading">
            <p className="eyebrow">THE BRAND-BY-BRAND EDIT</p>
            <h2>Considered <em>essentials.</em></h2>
            <p>
              Browse a featured pick from each of our selected skincare brands.
            </p>
          </div>

          <div className="product-search-wrap">
            <Search size={18} />

            <input
              aria-label="Search products"
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Search products or brands..."
            />

            {productSearch && (
              <button
                onClick={() => setProductSearch("")}
                aria-label="Clear product search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {productsLoading ? (
            <p className="no-results">Loading skincare products...</p>
          ) : productsError ? (
            <p className="no-results">{productsError}</p>
          ) : (
            filteredBrands.map((brand) => {
              const brandProducts = filteredProducts.filter(
                (product) =>
                  normaliseBrand(product.brand) === normaliseBrand(brand.name)
              );

              if (!brandProducts.length) return null;

              return (
                <section
                  className="brand-product-section"
                  id={`brand-${brand.id}`}
                  key={brand.id}
                >
                  <div className="brand-product-heading">
                    <div>
                      <p className="eyebrow">THE BRAND SPOTLIGHT</p>
                      <h3>{brand.name}</h3>
                      <p>{brand.note}</p>
                    </div>

                    <a href="#shop-brands">
                      EXPLORE BRANDS <ChevronRight size={15} />
                    </a>
                  </div>

                  <div className="brand-product-grid">
                    {brandProducts.map((product) => (
                      <article className="shop-product-card" key={product.id}>
                        <div className="shop-product-image">
                          {product.image ? (
                            <>
                              <img
                                src={product.image}
                                alt={product.name}
                                loading="lazy"
                                onError={(event) => {
                                  event.currentTarget.style.display = "none";
                                  event.currentTarget.parentElement
                                    ?.classList.add("image-error");
                                }}
                              />
                              <div className="product-image-placeholder image-fallback">
                                VÉLUNE
                              </div>
                            </>
                          ) : (
                            <div className="product-image-placeholder">
                              VÉLUNE
                            </div>
                          )}

                          <span className="shop-product-tag">{product.tag}</span>

                          <button
                            className="shop-wishlist"
                            aria-label={`Save ${product.name}`}
                            onClick={() =>
                              setNotice(
                                "Wishlist will be available when customer accounts are connected."
                              )
                            }
                          >
                            <Heart size={17} />
                          </button>

                          {product.stock > 0 ? (
                            <button
                              className="shop-add-button"
                              onClick={() => addToCart(product)}
                            >
                              ADD TO BAG <ArrowUpRight size={14} />
                            </button>
                          ) : (
                            <span className="out-of-stock-label">
                              OUT OF STOCK
                            </span>
                          )}
                        </div>

                        <div className="shop-product-info">
                          <p>{product.brand} · {product.detail}</p>
                          <h4>{product.name}</h4>

                          <div>
                            <strong>{money(product.price)}</strong>
                            {product.oldPrice > product.price && (
                              <del>{money(product.oldPrice)}</del>
                            )}
                          </div>

                          <p
                            className={`stock-status ${
                              product.stock > 0 ? "in-stock" : "out-stock"
                            }`}
                          >
                            {product.stock > 0
                              ? `${product.stock} available`
                              : "Currently unavailable"}
                          </p>
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })
          )}

          {!productsLoading && !productsError && filteredProducts.length === 0 && (
            <p className="no-results">
              No products found. Try another search.
            </p>
          )}
        </section>

        {/* BOTTOM OFFER */}
        <section className="shop-offer-banner">
          <div>
            <p className="eyebrow">A VÉLUNE LITTLE EXTRA</p>

            <h2>
              Make room for
              <br />
              <em>more self-care.</em>
            </h2>

            <p>
              New discoveries, thoughtful favourites and little moments
              just for you.
            </p>
          </div>

          <a className="button button-light" href="#shop-brands">
            FIND YOUR FAVOURITES <ArrowUpRight size={15} />
          </a>

          <span className="offer-flower">✳</span>
        </section>

      </main>

      <SiteFooter />

      {/* LOGIN MODAL */}
      {accountOpen && (
        <AccountModal
          mode={accountMode}
          setMode={setAccountMode}
          onClose={() => {
            setAccountOpen(false);
            setPendingProduct(null);
          }}
          onSuccess={completeDemoLogin}
        />
      )}

      {/* CART MODAL */}
      {cartOpen && (
        <CartModal
          cart={cart}
          onClose={() => setCartOpen(false)}
          onRemove={removeFromCart}
          onCheckout={() => {
            setCartOpen(false);
            setCheckoutOpen(true);
          }}
        />
      )}

      {checkoutOpen && (
        <CheckoutModal
          cart={cart}
          user={user}
          onClose={() => setCheckoutOpen(false)}
          onOrderPlaced={handleOrderPlaced}
        />
      )}

      {/* NOTIFICATION */}
      {notice && (
        <div className="toast" role="status">
          <Check size={17} />
          {notice}

          <button
            onClick={() => setNotice("")}
            aria-label="Dismiss notification"
          >
            <X size={15} />
          </button>
        </div>
      )}

    </div>
  );
}
