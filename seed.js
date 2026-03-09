require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

const REQUIRED_ENV_VARS = ["MONGO_URI"];

// Baseline workforce for the system
const SEED_USERS = [
  {
    name: "Mr. Orban",
    email: "orban@kgl.local",
    password: "11111",
    role: "director",
    branch: "HQ"
  },
  {
    name: "Manager Maganjo",
    email: "manager.maganjo@kgl.local",
    password: "22222",
    role: "manager",
    branch: "Maganjo"
  },
  {
    name: "Sales Agent Maganjo 1",
    email: "salesagent1.maganjo@kgl.local",
    password: "33333",
    role: "sales_agent",
    branch: "Maganjo"
  },
  {
    name: "Sales Agent Maganjo 2",
    email: "salesagent2.maganjo@kgl.local",
    password: "44444",
    role: "sales_agent",
    branch: "Maganjo"
  },
  {
    name: "Manager Matugga",
    email: "manager.matugga@kgl.local",
    password: "55555",
    role: "manager",
    branch: "Matugga"
  },
  {
    name: "Sales Agent Matugga 1",
    email: "salesagent1.matugga@kgl.local",
    password: "33333",
    role: "sales_agent",
    branch: "Matugga"
  },
  {
    name: "Sales Agent Matugga 2",
    email: "salesagent2.matugga@kgl.local",
    password: "44444",
    role: "sales_agent",
    branch: "Matugga"
  }
];

const assertRequiredEnvVars = () => {
  const missing = REQUIRED_ENV_VARS.filter(
    (name) => !process.env[name] || !String(process.env[name]).trim()
  );

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`);
  }
};

// Idempotent upsert for seeded users
const upsertUser = async (seedUser) => {
  const normalizedEmail = String(seedUser.email || "").toLowerCase().trim();
  const existing = await User.findOne({
    $or: [{ email: normalizedEmail }, { contact: normalizedEmail }]
  });

  // Keep credentials deterministic for seeded accounts
  const hashedPassword = await bcrypt.hash(seedUser.password, 10);

  if (!existing) {
    await User.create({
      name: seedUser.name,
      email: normalizedEmail,
      contact: normalizedEmail,
      password: hashedPassword,
      role: seedUser.role,
      branch: seedUser.branch
    });
    console.log(`✓ Created user: ${normalizedEmail} (${seedUser.role})`);
    return "created";
  }

  existing.name = seedUser.name;
  existing.email = normalizedEmail;
  existing.contact = normalizedEmail;
  existing.password = hashedPassword;
  existing.role = seedUser.role;
  existing.branch = seedUser.branch;
  await existing.save();
  console.log(`✓ Updated user: ${normalizedEmail} (${seedUser.role})`);
  return "updated";
};

const seed = async () => {
  assertRequiredEnvVars();
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB\n");

  let created = 0;
  let updated = 0;

  for (const seedUser of SEED_USERS) {
    const action = await upsertUser(seedUser);
    if (action === "created") {
      created += 1;
    } else {
      updated += 1;
    }
  }

  console.log(`\nSeed complete. Created: ${created}, Updated: ${updated}`);
};

seed()
  .catch((error) => {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.connection.close();
  });
