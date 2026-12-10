import { createClient } from "@libsql/client";
import { config } from "dotenv";

config({ path: ".env.local", quiet: true });

const url = process.env.TURSO_DATABASE_URL?.trim();
const authToken = process.env.TURSO_AUTH_TOKEN?.trim();
if (!url || !authToken) throw new Error("TURSO_DATABASE_URL and TURSO_AUTH_TOKEN are required.");

const calculator = {
  slug: "ev-mileage-calculator",
  name: "EV Mileage Calculator",
  description: "Calculate real-world electric vehicle mileage in km/kWh, charging cost per kilometre, full-charge range and monthly electricity expense from charger or battery readings.",
  category: "Vehicle",
  isPopular: 0,
  compareWith: ["mileage-calculator", "ev-vs-petrol-cost-calculator", "fuel-cost-calculator"],
  seoTitle: "EV Mileage Calculator – km/kWh, Range & Charging Cost",
  seoDescription: "Calculate real-world EV mileage in km/kWh using charger or battery readings. Estimate charging cost per km, full-charge range, monthly and annual electricity expense.",
  keywords: ["ev mileage calculator", "electric car mileage calculator", "km per kwh calculator", "ev range calculator", "ev charging cost per km", "electric vehicle efficiency calculator India", "home charging cost calculator", "calculate ev mileage"],
  editorialIntro: "Measure your EV on a real trip rather than relying only on the certified range. Enter either the electricity taken from your charger or the battery percentage used, then compare km/kWh, electricity cost per km and an estimated full-charge range using your own tariff.",
  benchmarkContext: {
    title: "Use a repeatable real-world EV reading",
    badge: "Personal efficiency measurement",
    stat: "km travelled ÷ kWh used",
    description: "For a useful personal average, use several normal journeys and record charger-meter energy or a consistent battery-percentage drop. Keep the same driving conditions in mind before comparing results.",
    source: "DevCalc calculation methodology",
    lastUpdated: "December 2026",
  },
  steps: [
    { step: 1, title: "Choose your energy reading", description: "Use charger or electricity-meter kWh for the complete grid-energy view, or use battery capacity and charge levels when you recorded the percentage used.", icon: "calculator" },
    { step: 2, title: "Enter one real trip", description: "Add the distance driven and the energy consumed over that same trip. A longer, normal trip is more representative than a short journey.", icon: "calculator" },
    { step: 3, title: "Add charging price and losses", description: "Enter the electricity tariff you actually pay. Charging loss is included so the cost reflects electricity drawn from the grid, not only energy reaching the battery.", icon: "calculator" },
    { step: 4, title: "Review efficiency and cost", description: "See battery mileage, wall-to-wheel efficiency, cost per km, cost per 100 km and optional monthly or annual charging expense.", icon: "result" },
  ],
  formula: {
    title: "EV mileage and charging-cost formulas",
    formula: "Battery energy used = usable battery capacity × (start % − end %) ÷ 100; EV mileage = distance ÷ battery energy used; grid energy = battery energy ÷ (1 − charging loss); cost per km = grid energy × tariff ÷ distance",
    explanation: "Battery efficiency answers how far the vehicle travelled for each kWh removed from the battery. Grid or wall-to-wheel efficiency also accounts for charging losses. Electricity cost should use grid energy, because the household meter is billed for energy drawn from the grid rather than only the energy stored in the battery.",
    example: { input: "150 km trip; 30 kWh usable battery; battery falls from 90% to 40%; electricity tariff ₹8/kWh; charging loss 10%.", output: "Battery energy used = 15 kWh; battery mileage = 10 km/kWh; grid energy ≈ 16.67 kWh; trip cost ≈ ₹133; electricity cost ≈ ₹0.89/km." },
    useCases: ["Checking an EV's real-world km/kWh", "Estimating a home-charging bill", "Comparing city and highway efficiency", "Planning monthly charging budget", "Estimating full-charge range from your own trips"],
  },
  faqs: [
    { question: "How do I calculate EV mileage in km/kWh?", answer: "Divide the distance travelled by the battery energy used for that same trip. If 150 km uses 15 kWh from the battery, the EV mileage is 10 km/kWh. For a repeatable average, combine several ordinary trips instead of relying on one very short drive." },
    { question: "What is the difference between battery mileage and wall-to-wheel efficiency?", answer: "Battery mileage uses energy removed from the battery. Wall-to-wheel efficiency uses electricity drawn from the socket or charger, so it includes charging losses. Battery mileage is useful for vehicle efficiency; wall-to-wheel efficiency and grid energy are better for estimating the electricity bill." },
    { question: "How is EV charging cost per km calculated?", answer: "Multiply the grid electricity used by your tariff, then divide by distance. For example, 16.67 kWh at ₹8/kWh costs about ₹133.36. Over 150 km, that is about ₹0.89 per km. Public charging and home charging should be calculated separately because their per-kWh prices differ." },
    { question: "What charging loss should I enter?", answer: "If your reading comes from an AC wall charger or home electricity meter, an 8–15% estimate is a practical starting point. If a reading explicitly shows energy delivered to the battery, use 0%. Actual losses vary by charger, battery temperature, charge speed and auxiliary loads." },
    { question: "Why is my real EV range lower than the claimed range?", answer: "Certified range is measured under a defined test method. Everyday range changes with traffic, speed, air-conditioning, hills, tyre pressure, passenger load, temperature, wind and battery condition. Use several trips in your own normal driving pattern to estimate a personal range." },
    { question: "Does this calculator include maintenance, tolls or purchase price?", answer: "No. It estimates electricity use and charging cost only. Tyres, service, insurance, parking, tolls, finance, depreciation and battery warranty conditions are separate ownership costs. Use the EV vs Petrol Cost Calculator for a broader running-cost comparison." },
  ],
  seoContent: `<h2>What EV mileage means: km/kWh, not km/L</h2>
<p>An electric vehicle does not use litres of petrol, so its everyday efficiency is normally expressed as <strong>kilometres per kilowatt-hour (km/kWh)</strong>. The calculation is simple: divide the kilometres driven by the energy used on the same trip. A car that travels 150 km after using 15 kWh from its battery has delivered 10 km/kWh for that journey.</p>
<p>This number is more useful than a brochure range when it comes from your own routes, traffic and driving style. It lets you estimate the range available from the usable battery capacity and, when combined with your electricity tariff, it gives a realistic electricity-only cost per kilometre.</p>

<h2>Two reliable ways to measure EV efficiency</h2>
<h3>1. Charger or electricity-meter method</h3>
<p>Record the distance driven and the kWh reported by your home charger, public charger or dedicated meter. This is the best method for budgeting because the reported energy is close to what you are billed for. Divide distance by charger kWh to find wall-to-wheel efficiency. If the charger reports 20 kWh and you travelled 140 km, your wall-to-wheel efficiency is 7 km/kWh.</p>
<h3>2. Battery-percentage method</h3>
<p>Enter the usable battery capacity, beginning battery percentage, ending battery percentage and distance. For a 30 kWh usable battery falling from 90% to 40%, battery energy used is 30 × 50% = 15 kWh. On a 150 km trip, battery efficiency is 150 ÷ 15 = 10 km/kWh. This method is useful when you did not record the charger energy, but it depends on an accurate usable-capacity figure and a meaningful battery percentage reading.</p>

<h2>Worked EV mileage example</h2>
<p>Suppose you drive 150 km. Your car has 30 kWh of usable capacity, and the display falls from 90% to 40%. You pay ₹8 per kWh at home and estimate 10% charging loss.</p>
<ol><li><strong>Battery energy used:</strong> 30 × (90 − 40) ÷ 100 = 15 kWh.</li><li><strong>Battery mileage:</strong> 150 ÷ 15 = 10 km/kWh.</li><li><strong>Grid energy:</strong> 15 ÷ 0.90 = 16.67 kWh.</li><li><strong>Trip charging cost:</strong> 16.67 × ₹8 = approximately ₹133.</li><li><strong>Cost per kilometre:</strong> ₹133 ÷ 150 = approximately ₹0.89/km.</li></ol>
<p>If the same driving pattern continues, the 30 kWh usable battery would provide an estimated 300 km full-charge range. That is an estimate, not a promise: traffic, temperature and speed can change the next trip significantly.</p>

<h2>Why charging loss matters</h2>
<p>The battery never receives every kWh that leaves the wall socket. Electricity is used by the charger, conversion electronics and battery thermal systems, and a small amount is lost as heat. This is why the energy on your home meter may be higher than the energy added to the battery. For a cost calculation, always use the grid energy. The calculator shows both battery efficiency and wall-to-wheel efficiency so you can understand the difference without hiding it.</p>
<p>Charging loss is not fixed. It changes with AC versus DC charging, power level, temperature, battery state of charge and whether the car is running cooling or heating equipment. If you have a charger reading and do not know the battery-delivered figure, an 8–15% assumption is a reasonable estimate, but your measured meter result over several sessions is more useful than any generic percentage.</p>

<h2>What changes real-world EV mileage?</h2>
<ul><li><strong>Speed:</strong> steady high-speed driving increases aerodynamic drag and usually reduces km/kWh.</li><li><strong>Traffic:</strong> congestion can use energy through air-conditioning and waiting, although regenerative braking may recover part of deceleration energy.</li><li><strong>Air-conditioning and cabin comfort:</strong> cooling and heating draw from the traction battery, especially in very hot or cold weather.</li><li><strong>Tyres and load:</strong> low tyre pressure, roof cargo, passengers and heavy luggage increase rolling resistance or weight.</li><li><strong>Road gradient:</strong> climbs use more energy; descents may recover some energy through regeneration.</li><li><strong>Battery condition and temperature:</strong> cold or very hot batteries can be less efficient, and capacity changes gradually over time.</li></ul>

<h2>How to get a useful personal average</h2>
<p>Do not judge an EV from one airport run, a short city trip or a single public-charging session. Log three to five trips that represent your usual week. Add all kilometres together, add all charger kWh together, and divide total distance by total energy. This weighted approach is more accurate than averaging separate km/kWh figures because each trip may cover a different distance.</p>
<p>Keep home and public charging separate when comparing cost. A public fast charger can have a much higher tariff than a residential connection, so a car can keep the same driving efficiency while its cost per kilometre changes substantially. The calculator is deliberately clear about this: efficiency tells you how the vehicle uses energy; the tariff determines what you pay.</p>

<h2>Limits of this estimate</h2>
<p>This tool estimates energy efficiency and electricity cost from the values you provide. It cannot measure battery health, charger accuracy, state-specific electricity slabs, public-station fees, parking charges, network fees or the exact usable capacity of every EV. It also does not include maintenance, tyres, insurance, loan payments or depreciation. Treat the output as a transparent planning estimate, then use your vehicle dashboard, charger invoices and manufacturer documentation for ownership decisions.</p>`,
  rendererKey: "ev-mileage-calculator",
  sortOrder: 17,
};

