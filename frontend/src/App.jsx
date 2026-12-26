
import { useEffect, useState } from "react";
import OurStory from "./OurStory";
import Shop from "./Shop";
import AdminDashboard from "./admin/AdminDashboard";
import "./ourStory.css";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Heart,
  Leaf,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserRound,
  X
} from "lucide-react";

import heroOne from "./assets/home5.jpg";
import heroTwo from "./assets/home.jpg";
import heroThree from "./assets/home3.jpg";
import storyImage from "./assets/skin3.jpg";

import categoryCleanser from "./assets/skincare2.jpg";
import categorySerum from "./assets/skincare6.jpg";
import categoryMoisturiser from "./assets/skincare5.jpg";
import categoryTreatment from "./assets/skincare4.jpg";

import productMedicube from "./assets/medicube2.jpg";
import productPixi from "./assets/pixi2.jpg";
import productOrdinary from "./assets/ordinary4.jpg";
import productAnua from "./assets/anua5.jpg";
import productCentella from "./assets/centella2.jpg";

// HERO SLIDES
const slides = [
  {
    eyebrow: "THE ART OF EVERYDAY SKINCARE",
    title: <>A softer kind<br />of <em>glow.</em></>,
    description: "Thoughtful skincare rituals, carefully chosen for the skin you live in.",
    image: heroOne,
    button: "DISCOVER THE COLLECTION"
  },
  {
    eyebrow: "LESS, BUT BETTER",
    title: <>Care that feels<br /><em>like you.</em></>,
    description: "Make space for simple routines and little moments of self-care.",
    image: heroTwo,
    button: "EXPLORE SKINCARE"
  },
  {
    eyebrow: "YOUR SKIN, YOUR RITUAL",
    title: <>Find your<br /><em>natural rhythm.</em></>,
    description: "Meet your new everyday essentials, from the first cleanse to the final touch.",
    image: heroThree,
    button: "SHOP BESTSELLERS"
  }
];

// CATEGORIES
const categories = [
  { name: "Cleansers", note: "A fresh beginning", image: categoryCleanser, tag: "01" },
  { name: "Serums", note: "A little extra care", image: categorySerum, tag: "02" },
  { name: "Moisturisers", note: "Comfort for your skin", image: categoryMoisturiser, tag: "03" },
  { name: "Treatments", note: "Care, your way", image: categoryTreatment, tag: "04" }
];

// FEATURED PRODUCTS
const products = [
  {
    name: "PDRN Pink Peptide Ampoule",
    type: "SERUM · 30 ML",
    price: "Rs. 5,900",
    image: productMedicube,
    label: "CUSTOMER FAVOURITE"
  },
  {
    name: "Vitamin C Glow Tonic",
    type: "BRIGHTENING · 100 ML",
    price: "Rs. 4,250",
    image: productPixi,
    label: "DAILY RITUAL"
  },
  {
    name: "AHA BHA Exfoliating Solution",
    type: "EXFOLIANT · 30 ML",
    price: "Rs. 3,850",
    image: productOrdinary,
    label: "SKINCARE ESSENTIAL"
  },
  {
    name: "Heartleaf Daily Lotion",
    type: "MOISTURISER · 200 ML",
    price: "Rs. 4,800",
    image: productAnua,
    label: "GENTLE CARE"
  },
  {
    name: "Centella Tone Brightening Ampoule",
    type: "AMPOULE · 100 ML",
    price: "Rs. 5,400",
    image: productCentella,
    label: "GLOW EDIT"
  }
];

// TIKTOK ICON
function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M15.8 3c.3 2.2 1.5 3.5 3.7 3.7v3.1a8 8 0 0 1-3.7-1.1v6.7a6.1 6.1 0 1 1-6.1-6.1c.4 0 .8 0 1.2.1v3.3a3 3 0 1 0 1.7 2.7V3h3.2Z"
        fill="currentColor"
      />
    </svg>
  );
}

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


