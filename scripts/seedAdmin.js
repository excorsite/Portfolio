require("dotenv").config();
const connectDatabase = require("../config/db");
const env = require("../config/env");
const User = require("../models/User");

async function seed() {
  const email = process.env.ADMIN_EMAIL || "admin@example.com";
  const name = process.env.ADMIN_NAME || "Portfolio Admin";
  const password = process.env.ADMIN_PASSWORD;
  const resetPassword = process.argv.includes("--reset-password");

  await connectDatabase(env.mongoUri);
  const existing = await User.findOne({ email: email.toLowerCase() });
  if ((!existing || resetPassword) && (!password || password.length < 12)) {
    throw new Error("ADMIN_PASSWORD must be set to a unique password of at least 12 characters.");
  }

  if (existing) {
    if (resetPassword) {
      existing.password = password;
      await existing.save();
      console.log(`Admin password reset for: ${email}`);
    } else {
      console.log(`Admin already exists: ${email}. Use --reset-password to update its password.`);
    }
  } else {
    await User.create({ name, email, password });
    console.log(`Admin created: ${email}`);
  }
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
