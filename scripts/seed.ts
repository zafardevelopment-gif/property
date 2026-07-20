import { config } from "dotenv";
config({ path: ".env.local" });
import { createAdminClient } from "../lib/supabase/admin";
import { slugify } from "../lib/format";
import type { SettingsData } from "../lib/supabase/types";

const TENANT_SLUG = process.env.DEFAULT_TENANT_SLUG ?? "prime-estates";
const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL ?? "owner@primeestates.in";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD ?? "demo12345";

const STOCK_IMAGES = [
  "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=900&q=60",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=900&q=60",
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900&q=60",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=60",
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=900&q=60",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=900&q=60",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=60",
  "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=900&q=60",
  "https://images.unsplash.com/photo-1560184897-ae75f418493e?w=900&q=60",
  "https://images.unsplash.com/photo-1497366216548-37526070297c?w=900&q=60",
  "https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=900&q=60",
  "https://images.unsplash.com/photo-1464146072230-91cabc968266?w=900&q=60",
  "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=900&q=60",
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=900&q=60",
];

const defaultSettings: SettingsData = {
  brandName: "PRIME.",
  tagline: "Estates & Plots",
  logoUrl: null,
  phone: "+91 98765 43210",
  whatsapp: "919876543210",
  email: "hello@primeestates.in",
  address: "Hazratganj, Lucknow",
  city: "Lucknow",
  reraNumber: "UPRERAAGT12345",
  socialLinks: [],
  heroImageUrl:
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1600&q=70",
  heroHeadline: "Find your *perfect* property in {city}.",
  heroSubheadline:
    "Flats, plots, villas and commercial spaces — every listing verified, every price checked against the market.",
  heroEyebrow: "{city} · Verified Listings · RERA Registered",
  theme: { primary: "#101828", accent: "#D9A441", background: "#FAF9F5" },
  stats: [
    { label: "Properties Listed", value: "500+" },
    { label: "Happy Clients", value: "1,200+" },
    { label: "Market Experience", value: "15 yrs" },
    { label: "RERA Compliant", value: "100%" },
  ],
  testimonials: [
    {
      id: "t1",
      name: "Rahul Srivastava",
      role: "Flat buyer · Gomti Nagar",
      text: "Bought a 2 BHK in Gomti Nagar through them. Transparent pricing, zero brokerage surprises, registry done in 3 weeks.",
      rating: 5,
    },
    {
      id: "t2",
      name: "Anita Khanna",
      role: "Plot seller · Sushant Golf City",
      text: "They sold my plot in Sushant Golf City at 8% above my expected price. The site visit management was excellent.",
      rating: 5,
    },
    {
      id: "t3",
      name: "Mohit Jaiswal",
      role: "NRI investor · Dubai",
      text: "As an NRI I did everything remotely — video tours, digital paperwork, loan tie-up. Flawless experience.",
      rating: 5,
    },
  ],
  footerAbout:
    "Trusted property partner in Lucknow since 2011. Flats · Plots · Villas · Commercial.",
  footerDisclaimer: "Prices indicative · Demo data",
};

interface SeedProperty {
  title: string;
  type: "FLAT" | "PLOT" | "VILLA" | "SHOP";
  purpose: "SALE" | "RENT";
  price: number;
  locality: string;
  sqft: number;
  beds?: number;
  baths?: number;
  furnishing?: "FURNISHED" | "SEMI_FURNISHED" | "UNFURNISHED";
  featured?: boolean;
  fairTag?: "FAIR" | "ABOVE";
  matchScore: number;
  description: string;
  amenities?: string[];
  specs: Record<string, string | number>;
  images: string[];
}

