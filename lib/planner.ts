export type PlanInput = { goal: string; level: "beginner" | "intermediate" | "advanced"; daysPerWeek: number; diet: "veg" | "egg" | "nonveg"; age: number; sex: "female" | "male"; weightKg: number; heightCm: number };

const GOAL_CLASSES: Record<string, string[]> = {
  "weight-loss": ["Zumba Morning Party", "Lunch Break HIIT", "Evening Zumba", "Bollywood Burn", "Fat Burn HIIT"],
  "belly-fat": ["Fat Burn HIIT", "Core Crusher", "Lunch Break HIIT", "Power HIIT", "Evening Zumba"],
  flexibility: ["Sunrise Flow", "PCOS Balance Yoga", "Desk Reset Mobility", "Afternoon Stretch", "Wind-Down Meditation"],
  cardio: ["Bollywood Burn", "Hip-Hop Groove", "Power HIIT", "Evening Zumba", "Zumba Morning Party"],
  strength: ["Bodyweight Strength", "Core Crusher", "Power HIIT", "Desk Reset Mobility", "Fat Burn HIIT"],
  calm: ["Wind-Down Meditation", "Sunrise Flow", "Afternoon Stretch", "PCOS Balance Yoga", "Desk Reset Mobility"],
};
const RECOVERY = ["Afternoon Stretch", "Wind-Down Meditation", "Sunrise Flow"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

const MEALS = {
  breakfast: { veg: ["Vegetable poha + curd", "Moong dal chilla (2) + mint chutney", "Besan-oats upma + fruit", "Idli (3) + sambar + coconut chutney"], egg: ["2-egg masala omelette + 1 multigrain toast", "Egg bhurji + 1 roti", "Boiled eggs (2) + poha"], nonveg: ["2-egg omelette + 1 multigrain toast", "Egg bhurji + 1 roti", "Chicken sandwich (whole wheat)"] },
  lunch: { veg: ["2 rotis + dal + seasonal sabzi + cucumber salad", "Brown rice + rajma + salad + curd", "Paneer bhurji (100g) + 2 rotis + salad", "Vegetable khichdi + curd + papad"], egg: ["2 rotis + dal + egg curry (2) + salad", "Brown rice + dal + sabzi + curd"], nonveg: ["2 rotis + grilled chicken curry (120g) + salad", "Brown rice + fish curry (120g) + sabzi", "Chicken tikka (120g) + roti + salad"] },
  snack: { veg: ["Roasted chana + green tea", "Fruit bowl + 10 almonds", "Sprouts chaat", "Buttermilk + handful of makhana"], egg: ["Boiled egg + fruit", "Roasted chana + green tea"], nonveg: ["Boiled egg + fruit", "Roasted chana + green tea"] },
  dinner: { veg: ["Tofu or paneer stir-fry + 1 roti + sautéed veg", "Mixed vegetable soup + moong dal cheela", "Dal palak + 1 roti + salad", "Quinoa-vegetable pulao + raita"], egg: ["Egg curry (2) + 1 roti + salad", "Mixed vegetable soup + dal + roti"], nonveg: ["Grilled fish/chicken (120g) + sautéed veg + 1 roti", "Chicken soup + salad + 1 roti", "Egg curry + 1 roti + sabzi"] },
};

export function generatePlan(i: PlanInput) {
  const bmr = 10 * i.weightKg + 6.25 * i.heightCm - 5 * i.age + (i.sex === "male" ? 5 : -161);
  const activity = { beginner: 1.35, intermediate: 1.5, advanced: 1.65 }[i.level] * (0.9 + i.daysPerWeek * 0.03);
  const tdee = Math.round(bmr * activity);
  const adj = ["weight-loss", "belly-fat"].includes(i.goal) ? -0.18 : i.goal === "strength" ? 0.08 : 0;
  const calories = Math.max(i.sex === "male" ? 1500 : 1200, Math.round((tdee * (1 + adj)) / 10) * 10);
  const proteinG = Math.round(i.weightKg * (i.goal === "strength" ? 1.8 : 1.4));
  const fatG = Math.round((calories * 0.27) / 9);
  const carbG = Math.max(0, Math.round((calories - proteinG * 4 - fatG * 9) / 4));
  const waterL = Math.round((i.weightKg * 0.035 + i.daysPerWeek * 0.1) * 10) / 10;
  const heightM = i.heightCm / 100;
  const bmi = Math.round((i.weightKg / (heightM * heightM)) * 10) / 10;

  const pool = GOAL_CLASSES[i.goal] ?? GOAL_CLASSES["weight-loss"];
  const spread: Record<number, number[]> = { 2: [1, 4], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5], 7: [0, 1, 2, 3, 4, 5, 6] };
  const active = new Set(spread[Math.min(7, Math.max(2, i.daysPerWeek))]);
  let k = 0, r = 0;
  const week = DAYS.map((day, idx) => {
    const train = active.has(idx);
    const workout = train ? pool[k++ % pool.length] : RECOVERY[r++ % RECOVERY.length];
    return { day, type: train ? "train" : "recover", workout, note: train ? (i.level === "beginner" ? "Take it at your pace, use low-impact options." : "Push the last 5 minutes.") : "Active recovery: stretch or a 20-minute walk." };
  });

  const pick = (arr: string[], n: number) => arr[n % arr.length];
  const meals = DAYS.map((day, n) => ({
    day,
    breakfast: pick(MEALS.breakfast[i.diet], n),
    lunch: pick(MEALS.lunch[i.diet], n + 1),
    snack: pick(MEALS.snack[i.diet], n + 2),
    dinner: pick(MEALS.dinner[i.diet], n + 3),
  }));

  const tips = [
    `Aim for about ${proteinG}g protein a day. Dal, paneer, curd, sprouts${i.diet !== "veg" ? ", eggs, chicken or fish" : ""} all count.`,
    `Drink ${waterL} L of water daily, and one glass before each meal.`,
    "Sleep 7-8 hours. Recovery is when results actually show up.",
    "Weigh in once a week, same day and time, and log it in your dashboard.",
  ];
  return { summary: { bmi, bmr: Math.round(bmr), tdee, calories, proteinG, carbG, fatG, waterL }, week, meals, tips };
}

export function validateInput(b: Record<string, unknown>): PlanInput | string {
  const n = (v: unknown) => Number(v);
  const goal = String(b.goal ?? ""); if (!(goal in GOAL_CLASSES)) return "Choose a goal.";
  const level = String(b.level ?? "") as PlanInput["level"]; if (!["beginner", "intermediate", "advanced"].includes(level)) return "Choose a level.";
  const diet = String(b.diet ?? "") as PlanInput["diet"]; if (!["veg", "egg", "nonveg"].includes(diet)) return "Choose a diet preference.";
  const sex = String(b.sex ?? "") as PlanInput["sex"]; if (!["female", "male"].includes(sex)) return "Choose sex (used only for calorie math).";
  const daysPerWeek = n(b.daysPerWeek), age = n(b.age), weightKg = n(b.weightKg), heightCm = n(b.heightCm);
  if (!(daysPerWeek >= 2 && daysPerWeek <= 7)) return "Pick 2 to 7 training days.";
  if (!(age >= 14 && age <= 80)) return "Age must be 14-80.";
  if (!(weightKg >= 30 && weightKg <= 250)) return "Weight must be 30-250 kg.";
  if (!(heightCm >= 120 && heightCm <= 230)) return "Height must be 120-230 cm.";
  return { goal, level, diet, sex, daysPerWeek: Math.round(daysPerWeek), age: Math.round(age), weightKg, heightCm };
}
