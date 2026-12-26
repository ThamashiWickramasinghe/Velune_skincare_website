
import React, { useState } from "react";
import {
  ArrowUpRight,
  Heart,
  Leaf,
  ShieldCheck,
  Sparkles,
  Eye,
  Target,
  UserRound,
  ShoppingBag,
  Menu,
  X
} from "lucide-react";

import aboutHero from "./assets/home1.jpg";
import aboutSunCare from "./assets/about8.jpg";
import aboutRoutine from "./assets/about4.jpg";
import aboutLifestyle from "./assets/about2.jpg";
import aboutGlow from "./assets/about5.jpg";
import aboutProducts from "./assets/about.jpg";
import aboutBodyCare from "./assets/about7.jpg";
import aboutBasket from "./assets/about3.jpg";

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
function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      <div className="announcement">
        <span>THE VÉLUNE EDIT</span>
        <span className="announcement-divider">✦</span>
        <span>A LITTLE MORE CARE, EVERY DAY</span>

        <a href="/#shop">
          EXPLORE THE COLLECTION <ArrowUpRight size={12} />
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
          <a href="/" onClick={closeMenu}>
            Home
          </a>

          <a
            href="/our-story"
            onClick={closeMenu}
            className="active"
          >
            Our Story
          </a>

          <a href="/shop" onClick={closeMenu}>
            Shop
          </a>
        </nav>

        <div className="header-actions">

          {/* LOGIN BUTTON - CONNECTED TO SHOP LOGIN MODAL */}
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
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span className="bag-count">0</span>
          </a>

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
              <svg viewBox="0 0 24 24">
                <path
                  d="M15.8 3c.3 2.2 1.5 3.5 3.7 3.7v3.1a8 8 0 0 1-3.7-1.1v6.7a6.1 6.1 0 1 1-6.1-6.1c.4 0 .8 0 1.2.1v3.3a3 3 0 1 0 1.7 2.7V3h3.2Z"
                  className="social-fill"
                />
              </svg>
            </a>

          </div>
        </div>

        <div className="footer-column">
          <h4>EXPLORE</h4>
          <a href="/">Home</a>
          <a href="/our-story">Our Story</a>
          <a href="/shop">Shop All</a>
          <a href="/our-story#promise">Our Philosophy</a>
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
          <a href="tel:+94000000000">+94 00 000 0000</a>
          <a href="mailto:hello@velune.lk">hello@velune.lk</a>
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

        <a href="#top">
          BACK TO TOP ↑
        </a>
      </div>

    </footer>
  );
}

// MAIN OUR STORY PAGE
export default function OurStory() {
  return (
    <div className="site-shell our-story-page" id="top">

      <SiteHeader />

      <main>

        {/* STORY HERO */}
        <section className="story-hero-banner">

          <img
            src={aboutHero}
            alt="VÉLUNE skincare and natural beauty"
          />

          <div className="story-hero-shade" />

          <div className="story-hero-text">
            <p className="eyebrow">THE VÉLUNE PHILOSOPHY</p>

            <h1>
              Feel good in
              <br />
              <em>your own skin.</em>
            </h1>

            <p>
              Thoughtful care. Simple rituals. A little more love, every day.
            </p>
          </div>

        </section>

        {/* OUR STORY INTRODUCTION */}
        <section className="our-story-intro">

          <div className="story-intro-heading">
            <p className="eyebrow">A NOTE FROM VÉLUNE</p>
            <h2>Our <em>Story</em></h2>
            <span className="story-heading-line" />
          </div>

          <div className="story-intro-content">

            <div className="story-intro-copy">

              <p className="story-quote">
                “We believe skincare should feel less like a routine
                and more like a moment you look forward to.”
              </p>

              <p>
                VÉLUNE was created around a simple idea: caring for your
                skin should feel personal, uncomplicated and uplifting.
                We bring together thoughtfully selected skincare essentials
                to help you build rituals that fit naturally into your
                everyday life.
              </p>

              <p>
                From a gentle morning cleanse to a quiet evening routine,
                every little moment is an opportunity to slow down and
                give yourself care.
              </p>

              <a className="button button-dark" href="/shop">
                DISCOVER OUR COLLECTION
                <ArrowUpRight size={15} />
              </a>

            </div>

            <div className="story-intro-gallery">
              <img
                className="intro-photo intro-photo-one"
                src={aboutSunCare}
                alt="Sun care skincare essentials"
              />

              <img
                className="intro-photo intro-photo-two"
                src={aboutRoutine}
                alt="A skincare routine moment"
              />

              <img
                className="intro-photo intro-photo-three"
                src={aboutLifestyle}
                alt="Everyday beauty and skincare products"
              />
            </div>

          </div>
        </section>

        {/* VALUES */}
        <section className="story-values-section" id="promise">

          <div className="story-values-heading">
            <p className="eyebrow">WHAT MATTERS TO US</p>

            <h2>
              Our identity, <em>values</em>
              <br />
              and philosophy.
            </h2>
          </div>

          <div className="story-values-ribbon">

            <div>
              <Leaf />
              <span>Thoughtful<br />choices</span>
            </div>

            <div>
              <Heart />
              <span>Self-care<br />moments</span>
            </div>

            <div>
              <ShieldCheck />
              <span>Quality<br />first</span>
            </div>

            <div>
              <Sparkles />
              <span>Everyday<br />glow</span>
            </div>

          </div>

          <div className="story-mission-card">

            <article>
              <div className="mission-title">
                <Eye />
                <h3>Our Vision</h3>
              </div>

              <p>
                To make everyday skincare feel meaningful, accessible
                and enjoyable, helping everyone feel comfortable and
                confident in their own skin.
              </p>
            </article>

            <span className="mission-divider" />

            <article>
              <div className="mission-title">
                <Target />
                <h3>Our Mission</h3>
              </div>

              <p>
                To thoughtfully select skincare essentials and inspire
                simple, personal routines through care, quality and
                considered choices.
              </p>
            </article>

          </div>
        </section>

        {/* SELF CARE RITUAL */}
        <section className="story-ritual-section">

          <div className="ritual-copy">
            <p className="eyebrow">THE LITTLE THINGS</p>

            <h2>
              Make time for
              <br />
              <em>yourself.</em>
            </h2>

            <p>
              Skincare is more than the products on your shelf. It is
              the few minutes you take for yourself, the comfort of
              a familiar ritual and the confidence that comes from
              caring for your skin in your own way.
            </p>

            <a className="text-link" href="/shop">
              FIND YOUR EVERYDAY ESSENTIALS
              <ArrowUpRight size={15} />
            </a>
          </div>

          <div className="ritual-image-grid">

            <img
              src={aboutGlow}
              alt="A beauty product and skincare moment"
            />

            <img
              src={aboutProducts}
              alt="A collection of skincare essentials"
            />

            <img
              src={aboutBodyCare}
              alt="Body care products as part of a self-care ritual"
            />

            <img
              src={aboutBasket}
              alt="Carefully arranged everyday care products"
            />

          </div>
        </section>

        {/* CLOSING SECTION */}
        <section className="story-closing">

          <p className="eyebrow">YOUR SKIN, YOUR STORY</p>

          <h2>
            A little more care.
            <br />
            <em>A little more you.</em>
          </h2>

          <a className="button button-light" href="/shop">
            EXPLORE VÉLUNE
            <ArrowUpRight size={15} />
          </a>

        </section>

      </main>

      <SiteFooter />

    </div>
  );
}
