<div align="center">

# 🌮 The Little Taco Shop — Interactive Artisan Taqueria Web App

**A zero-dependency, multi-page restaurant & online ordering application engineered with heavy, production-grade HTML5, modular CSS3, and Vanilla JavaScript (ES6+).**

[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-d94e28?style=for-the-badge&logo=githubpages&logoColor=white)](https://kabirroy12345.github.io/HTML_CSS_JS/)
[![HTML5](https://img.shields.io/badge/HTML5-Semantic%20%26%20ARIA-E34F26?style=for-the-badge&logo=html5&logoColor=white)](#html5-engineering)
[![CSS3](https://img.shields.io/badge/CSS3-Design%20Tokens%20%26%20Grid-1572B6?style=for-the-badge&logo=css3&logoColor=white)](#css3-architecture)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B%20Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](#javascript-engine)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-2a9d8f?style=for-the-badge)](#architecture--data-flow)

### 🔗 **[Explore the Live Deployed Site → https://kabirroy12345.github.io/HTML_CSS_JS/](https://kabirroy12345.github.io/HTML_CSS_JS/)**

</div>

---

## 📸 Live Preview

<div align="center">
  <img src="assets/images/preview-hero.png" alt="The Little Taco Shop — Hero, Sticky Glassmorphic Navbar, Live Store Status & Interactive Menu Preview" width="100%" />
</div>

---

## 🎯 Project Overview

**The Little Taco Shop (LTS)** demonstrates deep fluency in core front-end web platform fundamentals—built **entirely without frameworks, bundlers, or CSS libraries**. Every interaction, layout, theme token, SVG visualization, modal dialog, and client-side state flow is hand-crafted using native browser APIs.

| Layer | Technologies & Platform APIs Used | Engineering Focus |
| :--- | :--- | :--- |
| **HTML5** | Semantic landmarks (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`), `<template>`, `<dialog>`, `<details>/<summary>`, `<figure>`, `<address>`, accessible `<table>` with `scope`, full ARIA attributes | Accessible DOM architecture, keyboard support, zero-div-soup markup |
| **CSS3** | 4-file modular architecture (`tokens`, `base`, `layout`, `components`), CSS Custom Properties, Light/Dark `[data-theme]` tokens, CSS Grid & Flexbox, `clamp()` fluid typography, glassmorphism (`backdrop-filter`), `::backdrop`, `@keyframes`, `prefers-reduced-motion` | Design-system scalability, zero horizontal overflow, responsive breakpoints |
| **JavaScript (ES6+)** | 6 modular scripts (`data`, `store`, `ui`, `menu`, `hours`, `contact`), reactive pub/sub Store with `localStorage` persistence, `<template>` cloning, real-time SVG DOM generation, `IntersectionObserver`, regex form validation, live clock & countdown engine | Predictable client-side state, offline/`file://` compatibility, zero console errors |

---

## ✨ Key Features

### 1. Interactive Menu & Ordering (`index.html`)
- **Multi-Facet Filtering & Sorting**: Filter 12 curated items by category (*Crunchy Tacos*, *Soft Tacos*, *Chef Specials*, *Sides & Drinks*), dietary chips (*Vegetarian*, *Gluten-Free*, *Spicy*, *Favorites*), real-time keyword search across names/descriptions/ingredients, and sorting (*Featured*, *Price Low → High*, *Price High → Low*, *Lowest Calories*).
- **Dynamic Pack Pricing**: Switch between **1 pc / 2 pcs / 3 pcs** bundles directly on each menu card with live price & calorie recalculation.
- **Quick-View Nutrition & Allergen Modal**: Native HTML5 `<dialog>` displaying per-piece calories, prep time, spice level, full ingredient list, allergen disclosures, and one-click add-to-bag.
- **Interactive Classic Pricing Matrix**: Filterable semantic `<table>` honoring the original Little Taco Shop menu with one-click order buttons.
- **Customer Reviews**: Read verified local reviews and submit new ratings stored in `localStorage`.

### 2. Live SVG Custom Taco Builder (`index.html#taco-builder`)
- **4-Step Interactive Configurator**: Pick tortilla, protein, house salsa, and multi-select toppings—or click **Surprise Me** to randomize a chef combination.
- **Real-Time SVG Taco Renderer**: Dynamically regenerates a layered vector illustration reflecting every ingredient's color and layer order.
- **Live Nutrition & Price Engine**: Recalculates total calories and price on every click, supports naming custom builds, and saves favorites to **My Saved Creations** (`localStorage`).

### 3. Persistent Shopping Bag, Promos & Checkout (Shared Across All Pages)
- **Slide-Over Cart Drawer**: Add/increment/decrement/remove items with live header badge synchronization across `index.html`, `hours.html`, and `contact.html`.
- **Real-Time Tax, Tip & Promo Engine**: Automatically computes subtotal, promo code discounts, 8.25% sales tax, and selectable kitchen tip (`0%`, `10%`, `15%`, `20%`).
- **Simulated Pickup Checkout & Order History**: Generates unique order confirmation IDs (`LTS-XXXXXX`), persists receipts in `localStorage`, and supports **one-click Reorder** from the Order History modal (`🧾`).

### 4. Live Store Hours, Crowd Forecast & Time Simulator (`hours.html`)
- **Real-Time Clock & Open/Closed Countdown**: Ticks live every second, computing whether the kitchen is open right now along with remaining service window progress bar.
- **Interactive Day & Time Simulator**: Test any day of the week and any hour to immediately verify kitchen availability.
- **Dynamic 7-Day Schedule & Hourly Crowd Chart**: Automatically highlights *Today* in the weekly table and renders a 12-hour dining room capacity bar chart with the active hour highlighted.

### 5. Contact, Table Reservations & Catering (`contact.html`)
- **3-Mode Dynamic Form**: Switch between *General Message*, *Table Reservation* (revealing date & party-size fields), and *Event Catering*.
- **Real-Time Validation & Auto-Saving Drafts**: Validates name length, email syntax, optional phone format, future reservation dates, party size (`1–20`), and live character count (`0 / 500`), while auto-saving drafts to `localStorage` on every keystroke.
- **Local Activity Log**: Persists submitted inquiries and reservations with one-click delete management.

---

## 🧪 Reviewer & Interviewer Quick-Test Guide

Want to test every JavaScript system on the [Live Demo](https://kabirroy12345.github.io/HTML_CSS_JS/) in under 60 seconds?

| Feature | How to Test | Expected Result |
| :--- | :--- | :--- |
| **Promo Code Engine** | Add items to the Bag, open **Bag**, enter `TACO10`, `LTS20` (orders `$15+`), or `FREESALSA` (orders `$6+`) | Discount line item appears, tax & total recalculate live, toast confirms code |
| **Custom Taco Builder** | Scroll to **Build Your Custom Taco**, select *Oaxacan Blue Corn* + *Mesquite Carne Asada* + toppings, click **Save** & **Add** | SVG shell turns blue, toppings appear on stack, saved creation persists across reload |
| **Theme Persistence** | Click the `🌙 / ☀️` toggle in the top header, then navigate to **Store Hours** and **Contact** | Entire CSS token palette switches cleanly and persists across pages & refreshes |
| **Hours Simulator** | Open **Store Hours**, choose *Sunday* at `22:00` vs *Friday* at `22:00` | Simulator dynamically reports `CLOSED` (Sun 9 PM close) vs `OPEN` (Fri 11 PM close) |
| **Form Validation & Drafts** | Open **Contact & Reserve**, click **Table Reservation**, submit blank, then fill valid fields | Inline errors highlight invalid fields; valid submission saves to Activity Log |

---

## 🏗️ Architecture & Data Flow

```mermaid
flowchart LR
    subgraph Pages["Multi-Page Semantic HTML5"]
        P1["index.html<br/>Menu, Builder, Matrix, Reviews"]
        P2["hours.html<br/>Clock, Simulator, Crowd Chart"]
        P3["contact.html<br/>Contact, Reservations, Drafts"]
    end

    subgraph JS["Modular Vanilla JavaScript (window.LTS)"]
        DATA["js/data.js<br/>Catalog, Builder, Promos, Schedule"]
        STORE["js/store.js<br/>Pub/Sub State + Cart Math"]
        UI["js/ui.js<br/>Theme, Drawer, Modals, Toasts, Clock"]
        CTRL["Page Controllers<br/>menu.js / hours.js / contact.js"]
    end

    LS[("Browser localStorage<br/>Cart, Theme, Orders, Favorites, Drafts")]

    P1 & P2 & P3 --> UI
    P1 --> CTRL
    P2 --> CTRL
    P3 --> CTRL
    DATA --> STORE
    DATA --> CTRL
    CTRL <--> STORE
    UI <--> STORE
    STORE <--> LS
```

### 📁 Repository Structure

```text
HTML_CSS_JS/
├── index.html                    # Main storefront, interactive menu, SVG taco builder & reviews
├── hours.html                    # Live clock, open/closed progress bar, time simulator & crowd chart
├── contact.html                  # Validated contact/reservation/catering form & activity log
├── favicon.ico                   # Custom site favicon
├── css/
│   ├── tokens.css                # Light & Dark theme custom properties, spacing, radii, shadows
│   ├── base.css                  # Reset, fluid typography, accessibility skip-link & reveal motion
│   ├── layout.css                # Sticky glassmorphic header, hero split, responsive grids & footer
│   └── components.css            # Cards, chips, builder controls, cart drawer, <dialog> & toasts
├── js/
│   ├── data.js                   # Menu dataset (12 items), builder options, promo rules & schedule
│   ├── store.js                  # Reactive pub/sub state container, cart math & localStorage sync
│   ├── ui.js                     # Shared theme toggle, live status pill, cart drawer, modals & toasts
│   ├── menu.js                   # Menu filtering/sorting, <template> renderer, SVG builder & reviews
│   ├── hours.js                  # Live ticking clock, day/time simulator & hourly crowd chart
│   └── contact.js                # Multi-mode validation, live character counter & draft persistence
└── assets/
    └── images/
        ├── preview-hero.png      # Live verified screenshot of the deployed application
        ├── tacos_and_drink_400x267.png
        ├── tacos_close_up_400x260.png
        └── tacos_tray_400x267.png
```

---

## 🚀 Getting Started Locally

No `npm install`, build step, or external runtime is required.

```bash
# 1. Clone the repository
git clone https://github.com/Kabirroy12345/HTML_CSS_JS.git
cd HTML_CSS_JS

# 2. Option A: Serve locally with Python (recommended)
python -m http.server 8000
# Then open http://localhost:8000

# 2. Option B: Open index.html directly in any modern browser
```

---

## ♿ Accessibility & Best Practices

- **Keyboard & Screen-Reader Ready**: Includes a focus-visible skip link (`Skip to main content`), semantic ARIA landmarks (`role="tablist"`, `aria-live="polite"`, `aria-expanded`, `aria-pressed`), and `Escape` dismissal for drawers and native `<dialog>` modals.
- **Reduced Motion Support**: Respects `@media (prefers-reduced-motion: reduce)` by disabling smooth scroll and transitions automatically.
- **Responsive Across Devices**: Fluid CSS Grid layouts (`repeat(auto-fill, minmax(280px, 1fr))`), collapsible mobile navigation drawer, and verified zero horizontal overflow.

---

## 👨‍💻 Author

**Kabir Roy**
- GitHub: [@Kabirroy12345](https://github.com/Kabirroy12345)
- Live Project: [https://kabirroy12345.github.io/HTML_CSS_JS/](https://kabirroy12345.github.io/HTML_CSS_JS/)
