// Lazy Meal Prep Plan data: built-in foods, plan meals, week rotation.
// Values are per 100 g when unit is "g", otherwise per one unit.

const BUILTIN_FOODS = [
  { name: "Ground beef 93/7, cooked (Costco tube)", unit: "g", defaultQty: 180, calories: 215, protein: 28.5, carbs: 0, fat: 10.5 },
  { name: "Chicken breast, cooked", unit: "g", defaultQty: 160, calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { name: "White rice, cooked", unit: "g", defaultQty: 200, calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3 },
  { name: "Kirkland Organic Greek Yogurt, plain nonfat", unit: "g", defaultQty: 170, calories: 59, protein: 10.6, carbs: 4.1, fat: 0 },
  { name: "Kirkland Organic Blueberries, frozen", unit: "g", defaultQty: 100, calories: 50, protein: 0.7, carbs: 12.1, fat: 0.7 },
  { name: "Nature's Path Pumpkin Seed + Flax Granola", unit: "g", defaultQty: 40, calories: 473, protein: 10.9, carbs: 67.3, fat: 18.2 },
  { name: "Frozen mixed vegetables", unit: "g", defaultQty: 150, calories: 35, protein: 1.8, carbs: 6.5, fat: 0.2 },
  { name: "Sauce, any (30 g = 2 tbsp)", unit: "g", defaultQty: 30, calories: 200, protein: 2, carbs: 10, fat: 17 },
  { name: "Banana", unit: "g", defaultQty: 120, calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3 },
  { name: "Apple", unit: "g", defaultQty: 180, calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2 },
  { name: "Whole milk", unit: "g", defaultQty: 240, calories: 61, protein: 3.2, carbs: 4.8, fat: 3.3 },
  { name: "Rolled oats, dry", unit: "g", defaultQty: 40, calories: 389, protein: 16.9, carbs: 66, fat: 6.9 },
  { name: "Peanut butter", unit: "g", defaultQty: 32, calories: 588, protein: 25, carbs: 20, fat: 50 },
  { name: "Cheddar cheese", unit: "g", defaultQty: 30, calories: 402, protein: 25, carbs: 1.3, fat: 33 },
  { name: "Avocado", unit: "g", defaultQty: 70, calories: 160, protein: 2, carbs: 9, fat: 15 },
  { name: "Tuna, canned in water, drained", unit: "g", defaultQty: 120, calories: 116, protein: 26, carbs: 0, fat: 1 },
  { name: "Honey", unit: "g", defaultQty: 20, calories: 304, protein: 0.3, carbs: 82, fat: 0 },
  { name: "White bread", unit: "g", defaultQty: 50, calories: 265, protein: 9, carbs: 49, fat: 3.2 },
  { name: "Olive oil", unit: "g", defaultQty: 14, calories: 884, protein: 0, carbs: 0, fat: 100 },
  { name: "Kirkland Eggs, large", unit: "egg", defaultQty: 2, calories: 70, protein: 6, carbs: 0, fat: 5 },
  { name: "Protein shake, 30 g", unit: "bottle", defaultQty: 1, calories: 150, protein: 30, carbs: 4, fat: 2.5 },
  { name: "Flour tortilla", unit: "tortilla", defaultQty: 2, calories: 140, protein: 4, carbs: 24, fat: 3.5 }
];

// One-tap plan logging. Items reference built-in foods by name.
const PLAN_MEALS = [
  {
    key: "meal1", label: "Log Meal 1 · Yogurt bowl + eggs", meal: "breakfast",
    items: [
      { food: "Kirkland Organic Greek Yogurt, plain nonfat", qty: 170 },
      { food: "Kirkland Organic Blueberries, frozen", qty: 100 },
      { food: "Nature's Path Pumpkin Seed + Flax Granola", qty: 40 },
      { food: "Kirkland Eggs, large", qty: 2 }
    ]
  },
  {
    key: "meal2", label: "Log Meal 2 · Beef + rice bowl", meal: "lunch",
    items: [
      { food: "Ground beef 93/7, cooked (Costco tube)", qty: 180 },
      { food: "White rice, cooked", qty: 200 },
      { food: "Frozen mixed vegetables", qty: 150 },
      { food: "Sauce, any (30 g = 2 tbsp)", qty: 30 }
    ]
  },
  {
    key: "meal3", label: "Log Meal 3 · Chicken + rice bowl", meal: "dinner",
    items: [
      { food: "Chicken breast, cooked", qty: 160 },
      { food: "White rice, cooked", qty: 200 },
      { food: "Frozen mixed vegetables", qty: 150 },
      { food: "Sauce, any (30 g = 2 tbsp)", qty: 30 }
    ]
  },
  {
    key: "shake", label: "Log the shake", meal: "snacks",
    items: [
      { food: "Protein shake, 30 g", qty: 1 }
    ]
  },
  {
    key: "snack", label: "Log the snack", meal: "snacks",
    items: [
      { food: "Kirkland Organic Greek Yogurt, plain nonfat", qty: 100 },
      { food: "Nature's Path Pumpkin Seed + Flax Granola", qty: 60 },
      { food: "Kirkland Organic Blueberries, frozen", qty: 100 },
      { food: "Peanut butter", qty: 24 }
    ]
  }
];

const WEEK_SAUCES = [
  { day: "Monday", sauce: "Taco", note: "Salsa + Greek yogurt on the beef bowl. Start the week with the strongest flavor." },
  { day: "Tuesday", sauce: "Buffalo ranch", note: "Hot sauce, yogurt and ranch powder on the chicken bowl." },
  { day: "Wednesday", sauce: "BBQ", note: "BBQ on beef at lunch, your call at dinner. Prep 2 happens tonight after dinner." },
  { day: "Thursday", sauce: "Teriyaki", note: "Teriyaki on chicken. Fresh Prep 2 boxes start today." },
  { day: "Friday", sauce: "Burger sauce", note: "Mayo, ketchup and mustard on the beef bowl. Cheeseburger bowl night." },
  { day: "Saturday", sauce: "Sriracha mayo", note: "On everything today. Sunday's boxes come out of the freezer tonight and into the fridge." },
  { day: "Sunday", sauce: "Dealer's choice", note: "Whatever bottle is closest. Prep 1 this afternoon resets the whole fridge." }
];

const SHOPPING_ITEMS = [
  { item: "Frozen ground beef 93/7, Costco 1 lb tubes", qty: "4 tubes · 4 lb" },
  { item: "Frozen chicken breast", qty: "~2 kg · 4.4 lb" },
  { item: "Eggs", qty: "2 dozen · 24" },
  { item: "Greek yogurt, plain 0–2%", qty: "1.9 kg · 4.2 lb" },
  { item: "Dry rice (white or jasmine)", qty: "1 kg · 2.2 lb" },
  { item: "Frozen berries", qty: "1.4 kg · 3.1 lb" },
  { item: "Frozen vegetables (any mix)", qty: "~2 kg · 4.4 lb" },
  { item: "Granola", qty: "1 bag · ~700 g" },
  { item: "Peanut butter", qty: "1 jar · ~170 g a week" },
  { item: "Protein shakes, 30 g each", qty: "7 bottles" },
  { item: "Tortillas (optional)", qty: "1 pack" },
  { item: "Seasoning packets: taco + chili", qty: "2–3 packs" }
];

const SHOPPING_TEXT = "Lazy Meal Prep weekly shop\n" +
  SHOPPING_ITEMS.map(i => "- " + i.item + ": " + i.qty).join("\n") +
  "\nSauce shelf (buy once): salsa, hot sauce, ranch seasoning, BBQ sauce, teriyaki sauce, mayonnaise, ketchup, mustard, sriracha, soy sauce, salt, pepper, garlic powder.";

const SAUCES = [
  { name: "Taco", best: "Beef", text: "Salsa + a spoon of Greek yogurt stirred in. For beef days when you want the full taco bowl, or load it into tortillas." },
  { name: "Buffalo ranch", best: "Chicken", text: "Hot sauce + Greek yogurt + ranch seasoning packet powder. The chicken bowl that tastes like wings night." },
  { name: "BBQ", best: "Either", text: "Sugar-free or regular BBQ sauce, straight from the bottle. Best on beef, good on chicken." },
  { name: "Teriyaki", best: "Chicken", text: "Bottled teriyaki or soy sauce + honey. Turns the chicken and rice into a completely different meal." },
  { name: "Burger sauce", best: "Beef", text: "Mayo + ketchup + mustard mixed in a jar once a week. The beef bowl becomes a cheeseburger bowl. Add pickles if you have them." },
  { name: "Sriracha mayo", best: "Either", text: "Mayo + sriracha + squeeze of lime if it is around. The emergency sauce: good on beef, chicken, and eggs." }
];
