
const { loadEnvConfig } = require("@next/env");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");
const { stdin, stdout } = require("process");

loadEnvConfig(process.cwd());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const rl = readline.createInterface({ input: stdin, output: stdout });

async function createAdmin() {
  try {
    const fullName = await rl.question("Admin full name: ");
    const password = await rl.question("Create admin password: ");
    const confirmPassword = await rl.question("Confirm password: ");

    const email = "dutikrushnanaik555@gmail.com";

    if (!fullName.trim()) {
      throw new Error("Admin name is required.");
    }

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters.");
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    const existing = await pool.query(
      "SELECT id FROM admins WHERE email = $1",
      [email]
    );

    if (existing.rows.length > 0) {
      console.log("This admin email already exists.");
      return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await pool.query(
      `INSERT INTO admins (full_name, email, password_hash)
       VALUES ($1, $2, $3)`,
      [fullName.trim(), email, passwordHash]
    );

    console.log("Admin account created successfully!");
    console.log("Admin email:", email);
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await pool.end();
    rl.close();
  }
}

createAdmin();