const client = createClient({ url, authToken });
try {
  await client.execute({
    sql: `INSERT INTO calculators (
      slug, name, description, category, is_popular, compare_with_json, seo_title,
      seo_description, seo_keywords_json, seo_content, editorial_intro, benchmark_context_json,
      steps_json, formula_json, faqs_json, renderer_key, status, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?)
    ON CONFLICT(slug) DO UPDATE SET
      name=excluded.name, description=excluded.description, category=excluded.category,
      is_popular=excluded.is_popular, compare_with_json=excluded.compare_with_json,
      seo_title=excluded.seo_title, seo_description=excluded.seo_description,
      seo_keywords_json=excluded.seo_keywords_json, seo_content=excluded.seo_content,
      editorial_intro=excluded.editorial_intro, benchmark_context_json=excluded.benchmark_context_json,
      steps_json=excluded.steps_json, formula_json=excluded.formula_json, faqs_json=excluded.faqs_json,
      renderer_key=excluded.renderer_key, sort_order=excluded.sort_order, updated_at=CURRENT_TIMESTAMP`,
    args: [
      calculator.slug, calculator.name, calculator.description, calculator.category, calculator.isPopular,
      JSON.stringify(calculator.compareWith), calculator.seoTitle, calculator.seoDescription,
      JSON.stringify(calculator.keywords), calculator.seoContent, calculator.editorialIntro,
      JSON.stringify(calculator.benchmarkContext), JSON.stringify(calculator.steps), JSON.stringify(calculator.formula),
      JSON.stringify(calculator.faqs), calculator.rendererKey, calculator.sortOrder,
    ],
  });
  console.log(`Saved ${calculator.slug} as a draft.`);
} finally {
  client.close();
}