// ADMIN ROUTE — verifies the PHP session before showing the dashboard.
function AdminRoute() {
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    let active = true;

    fetch("http://localhost/velune/backend/api/admin_check.php", {
      method: "GET",
      credentials: "include"
    })
      .then(async (response) => {
        const data = await response.json();

        if (
          !response.ok ||
          data.success !== true ||
          data.admin?.role !== "admin"
        ) {
          throw new Error("Administrator session is not active.");
        }

        if (active) setAuthorized(true);
      })
      .catch(() => {
        if (active) {
          setAuthorized(false);
          window.location.replace("/shop?login=1");
        }
      })
      .finally(() => {
        if (active) setChecking(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (checking) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          background: "#f7f4f0",
          color: "#705846",
          fontFamily: "Arial, sans-serif"
        }}
      >
        Checking administrator session...
      </div>
    );
  }

  return authorized ? <AdminDashboard /> : null;
}

export default function App() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");

  // HERO AUTO SLIDER
  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 5500);

    return () => window.clearInterval(timer);
  }, []);

  // NOTIFICATION AUTO CLOSE
  useEffect(() => {
    if (!notice) return;

    const timer = window.setTimeout(() => setNotice(""), 3200);

    return () => window.clearTimeout(timer);
  }, [notice]);

  const closeMenu = () => setMenuOpen(false);

  // ADD TO CART
  const handleAddToCart = (productName) => {
    setNotice(`Please log in to add ${productName} to your bag.`);
  };

  // NEWSLETTER
  const handleNewsletter = (event) => {
    event.preventDefault();

    if (!email.trim()) return;

    setNotice("Thank you for joining the VÉLUNE mailing list.");
    setEmail("");
  };

  // PAGE ROUTING
  const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";

  if (currentPath === "/admin") {
    return <AdminRoute />;
  }

  if (currentPath === "/shop") {
    return <Shop />;
  }

  if (currentPath === "/our-story") {
    return <OurStory />;
  }

  // HOME PAGE
  return (
    <div className="site-shell">

      {/* ANNOUNCEMENT BAR */}
      <div className="announcement">
        <span>THE VÉLUNE EDIT</span>
        <span className="announcement-divider">✦</span>
        <span>A LITTLE MORE CARE, EVERY DAY</span>
        <a href="/shop">
          EXPLORE THE COLLECTION
          <ArrowUpRight size={12} />
        </a>
      </div>

      {/* NAVIGATION */}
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
          <a href="/" onClick={closeMenu} className="active">
            Home
          </a>

          <a href="/our-story" onClick={closeMenu}>
            Our Story
          </a>

          <a href="/shop" onClick={closeMenu}>
            Shop
          </a>
        </nav>

        <div className="header-actions">

          {/* UPDATED LOGIN BUTTON */}
          <a
            className="header-cart-icon"
            href="/shop?login=1"
            aria-label="Login"
            title="Login"
            onClick={closeMenu}
          >
            <UserRound size={19} strokeWidth={1.5} />
          </a>

          <a
            className="header-cart-icon"
            href="/shop"
            aria-label="Shopping cart"
            title="Cart"
            onClick={closeMenu}
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="bag-count">0</span>
          </a>

        </div>
      </header>

      <main>

        {/* HERO SECTION */}
        <section
          className="hero"
          id="home"
          aria-label="VÉLUNE featured collection"
        >
          {slides.map((slide, index) => (
            <div
              className={`hero-slide ${
                activeSlide === index ? "is-active" : ""
              }`}
              key={slide.eyebrow}
              aria-hidden={activeSlide !== index}
            >
              <img
                className="hero-image"
                src={slide.image}
                alt="VÉLUNE skincare editorial"
              />

              <div className="hero-overlay" />

              <div className="hero-content">
                <p className="eyebrow light-eyebrow">
                  {slide.eyebrow}
                </p>

                <h1>{slide.title}</h1>

                <p className="hero-description">
                  {slide.description}
                </p>

                <a className="button button-light" href="/shop">
                  {slide.button}
                  <ArrowUpRight size={15} />
                </a>
              </div>
            </div>
          ))}
        </section>

        {/* BENEFITS */}
        <section className="benefits-strip" id="benefits">

          <div className="benefit-item">
            <Leaf />
            <div>
              <strong>THOUGHTFUL FORMULAS</strong>
              <span>Chosen with care</span>
            </div>
          </div>

          <div className="benefit-item">
            <Sparkles />
            <div>
              <strong>EVERYDAY RITUALS</strong>
              <span>Simple moments, made special</span>
            </div>
          </div>

          <div className="benefit-item">
            <ShieldCheck />
            <div>
              <strong>QUALITY FIRST</strong>
              <span>Carefully selected essentials</span>
            </div>
          </div>

          <div className="benefit-item">
            <Heart />
            <div>
              <strong>MADE FOR YOU</strong>
              <span>Your skin, your way</span>
            </div>
          </div>

        </section>

        {/* CATEGORIES */}
        <section className="category-section section-pad" id="categories">

          <div className="section-heading">
            <div>
              <p className="eyebrow">FIND YOUR DAILY RITUAL</p>
              <h2>
                Explore the <em>essentials.</em>
              </h2>
            </div>

            <a className="text-link" href="/shop">
              SHOP ALL CATEGORIES
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="category-grid">

            {categories.map((category) => (
              <a
                className="category-card"
                href="/shop"
                key={category.name}
              >
                <div className="category-image-wrap">
                  <img
                    src={category.image}
                    alt={category.name}
                  />

                  <span className="category-number">
                    {category.tag}
                  </span>

                  <span className="category-arrow">
                    <ArrowUpRight />
                  </span>
                </div>

                <div className="category-copy">
                  <div>
                    <h3>{category.name}</h3>
                    <p>{category.note}</p>
                  </div>

                  <span className="category-shop">
                    DISCOVER
                  </span>
                </div>
              </a>
            ))}

          </div>
        </section>

        {/* STORY SECTION */}
        <section className="story-section" id="story">

          <div className="story-image">
            <img
              src={storyImage}
              alt="Skincare and natural beauty editorial portrait"
            />

            <span className="image-note">
              A MOMENT FOR YOURSELF
            </span>
          </div>

          <div className="story-copy">

            <p className="eyebrow">A NOTE FROM VÉLUNE</p>

            <h2>
              Beauty begins with
              <br />
              <em>feeling like yourself.</em>
            </h2>

            <p className="story-lead">
              We believe skincare should feel less like a routine
              and more like a moment you look forward to.
            </p>

            <p className="story-body">
              VÉLUNE brings together thoughtfully selected skincare
              essentials to help you create a ritual that feels
              personal, uncomplicated and entirely your own.
            </p>

            <a
              href="/our-story"
              className="button button-dark"
            >
              OUR PHILOSOPHY
              <ArrowUpRight size={15} />
            </a>

            <span className="story-decoration">V</span>

          </div>
        </section>

        {/* FEATURED PRODUCTS */}
        <section className="products-section section-pad" id="shop">

          <div className="section-heading products-heading">

            <div>
              <p className="eyebrow">THE VÉLUNE SELECTION</p>

              <h2>
                Considered <em>favourites.</em>
              </h2>

              <p className="heading-note">
                A few essentials to make your everyday ritual feel special.
              </p>
            </div>

            <a className="text-link" href="/shop">
              VIEW ALL PRODUCTS
              <ArrowUpRight size={15} />
            </a>

          </div>

          <div className="product-grid">

            {products.map((product) => (
              <article className="product-card" key={product.name}>

                <div className="product-image-wrap">

                  <img
                    src={product.image}
                    alt={product.name}
                    loading="lazy"
                  />

                  <span className="product-label">
                    {product.label}
                  </span>

                  <button
                    className="wishlist-button"
                    aria-label={`Save ${product.name}`}
                    onClick={() =>
                      setNotice(
                        "Wishlist will be available after customer accounts are connected."
                      )
                    }
                  >
                    <Heart size={17} />
                  </button>

                  <button
                    className="quick-add"
                    onClick={() => handleAddToCart(product.name)}
                  >
                    ADD TO BAG
                    <ArrowUpRight size={14} />
                  </button>

                </div>

                <div className="product-info">
                  <p>{product.type}</p>
                  <h3>{product.name}</h3>
                  <strong>{product.price}</strong>
                </div>

              </article>
            ))}

          </div>
        </section>

        {/* VÉLUNE PROMISE */}
        <section className="promise-section" id="promise">

          <div className="promise-heading">
            <p className="eyebrow">THE VÉLUNE PROMISE</p>
            <h2>
              Care in every <em>detail.</em>
            </h2>
          </div>

          <div className="promise-items">

            <div>
              <span>01</span>
              <Leaf />
              <h3>Thoughtful choices</h3>
              <p>
                Products selected with attention to ingredients and purpose.
              </p>
            </div>

            <div>
              <span>02</span>
              <Sparkles />
              <h3>Everyday simplicity</h3>
              <p>
                Make room for a skincare ritual that works with your day.
              </p>
            </div>

            <div>
              <span>03</span>
              <Heart />
              <h3>Personal care</h3>
              <p>
                Celebrate the skin you're in, at every step of your journey.
              </p>
            </div>

          </div>
        </section>

        {/* NEWSLETTER */}
        <section className="newsletter-section">

          <div>
            <p className="eyebrow">A LITTLE NOTE FROM US</p>

            <h2>
              Stay in the <em>glow.</em>
            </h2>

            <p>
              Join our mailing list for new arrivals, skincare notes
              and VÉLUNE updates.
            </p>
          </div>

          <form
            className="newsletter-form"
            onSubmit={handleNewsletter}
          >

            <label htmlFor="newsletter-email">
              YOUR EMAIL ADDRESS
            </label>

            <div className="newsletter-input">

              <input
                id="newsletter-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <button type="submit" aria-label="Subscribe">
                <ArrowRight />
              </button>

            </div>

            <small>
              By subscribing, you agree to receive updates from VÉLUNE.
            </small>

          </form>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="site-footer" id="contact">

        <div className="footer-main">

          <div className="footer-brand-col">

            <BrandMark />

            <p>
              Thoughtful skincare for the everyday moments that make you, you.
            </p>

            <div className="social-links">

              <a
                href="https://www.instagram.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
              >
                <svg viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" />
                  <circle cx="12" cy="12" r="4" />
                  <circle cx="18" cy="6" r="1" className="social-fill" />
                </svg>
              </a>

              <a
                href="https://www.facebook.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
              >
                <svg viewBox="0 0 24 24">
                  <path
                    d="M14 21v-8h3l.5-4H14V7c0-1.2.4-2 2-2h1.7V1.4C17 1.2 15.8 1 14.5 1 11 1 9 3 9 6.7V9H6v4h3v8Z"
                    className="social-fill"
                  />
                </svg>
              </a>

              <a
                href="https://www.tiktok.com/"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok"
              >
                <TikTokIcon />
              </a>

            </div>
          </div>

          <div className="footer-column">
            <h4>EXPLORE</h4>
            <a href="/">Home</a>
            <a href="/our-story">Our Story</a>
            <a href="/shop">Shop All</a>
            <a href="/our-story">Our Philosophy</a>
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
            <a href="tel:+94000000000">
              +94 00 000 0000
            </a>
            <a href="mailto:hello@velune.lk">
              hello@velune.lk
            </a>
            <p>Colombo, Sri Lanka</p>
            <small>We would love to hear from you.</small>
          </div>

        </div>

        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} VÉLUNE. ALL RIGHTS RESERVED.
          </span>

          <span>
            MADE WITH CARE, FOR YOUR EVERYDAY.
          </span>

          <a href="#home">
            BACK TO TOP ↑
          </a>
        </div>

      </footer>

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