const seedProperties: SeedProperty[] = [
  {
    title: "Furnished 2 BHK · Emerald Heights",
    type: "FLAT",
    purpose: "SALE",
    price: 6200000,
    locality: "Gomti Nagar",
    sqft: 1080,
    beds: 2,
    baths: 2,
    furnishing: "FURNISHED",
    featured: true,
    fairTag: "ABOVE",
    matchScore: 94,
    description:
      "Sunlit 2 BHK on the 7th floor of Emerald Heights with park-facing balcony, modular kitchen and covered parking. Vastu-compliant, ready to move.",
    amenities: ["Lift", "Covered Parking", "Power Backup", "Gym", "Clubhouse", "24x7 Security", "Kids Play Area", "Piped Gas"],
    specs: { Floor: "7 of 12", Age: "3 years", Parking: "1 Covered", Facing: "East", "RERA ID": "UPRERAPRJ10231" },
    images: [STOCK_IMAGES[0], STOCK_IMAGES[2], STOCK_IMAGES[12]],
  },
  {
    title: "Residential Plot · Sushant Golf City",
    type: "PLOT",
    purpose: "SALE",
    price: 8500000,
    locality: "Sushant Golf City",
    sqft: 1800,
    featured: true,
    matchScore: 91,
    description:
      "LDA-approved corner plot on a 30 ft road inside Sushant Golf City. Boundary wall done, all dues clear, immediate registry possible.",
    amenities: ["Gated Township", "Parks Nearby", "Street Lighting", "Underground Cabling"],
    specs: {
      "Plot Area": "1800 sqft (200 sq.yd)",
      Dimensions: "30 x 60 ft",
      Facing: "North-East",
      "Road Width": "30 ft",
      Approval: "LDA Approved",
      "Boundary Wall": "Yes",
      "RERA ID": "UPRERAPRJ20114",
    },
    images: [STOCK_IMAGES[10], STOCK_IMAGES[11], STOCK_IMAGES[6]],
  },
  {
    title: "3 BHK with Terrace · Riverside Enclave",
    type: "FLAT",
    purpose: "SALE",
    price: 9800000,
    locality: "Gomti Nagar Extension",
    sqft: 1650,
    beds: 3,
    baths: 3,
    furnishing: "SEMI_FURNISHED",
    fairTag: "ABOVE",
    matchScore: 88,
    description:
      "Spacious 3 BHK with private terrace and river-facing views. Premium tower with double-height lobby and concierge.",
    amenities: ["Lift", "2 Covered Parking", "Swimming Pool", "Gym", "Clubhouse", "24x7 Security"],
    specs: { Floor: "11 of 14", Age: "1 year", Parking: "2 Covered", Facing: "North", "RERA ID": "UPRERAPRJ10442" },
    images: [STOCK_IMAGES[1], STOCK_IMAGES[3], STOCK_IMAGES[2]],
  },
  {
    title: "2 BHK for Rent · Vibhuti Khand",
    type: "FLAT",
    purpose: "RENT",
    price: 22000,
    locality: "Vibhuti Khand",
    sqft: 1100,
    beds: 2,
    baths: 2,
    furnishing: "FURNISHED",
    matchScore: 90,
    description:
      "Fully furnished 2 BHK opposite Summit Building — ideal for working professionals. AC in both rooms, society gym included.",
    specs: { Floor: "4 of 9", Deposit: "44000", Furnishing: "Fully Furnished", Available: "Immediate" },
    images: [STOCK_IMAGES[2], STOCK_IMAGES[0], STOCK_IMAGES[8]],
  },
  {
    title: "Commercial Plot · Shaheed Path",
    type: "PLOT",
    purpose: "SALE",
    price: 21000000,
    locality: "Shaheed Path",
    sqft: 3200,
    fairTag: "ABOVE",
    matchScore: 85,
    description:
      "High-visibility commercial plot on the Shaheed Path service lane. Ideal for showroom, clinic or office build-to-suit.",
    amenities: ["Main Road Frontage", "High Footfall Zone", "Commercial Zoning"],
    specs: {
      "Plot Area": "3200 sqft",
      Dimensions: "40 x 80 ft",
      Facing: "West",
      "Road Width": "60 ft (service lane)",
      Zoning: "Commercial",
      Approval: "LDA Approved",
    },
    images: [STOCK_IMAGES[11], STOCK_IMAGES[10], STOCK_IMAGES[6]],
  },
  {
    title: "Luxury Villa · Ansal API",
    type: "VILLA",
    purpose: "SALE",
    price: 26500000,
    locality: "Sushant Golf City",
    sqft: 3600,
    beds: 4,
    baths: 5,
    furnishing: "SEMI_FURNISHED",
    featured: true,
    matchScore: 92,
    description:
      "Independent 4 BHK villa with private lawn, home theatre room and servant quarter, inside the golf-course township.",
    amenities: ["Private Lawn", "Home Theatre", "Servant Quarter", "2-Car Garage", "Golf Membership", "Gated Security"],
    specs: { "Plot Area": "2400 sqft", "Built-up": "3600 sqft", Floors: "G+2", Age: "2 years", Facing: "East", "RERA ID": "UPRERAPRJ30871" },
    images: [STOCK_IMAGES[4], STOCK_IMAGES[6], STOCK_IMAGES[5]],
  },
  {
    title: "1 BHK Starter Home · Indira Nagar",
    type: "FLAT",
    purpose: "SALE",
    price: 3200000,
    locality: "Indira Nagar",
    sqft: 620,
    beds: 1,
    baths: 1,
    furnishing: "UNFURNISHED",
    matchScore: 82,
    description:
      "Compact, well-ventilated 1 BHK near Munshi Pulia metro. Great first home or rental investment (yield ~3.8%).",
    specs: { Floor: "2 of 4", Age: "8 years", Parking: "Open", Facing: "South-East" },
    images: [STOCK_IMAGES[3], STOCK_IMAGES[8], STOCK_IMAGES[0]],
  },
  {
    title: "Office Space · Vibhuti Khand",
    type: "SHOP",
    purpose: "RENT",
    price: 65000,
    locality: "Vibhuti Khand",
    sqft: 1400,
    furnishing: "FURNISHED",
    matchScore: 87,
    description:
      "Plug-and-play office for 20 seats with cabin, conference room and reception. Building has 100% power backup.",
    specs: { Floor: "3 of 6", Seats: "20 + 2 cabins", Deposit: "3 months", Available: "Immediate" },
    images: [STOCK_IMAGES[9], STOCK_IMAGES[5], STOCK_IMAGES[2]],
  },
  {
    title: "Residential Plot · Mohanlalganj",
    type: "PLOT",
    purpose: "SALE",
    price: 2600000,
    locality: "Mohanlalganj",
    sqft: 1350,
    matchScore: 80,
    description:
      "Budget-friendly plot in a developing colony 400 m off Raebareli Road. Registry-ready with clear title.",
    specs: {
      "Plot Area": "1350 sqft (150 sq.yd)",
      Dimensions: "27 x 50 ft",
      Facing: "South",
      "Road Width": "20 ft",
      Approval: "Free-hold, clear title",
      "Boundary Wall": "No",
    },
    images: [STOCK_IMAGES[6], STOCK_IMAGES[10], STOCK_IMAGES[11]],
  },
  {
    title: "3 BHK Duplex for Rent · Aliganj",
    type: "FLAT",
    purpose: "RENT",
    price: 35000,
    locality: "Aliganj",
    sqft: 1900,
    beds: 3,
    baths: 3,
    furnishing: "SEMI_FURNISHED",
    matchScore: 86,
    description:
      "Duplex with separate living and family lounges, small front garden and 2-car parking. Family-preferred society.",
    specs: { Floors: "Duplex (G+1)", Deposit: "70000", Parking: "2 cars", Available: "1 Aug 2026" },
    images: [STOCK_IMAGES[5], STOCK_IMAGES[1], STOCK_IMAGES[3]],
  },
  {
    title: "Retail Shop · Hazratganj",
    type: "SHOP",
    purpose: "SALE",
    price: 14500000,
    locality: "Hazratganj",
    sqft: 480,
    featured: true,
    fairTag: "ABOVE",
    matchScore: 89,
    description:
      "Ground-floor shop with 16 ft frontage in the Hazratganj high street. Currently leased at 85,000/month (7% yield).",
    specs: { Frontage: "16 ft", Floor: "Ground", "Current Rent": "85000/mo", Yield: "7.0%" },
    images: [STOCK_IMAGES[13], STOCK_IMAGES[9], STOCK_IMAGES[2]],
  },
  {
    title: "2 BHK Garden View · Jankipuram",
    type: "FLAT",
    purpose: "SALE",
    price: 4500000,
    locality: "Jankipuram",
    sqft: 950,
    beds: 2,
    baths: 2,
    furnishing: "UNFURNISHED",
    matchScore: 84,
    description:
      "Garden-facing 2 BHK in a society with 70% open area. Near proposed metro extension — strong appreciation outlook.",
    specs: { Floor: "3 of 8", Age: "4 years", Parking: "1 Open", Facing: "North", "RERA ID": "UPRERAPRJ11209" },
    images: [STOCK_IMAGES[12], STOCK_IMAGES[0], STOCK_IMAGES[8]],
  },
];

