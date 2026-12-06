import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);
import fs from "fs";
import path from "path";
import dotenv from "dotenv";
import mongoose from "mongoose";
import foodModel from "./models/foodModel.js";

dotenv.config();

const uploadsDir = path.resolve("uploads");

// Helper to resolve exact filename (handles .png / .jpg / .jpeg / .webp)
const resolveImageFilename = (baseName) => {
  const files = fs.readdirSync(uploadsDir);
  const match = files.find(
    (f) => path.parse(f).name.toLowerCase() === baseName.toLowerCase()
  );
  if (!match) {
    throw new Error(`Image not found in backend/uploads for: ${baseName}`);
  }
  return match;
};

const dishes = [
  // ─── Salad ──────────────────────────────────────────────────────────────────
  {
    baseImage: "food_1",
    name: "Green Asparagus & Egg Salad",
    category: "Salad",
    price: 140,
    description: "Crisp blanched asparagus spears topped with a soft yolk, fresh herbs, and light olive dressing.",
  },
  {
    baseImage: "food_2",
    name: "Mediterranean Herb Chicken Salad",
    category: "Salad",
    price: 160,
    description: "Fresh garden greens tossed with tender grilled strips, cherry tomatoes, and zesty vinaigrette.",
  },
  {
    baseImage: "food_3",
    name: "Radicchio & Roasted Veggie Salad",
    category: "Salad",
    price: 130,
    description: "Crunchy radicchio leaves layered with charred seasonal vegetables and tangy balsamic glaze.",
  },
  {
    baseImage: "food_4",
    name: "Grilled Paneer & Pepper Salad",
    category: "Salad",
    price: 150,
    description: "Char-grilled cottage cheese cubes over baby spinach, bell peppers, and mint-lemon dressing.",
  },
  {
    baseImage: "food_21",
    name: "Avocado & Tomato Toast Salad",
    category: "Salad",
    price: 145,
    description: "Creamy smashed avocado with heirloom tomatoes, feta crumbles, and microgreens.",
  },
  {
    baseImage: "food_22",
    name: "Pomegranate & Roasted Cauliflower Bowl",
    category: "Salad",
    price: 155,
    description: "Spiced roasted cauliflower florets with ruby pomegranate seeds, chickpeas, and fresh parsley.",
  },
  {
    baseImage: "food_23",
    name: "Classic Caesar Egg Salad",
    category: "Salad",
    price: 150,
    description: "Crisp romaine lettuce with boiled egg slices, shaved parmesan, croutons, and creamy Caesar dressing.",
  },

  // ─── Rolls ──────────────────────────────────────────────────────────────────
  {
    baseImage: "eggroleand bhurji",
    name: "Egg Bhurji & Boiled Egg Platter Roll",
    category: "Rolls",
    price: 95,
    description: "Spiced masala egg bhurji paired with boiled eggs and fresh coriander chutney.",
  },
  {
    baseImage: "rolls",
    name: "Crispy Chicken Tikka Roll",
    category: "Rolls",
    price: 120,
    description: "Flaky paratha wrapped around spiced crispy chicken, pickled onions, and mint mayo.",
  },
  {
    baseImage: "rollss",
    name: "Loaded Deli Sub Roll",
    category: "Rolls",
    price: 130,
    description: "Crusty baguette roll stuffed with sliced meats, crisp lettuce, tomatoes, and herb dressing.",
  },
  {
    baseImage: "spring roll",
    name: "Crispy Veg Spring Roll",
    category: "Rolls",
    price: 90,
    description: "Golden fried crunchy wrap filled with stir-fried julienned vegetables, served with sweet chili dip.",
  },
  {
    baseImage: "momoms",
    name: "Baked Stuffed Pizza Roll",
    category: "Rolls",
    price: 110,
    description: "Golden sesame-crusted baked roll oozing with spiced veggie filling and melted mozzarella.",
  },

  // ─── Deserts ────────────────────────────────────────────────────────────────
  {
    baseImage: "icecream",
    name: "Rainbow Sprinkle Vanilla Sundae",
    category: "Deserts",
    price: 110,
    description: "Three creamy vanilla bean scoops served in a crunchy rainbow-sprinkle waffle bowl.",
  },
  {
    baseImage: "rabdi",
    name: "Shahi Kesar Rabdi",
    category: "Deserts",
    price: 120,
    description: "Slow-simmered thickened sweet milk infused with cardamom, saffron strands, and dry fruits.",
  },
  {
    baseImage: "strawberry",
    name: "Fresh Strawberry Cream Parfait",
    category: "Deserts",
    price: 135,
    description: "Chilled whipped cream layered with juicy fresh strawberries and berry compote.",
  },

  // ─── Sandwich ───────────────────────────────────────────────────────────────
  {
    baseImage: "sandwich",
    name: "Grilled Club Sandwich & Fries",
    category: "Sandwich",
    price: 125,
    description: "Triple-decker toasted sandwich stacked with veggies, cheese, and sauces alongside crispy fries.",
  },
  {
    baseImage: "sandwich2",
    name: "Smoked Veggie & Tomato Stack Sandwich",
    category: "Sandwich",
    price: 115,
    description: "Multi-grain bread layered with fresh tomatoes, lettuce, cheese slices, and smoky mayo.",
  },
  {
    baseImage: "sandwich3",
    name: "Herb Mayo Coleslaw Club Sandwich",
    category: "Sandwich",
    price: 120,
    description: "Soft toasted bread loaded with creamy herb slaw, cucumber ribbons, and cheddar.",
  },

  // ─── Cake ───────────────────────────────────────────────────────────────────
  {
    baseImage: "cake",
    name: "Mango Glaze Cheesecake",
    category: "Cake",
    price: 160,
    description: "Velvety baked cheesecake on a buttery biscuit base topped with glossy mango glaze.",
  },
  {
    baseImage: "cake4",
    name: "Artisanal Vanilla Berry Pastry",
    category: "Cake",
    price: 175,
    description: "Delicate layered sponge pastry finished with vanilla cream quenelle and fruit pearls.",
  },
  {
    baseImage: "cupcake",
    name: "Vanilla Cherry Buttercream Cupcake",
    category: "Cake",
    price: 75,
    description: "Soft vanilla sponge cupcake swirled with pink strawberry buttercream and a glazed cherry.",
  },
  {
    baseImage: "strawberrycake",
    name: "Strawberry Velvet Cheesecake Slice",
    category: "Cake",
    price: 165,
    description: "Rich cream cheese slice crowned with tangy strawberry compote and fresh berries.",
  },
  {
    baseImage: "white cake",
    name: "Blueberry Cream White Forest Cake",
    category: "Cake",
    price: 180,
    description: "Light vanilla sponge frosted with whipped white chocolate cream and fresh blueberries.",
  },

  // ─── Pure Veg ───────────────────────────────────────────────────────────────
  {
    baseImage: "rice with veg",
    name: "Steamed Rice with Masala Veg Curry",
    category: "Pure Veg",
    price: 130,
    description: "Fragrant steamed basmati rice served with homestyle spiced mixed vegetable curry.",
  },

  // ─── Pasta ──────────────────────────────────────────────────────────────────
  {
    baseImage: "creamypasta",
    name: "Creamy Garlic Parmesan Rigatoni",
    category: "Pasta",
    price: 165,
    description: "Al dente rigatoni tubes coated in rich garlic-parmesan cream sauce with herbs.",
  },
  {
    baseImage: "pasta",
    name: "Arrabbiata Red Sauce Penne",
    category: "Pasta",
    price: 150,
    description: "Penne pasta tossed in a tangy, spicy roasted tomato and basil marinara sauce.",
  },
  {
    baseImage: "pasta3",
    name: "Classic Tomato & Herb Fusilli",
    category: "Pasta",
    price: 145,
    description: "Spiral fusilli simmered in rich Italian tomato sauce with cherry tomatoes and oregano.",
  },
  {
    baseImage: "pasta long ones",
    name: "Herb-Tossed Penne Pomodoro",
    category: "Pasta",
    price: 155,
    description: "Tender penne folded into a vibrant roasted red pepper and tomato basil sauce.",
  },
  {
    baseImage: "spagetti",
    name: "Baked Cheesy Lasagna & Pasta Bake",
    category: "Pasta",
    price: 185,
    description: "Oven-baked pasta layers smothered in rich savory sauce and golden melted mozzarella.",
  },
  {
    baseImage: "whitepasta",
    name: "Alfredo White Sauce Penne",
    category: "Pasta",
    price: 160,
    description: "Creamy butter-and-cheese Alfredo penne finished with crushed black pepper and parsley.",
  },
  {
    baseImage: "food_28",
    name: "Spinach & Grilled Chicken Fettuccine",
    category: "Pasta",
    price: 180,
    description: "Ribbon fettuccine tossed with tender chicken strips, baby spinach, and creamy garlic sauce.",
  },

  // ─── Noodles ────────────────────────────────────────────────────────────────
  {
    baseImage: "boilegg with chicken",
    name: "Spicy Chicken & Boiled Egg Ramen Bowl",
    category: "Noodles",
    price: 175,
    description: "Steaming savory noodle bowl topped with spiced chicken, soft-boiled egg, and scallions.",
  },
  {
    baseImage: "food_30",
    name: "Classic Chili Garlic Hakka Noodles",
    category: "Noodles",
    price: 130,
    description: "Wok-tossed noodles infused with roasted garlic, soy sauce, and crunchy spring onions.",
  },
  {
    baseImage: "food_31",
    name: "Seafood & Pepper Stir-Fry Noodles",
    category: "Noodles",
    price: 190,
    description: "Savory stir-fried noodles tossed with succulent prawns, squid rings, and bell peppers.",
  },
  {
    baseImage: "food_32",
    name: "Vietnamese Pho Rice Noodle Soup",
    category: "Noodles",
    price: 170,
    description: "Aromatic clear broth with flat rice noodles, tender meat slices, fresh basil, and lime.",
  },
  {
    baseImage: "noodles3",
    name: "Herb & Olive Oil Spaghetti Noodles",
    category: "Noodles",
    price: 145,
    description: "Lightly tossed long noodles with fresh parsley, garlic, olive oil, and chili flakes.",
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    console.log("Connected to MongoDB");

    let inserted = 0;
    for (const dish of dishes) {
      const imageFilename = resolveImageFilename(dish.baseImage);
      const exists = await foodModel.findOne({ name: dish.name });
      if (!exists) {
        await foodModel.create({
          name: dish.name,
          description: dish.description,
          price: dish.price,
          category: dish.category,
          image: imageFilename,
        });
        inserted++;
      }
    }

    console.log(`Seeding complete. Inserted ${inserted} new items.`);
    process.exit(0);
  } catch (err) {
    console.error("Seed error:", err.message);
    process.exit(1);
  }
};

seed();