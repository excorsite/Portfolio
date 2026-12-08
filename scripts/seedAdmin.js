require("dotenv").config();
const connectDatabase = require("../config/db");
const env = require("../config/env");
const User = require("../models/User");

async function seed() {
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const name = process.env.ADMIN_NAME || "Portfolio Admin";

  await connectDatabase(env.mongoUri);
  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    console.log(`Admin already exists: ${email}`);
  } else {
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 12) {
      throw new Error("ADMIN_PASSWORD must be set to a unique password of at least 12 characters.");
    }

    await User.create({ name, email, password });
    console.log(`Admin created: ${email}`);
  }
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