async function main() {
  const supabase = createAdminClient();
  const city = "Lucknow";

  console.log("Upserting tenant...");
  const { data: existingTenant } = await supabase
    .from("tenants")
    .select("*")
    .eq("slug", TENANT_SLUG)
    .maybeSingle();

  let tenantId = existingTenant?.id as string | undefined;
  if (!tenantId) {
    const { data: tenant, error } = await supabase
      .from("tenants")
      .insert({ name: "PRIME. Estates & Plots", slug: TENANT_SLUG, plan: "PRO", status: "ACTIVE" })
      .select()
      .single();
    if (error) throw error;
    tenantId = tenant.id;
  }
  console.log(`Tenant: ${tenantId}`);

  console.log("Upserting settings...");
  await supabase.from("settings").upsert({ tenant_id: tenantId, data: defaultSettings });

  console.log("Creating admin user...");
  const { data: existingUsers } = await supabase.auth.admin.listUsers();
  let adminUserId = existingUsers.users.find((u) => u.email === ADMIN_EMAIL)?.id;
  if (!adminUserId) {
    const { data: created, error } = await supabase.auth.admin.createUser({
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      email_confirm: true,
    });
    if (error) throw error;
    adminUserId = created.user!.id;
  }
  await supabase.from("profiles").upsert({
    id: adminUserId,
    tenant_id: tenantId,
    name: "Owner",
    role: "ADMIN",
  });
  console.log(`Admin user: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);

  console.log("Clearing existing demo properties/leads for this tenant...");
  await supabase.from("leads").delete().eq("tenant_id", tenantId);
  await supabase.from("properties").delete().eq("tenant_id", tenantId);

  console.log("Inserting properties...");
  const insertedProps: { id: string; title: string }[] = [];
  for (const p of seedProperties) {
    const slug = slugify(p.title);
    const { data: prop, error } = await supabase
      .from("properties")
      .insert({
        tenant_id: tenantId,
        title: p.title,
        slug,
        type: p.type,
        purpose: p.purpose,
        price: p.price,
        locality: p.locality,
        city,
        sqft: p.sqft,
        beds: p.beds ?? 0,
        baths: p.baths ?? 0,
        furnishing: p.furnishing ?? null,
        description: p.description,
        amenities: p.amenities ?? ["Power Backup", "Security", "Water Supply"],
        specs: p.specs,
        featured: p.featured ?? false,
        verified: true,
        status: "ACTIVE",
        fair_tag: p.fairTag ?? "FAIR",
        match_score: p.matchScore,
      })
      .select()
      .single();
    if (error) throw error;
    insertedProps.push({ id: prop.id, title: prop.title });

    const imageRows = p.images.map((url, i) => ({
      tenant_id: tenantId,
      property_id: prop.id,
      storage_path: `seed/${slug}-${i}`,
      public_url: url,
      sort_order: i,
      is_primary: i === 0,
    }));
    const { error: imgError } = await supabase.from("property_images").insert(imageRows);
    if (imgError) throw imgError;
  }
  console.log(`Inserted ${insertedProps.length} properties.`);

  console.log("Inserting leads + activities...");
  const now = Date.now();
  const day = 86400000;
  const isoDateIn = (n: number) => new Date(now + n * day).toISOString().slice(0, 10);
  const propByTitleFragment = (fragment: string) =>
    insertedProps.find((p) => p.title.includes(fragment))?.id ?? null;

  const seedLeads = [
    {
      name: "Sanjay Verma",
      phone: "9812345670",
      email: "sanjay.v@gmail.com",
      message: "Interested in the Sushant Golf City plot. Is the price negotiable?",
      source: "ENQUIRY" as const,
      propertyId: propByTitleFragment("Sushant Golf City"),
      stage: "NEW" as const,
      rating: "WARM" as const,
      createdDaysAgo: 1,
      activities: [] as { text: string; daysAgo: number; type: "NOTE" }[],
    },
    {
      name: "Priya Agarwal",
      phone: "9876501234",
      email: "priya.ag@yahoo.com",
      message: "Looking for 2 BHK around ₹60 L in Gomti Nagar.",
      source: "ALERT" as const,
      propertyId: propByTitleFragment("Emerald Heights"),
      stage: "CONTACTED" as const,
      rating: "HOT" as const,
      nextFollowUp: isoDateIn(1),
      createdDaysAgo: 2,
      activities: [{ text: "Called — budget confirmed ₹65 L max. Sharing 2 options.", daysAgo: 1, type: "CALL" as const }],
    },
    {
      name: "Imran Siddiqui",
      phone: "9998877665",
      email: "imran.s@gmail.com",
      message: "Want to see the villa this weekend.",
      source: "SITE_VISIT" as const,
      propertyId: propByTitleFragment("Ansal API"),
      stage: "SITE_VISIT" as const,
      rating: "HOT" as const,
      nextFollowUp: isoDateIn(2),
      visitDate: isoDateIn(2),
      createdDaysAgo: 4,
      activities: [{ text: "Visit fixed for Saturday 11 AM. Send location pin.", daysAgo: 3, type: "VISIT" as const }],
    },
    {
      name: "Neha Rastogi",
      phone: "9123456780",
      email: "neha.r@outlook.com",
      message: "Office space for my startup, 15-20 seats.",
      source: "ENQUIRY" as const,
      propertyId: propByTitleFragment("Office Space"),
      stage: "NEGOTIATION" as const,
      rating: "WARM" as const,
      budget: 60000,
      expectedValue: 65000,
      nextFollowUp: isoDateIn(-1),
      createdDaysAgo: 6,
      activities: [{ text: "Asked for ₹58k. Owner firm at ₹62k. Meeting Tuesday.", daysAgo: 5, type: "NOTE" as const }],
    },
    {
      name: "Rakesh Gupta",
      phone: "9871112223",
      email: "rakesh.g@gmail.com",
      message: "Selling my Indira Nagar flat, want valuation.",
      source: "LIST_WITH_US" as const,
      propertyId: null,
      stage: "CLOSED_WON" as const,
      rating: "HOT" as const,
      expectedValue: 3200000,
      createdDaysAgo: 9,
      activities: [{ text: "Mandate signed. Listing going live this week.", daysAgo: 2, type: "NOTE" as const }],
    },
    {
      name: "Deepak Yadav",
      phone: "9765432109",
      email: "",
      message: "Asked about Mohanlalganj plot, found it too far.",
      source: "WHATSAPP" as const,
      propertyId: propByTitleFragment("Mohanlalganj"),
      stage: "CLOSED_LOST" as const,
      rating: "COLD" as const,
      lostReason: "Too far from workplace",
      createdDaysAgo: 11,
      activities: [],
    },
    {
      name: "Ritu Malhotra",
      phone: "9800011122",
      email: "ritu.m@gmail.com",
      message: "Walk-in — looking for a rental 3 BHK in Aliganj.",
      source: "WALK_IN" as const,
      propertyId: propByTitleFragment("Aliganj"),
      stage: "NEW" as const,
      rating: "WARM" as const,
      createdDaysAgo: 0,
      activities: [],
    },
    {
      name: "Arjun Kapoor",
      phone: "9900112233",
      email: "arjun.k@gmail.com",
      message: "Referred by a client — interested in the Hazratganj shop as an investment.",
      source: "MANUAL" as const,
      propertyId: propByTitleFragment("Hazratganj"),
      stage: "CONTACTED" as const,
      rating: "HOT" as const,
      budget: 15000000,
      expectedValue: 14500000,
      nextFollowUp: isoDateIn(3),
      createdDaysAgo: 3,
      activities: [{ text: "Sent rental-yield breakdown over email.", daysAgo: 2, type: "EMAIL" as const }],
    },
  ];

  for (const l of seedLeads) {
    const createdAt = new Date(now - l.createdDaysAgo * day).toISOString();
    const { data: lead, error } = await supabase
      .from("leads")
      .insert({
        tenant_id: tenantId,
        name: l.name,
        phone: l.phone || null,
        email: l.email || null,
        message: l.message,
        source: l.source,
        property_id: l.propertyId,
        stage: l.stage,
        rating: l.rating,
        budget: "budget" in l ? l.budget : null,
        expected_value: "expectedValue" in l ? l.expectedValue : null,
        next_follow_up: "nextFollowUp" in l ? l.nextFollowUp : null,
        visit_date: "visitDate" in l ? l.visitDate : null,
        lost_reason: "lostReason" in l ? l.lostReason : null,
        created_at: createdAt,
      })
      .select()
      .single();
    if (error) throw error;

    await supabase.from("activities").insert({
      tenant_id: tenantId,
      lead_id: lead.id,
      type: "SYSTEM",
      text: `Lead created via ${l.source.replace("_", " ").toLowerCase()}.`,
      created_at: createdAt,
    });

    for (const a of l.activities) {
      await supabase.from("activities").insert({
        tenant_id: tenantId,
        lead_id: lead.id,
        type: a.type,
        text: a.text,
        created_at: new Date(now - a.daysAgo * day).toISOString(),
      });
    }
  }
  console.log(`Inserted ${seedLeads.length} leads with activity timelines.`);

  console.log("\nSeed complete.");
  console.log(`Admin login: ${ADMIN_EMAIL} / ${ADMIN_PASSWORD}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
