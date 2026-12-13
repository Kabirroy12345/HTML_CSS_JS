/* ==========================================================================
   js/data.js — Catalog, Custom Taco Builder Config, Schedule & Promo Data
   ========================================================================== */

(function (LTS) {
  "use strict";

  const MENU_ITEMS = [
    {
      id: "crunchy-beef",
      name: "Classic Crunchy Beef",
      category: "crunchy",
      description:
        "Double-seasoned ground chuck in a freshly fried white corn shell with aged cheddar, crisp iceberg, and heirloom pico.",
      image: "assets/images/tacos_close_up_400x260.png",
      tiers: { 1: 1.5, 2: 2.5, 3: 3.25 },
      calories: 230,
      prepMinutes: 6,
      spice: 1,
      tags: ["gf", "popular"],
      allergens: ["Dairy"],
      ingredients: ["Crisp White Corn Shell", "Spiced Beef Chuck", "Aged Cheddar", "Iceberg Lettuce", "Pico de Gallo"]
    },
    {
      id: "crunchy-tinga",
      name: "Smoky Chicken Tinga",
      category: "crunchy",
      description:
        "Shredded chicken simmered in roasted tomato-chipotle adobo, topped with cotija cheese, cilantro, and pickled red onion.",
      image: "assets/images/tacos_tray_400x267.png",
      tiers: { 1: 1.85, 2: 3.25, 3: 4.4 },
      calories: 210,
      prepMinutes: 7,
      spice: 2,
      tags: ["gf", "spicy"],
      allergens: ["Dairy"],
      ingredients: ["Crisp Corn Shell", "Chipotle Chicken Tinga", "Cotija Cheese", "Pickled Red Onion", "Cilantro"]
    },
    {
      id: "crunchy-black-bean",
      name: "Crispy Black Bean & Corn",
      category: "crunchy",
      description:
        "Charred sweet corn, cumin-garlic black beans, avocado crema, and crispy radish ribbons inside a golden corn shell.",
      image: "assets/images/tacos_and_drink_400x267.png",
      tiers: { 1: 1.65, 2: 2.9, 3: 3.95 },
      calories: 195,
      prepMinutes: 5,
      spice: 1,
      tags: ["veg", "gf"],
      allergens: [],
      ingredients: ["Crisp Corn Shell", "Cumin Black Beans", "Roasted Corn", "Avocado Crema", "Radish"]
    },
    {
      id: "soft-carnitas",
      name: "Slow-Braised Carnitas",
      category: "soft",
      description:
        "12-hour citrus-and-garlic braised pork shoulder crisped on the plancha, served on warm heirloom flour tortillas.",
      image: "assets/images/tacos_tray_400x267.png",
      tiers: { 1: 2.0, 2: 3.5, 3: 4.5 },
      calories: 265,
      prepMinutes: 7,
      spice: 1,
      tags: ["popular"],
      allergens: ["Gluten"],
      ingredients: ["Warm Flour Tortilla", "Citrus Pork Carnitas", "White Onion", "Cilantro", "Salsa Verde"]
    },
    {
      id: "soft-carne-asada",
      name: "Charred Carne Asada",
      category: "soft",
      description:
        "Lime-marinated flank steak seared over mesquite charcoal with charred scallion salsa and fresh guacamole.",
      image: "assets/images/tacos_close_up_400x260.png",
      tiers: { 1: 2.45, 2: 4.4, 3: 5.95 },
      calories: 280,
      prepMinutes: 8,
      spice: 2,
      tags: ["popular", "spicy"],
      allergens: ["Gluten"],
      ingredients: ["Hand-Pressed Tortilla", "Mesquite Flank Steak", "Guacamole", "Charred Scallion Salsa", "Lime"]
    },
    {
      id: "soft-mushroom",
      name: "Roasted Mushroom & Poblano",
      category: "soft",
      description:
        "Garlic-thyme cremini mushrooms roasted with blistered poblano strips, queso fresco, and toasted pepitas.",
      image: "assets/images/tacos_and_drink_400x267.png",
      tiers: { 1: 1.95, 2: 3.45, 3: 4.75 },
      calories: 185,
      prepMinutes: 6,
      spice: 1,
      tags: ["veg"],
      allergens: ["Gluten", "Dairy"],
      ingredients: ["Soft Tortilla", "Cremini Mushrooms", "Poblano Peppers", "Queso Fresco", "Toasted Pepitas"]
    },
    {
      id: "special-birria",
      name: "Quesa-Birria Consomé",
      category: "specials",
      description:
        "Crispy griddled tortilla dipped in guajillo beef broth, stuffed with melted Oaxaca cheese and braised brisket. Includes consomé cup.",
      image: "assets/images/tacos_close_up_400x260.png",
      tiers: { 1: 3.25, 2: 5.95, 3: 8.25 },
      calories: 340,
      prepMinutes: 10,
      spice: 2,
      tags: ["popular", "spicy"],
      allergens: ["Dairy", "Gluten"],
      ingredients: ["Dipped Corn-Flour Tortilla", "Guajillo Beef Birria", "Oaxaca Cheese", "Onion & Cilantro", "Rich Consomé"]
    },
    {
      id: "special-baja-fish",
      name: "Crispy Baja Cod",
      category: "specials",
      description:
        "Sparkling-batter wild cod with shredded purple cabbage slaw, chipotle-lime crema, and pickled jalapeño.",
      image: "assets/images/tacos_tray_400x267.png",
      tiers: { 1: 2.95, 2: 5.4, 3: 7.5 },
      calories: 270,
      prepMinutes: 9,
      spice: 2,
      tags: ["spicy"],
      allergens: ["Fish", "Gluten", "Dairy"],
      ingredients: ["Warm Tortilla", "Crispy Cod", "Purple Cabbage Slaw", "Chipotle Crema", "Pickled Jalapeño"]
    },
    {
      id: "special-al-pastor",
      name: "Al Pastor Trompo",
      category: "specials",
      description:
        "Achiote-marinated pork shaved from the vertical spit with caramelized grilled pineapple and habanero-mango salsa.",
      image: "assets/images/tacos_and_drink_400x267.png",
      tiers: { 1: 2.5, 2: 4.6, 3: 6.4 },
      calories: 255,
      prepMinutes: 7,
      spice: 3,
      tags: ["gf", "spicy", "popular"],
      allergens: [],
      ingredients: ["Double Corn Tortilla", "Achiote Pork", "Grilled Pineapple", "Habanero Salsa", "Cilantro"]
    },
    {
      id: "side-chips-salsa",
      name: "Chips & Roasted Salsa Trio",
      category: "sides",
      description:
        "Warm sea-salted tortilla chips paired with salsa roja, tomatillo verde, and smoky morita chile dip.",
      image: "assets/images/tacos_and_drink_400x267.png",
      tiers: { 1: 2.0, 2: 3.5, 3: 4.95 },
      calories: 310,
      prepMinutes: 3,
      spice: 1,
      tags: ["veg", "gf", "popular"],
      allergens: [],
      ingredients: ["House Corn Chips", "Salsa Roja", "Tomatillo Verde", "Morita Chile Dip"]
    },
    {
      id: "side-street-corn",
      name: "Esquites Street Corn Cup",
      category: "sides",
      description:
        "Charred sweet corn tossed with lime, cotija, ancho chili dust, and cilantro crema.",
      image: "assets/images/tacos_tray_400x267.png",
      tiers: { 1: 3.25, 2: 5.75, 3: 7.95 },
      calories: 290,
      prepMinutes: 5,
      spice: 1,
      tags: ["veg", "gf"],
      allergens: ["Dairy"],
      ingredients: ["Sweet Corn", "Cotija Cheese", "Ancho Chili", "Lime", "Cilantro Crema"]
    },
    {
      id: "side-horchata",
      name: "Cinnamon Vanilla Horchata",
      category: "sides",
      description:
        "House-steeped long-grain rice milk infused with Ceylon cinnamon, toasted almonds, and Madagascar vanilla.",
      image: "assets/images/tacos_and_drink_400x267.png",
      tiers: { 1: 2.75, 2: 4.95, 3: 6.95 },
      calories: 175,
      prepMinutes: 2,
      spice: 0,
      tags: ["veg", "gf"],
      allergens: ["Tree Nuts"],
      ingredients: ["Steeped Rice Milk", "Ceylon Cinnamon", "Toasted Almond", "Vanilla Bean"]
    }
  ];

  const BUILDER_CONFIG = {
    tortillas: [
      { id: "corn", name: "Heirloom White Corn", price: 1.0, cal: 75, color: "#f3cf7a", note: "Gluten-Free" },
      { id: "crunchy", name: "Crisp Fried Corn", price: 1.15, cal: 95, color: "#e5b54f", note: "Crunchy & GF" },
      { id: "flour", name: "Artisan Flour", price: 1.0, cal: 110, color: "#efe0c6", note: "Soft & Pillow-like" },
      { id: "blue-corn", name: "Oaxacan Blue Corn", price: 1.35, cal: 80, color: "#4d5b7c", note: "Stone-Ground GF" }
    ],
    proteins: [
      { id: "carne-asada", name: "Mesquite Carne Asada", price: 1.75, cal: 135, color: "#6d3623", note: "Charred Steak" },
      { id: "carnitas", name: "Citrus Carnitas", price: 1.45, cal: 150, color: "#9e5932", note: "12-Hr Braised Pork" },
      { id: "tinga", name: "Chicken Tinga", price: 1.35, cal: 115, color: "#b64428", note: "Smoky Chipotle" },
      { id: "black-bean", name: "Spiced Black Beans", price: 0.95, cal: 90, color: "#332a2e", note: "Vegan & GF" },
      { id: "mushroom", name: "Poblano Mushrooms", price: 1.25, cal: 75, color: "#6b5444", note: "Vegetarian" }
    ],
    salsas: [
      { id: "verde", name: "Tomatillo Verde", price: 0.25, cal: 15, color: "#66a14c", spice: 1, note: "Bright & Tangy" },
      { id: "pico", name: "Fresh Pico de Gallo", price: 0.25, cal: 12, color: "#d94e28", spice: 1, note: "Crisp Tomato" },
      { id: "habanero", name: "Mango Habanero", price: 0.45, cal: 20, color: "#ef8a17", spice: 3, note: "Sweet Fire" },
      { id: "morita", name: "Smoky Morita", price: 0.35, cal: 18, color: "#8f251b", spice: 2, note: "Roasted Chili" }
    ],
    toppings: [
      { id: "cilantro", name: "Cilantro & Onion", price: 0.0, cal: 8, color: "#3d8b40" },
      { id: "cotija", name: "Aged Cotija Cheese", price: 0.45, cal: 45, color: "#fff8e7" },
      { id: "guac", name: "Chunky Guacamole", price: 0.85, cal: 75, color: "#76b041" },
      { id: "pickled-onion", name: "Pickled Red Onion", price: 0.3, cal: 10, color: "#b93160" },
      { id: "pineapple", name: "Grilled Pineapple", price: 0.4, cal: 22, color: "#f6c945" },
      { id: "jalapeno", name: "Crispy Jalapeños", price: 0.35, cal: 25, color: "#4e7c33" }
    ]
  };

  const PROMO_CODES = {
    TACO10: { code: "TACO10", type: "percent", value: 10, minSubtotal: 0, label: "10% off entire order" },
    LTS20: { code: "LTS20", type: "percent", value: 20, minSubtotal: 15, label: "20% off orders $15+" },
    FREESALSA: { code: "FREESALSA", type: "fixed", value: 2.0, minSubtotal: 6, label: "$2.00 off orders $6+" }
  };

  // Day index follows JS Date.getDay() -> 0 = Sunday ... 6 = Saturday
  const STORE_SCHEDULE = [
    { dayIndex: 0, day: "Sunday", open: 11, close: 21, label: "11:00 AM – 9:00 PM", note: "Family Taco Platter Day" },
    { dayIndex: 1, day: "Monday", open: 11, close: 21, label: "11:00 AM – 9:00 PM", note: "Meatless Monday Specials" },
    { dayIndex: 2, day: "Tuesday", open: 11, close: 21, label: "11:00 AM – 9:00 PM", note: "Taco Tuesday — Extra Guac" },
    { dayIndex: 3, day: "Wednesday", open: 11, close: 21, label: "11:00 AM – 9:00 PM", note: "Midweek Horchata Refills" },
    { dayIndex: 4, day: "Thursday", open: 11, close: 21, label: "11:00 AM – 9:00 PM", note: "Birria Consomé Batch" },
    { dayIndex: 5, day: "Friday", open: 11, close: 23, label: "11:00 AM – 11:00 PM", note: "Late-Night Window Open" },
    { dayIndex: 6, day: "Saturday", open: 11, close: 23, label: "11:00 AM – 11:00 PM", note: "Weekend Patio & Music" }
  ];

  const DEFAULT_REVIEWS = [
    {
      id: "rev-1",
      author: "Maya Lin",
      rating: 5,
      favoriteItem: "Quesa-Birria Consomé",
      date: "2 days ago",
      comment: "The birria consommé is unreal and the live custom taco builder made ordering for our whole team effortless."
    },
    {
      id: "rev-2",
      author: "Mateo Alvarez",
      rating: 5,
      favoriteItem: "Al Pastor Trompo",
      date: "5 days ago",
      comment: "Charred pineapple with mango habanero salsa hits the exact balance of smoky heat and bright citrus."
    },
    {
      id: "rev-3",
      author: "Priya Nair",
      rating: 5,
      favoriteItem: "Crispy Black Bean & Corn",
      date: "1 week ago",
      comment: "Best gluten-free and vegetarian taco options in Kansas City. Fresh corn shells stay crisp until the last bite."
    }
  ];

  LTS.DATA = {
    MENU_ITEMS,
    BUILDER_CONFIG,
    PROMO_CODES,
    STORE_SCHEDULE,
    DEFAULT_REVIEWS
  };
})(window.LTS = window.LTS || {});
