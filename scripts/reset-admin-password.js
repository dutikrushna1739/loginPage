
const { loadEnvConfig } = require("@next/env");
const { Pool } = require("pg");
const bcrypt = require("bcryptjs");
const readline = require("readline/promises");

loadEnvConfig(process.cwd());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

async function resetPassword() {
  try {
    const email = "dutikrushnanaik555@gmail.com";

    const password = await rl.question("Enter new admin password: ");
    const confirmPassword = await rl.question("Confirm new password: ");

    if (password.length < 12) {
      throw new Error("Use at least 12 characters for your new password.");
    }

    if (password !== confirmPassword) {
      throw new Error("Passwords do not match.");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const result = await pool.query(
      `UPDATE admins
       SET password_hash = $1
       WHERE email = $2
       RETURNING id`,
      [passwordHash, email]
    );

    if (result.rowCount === 0) {
      console.log("Admin account not found.");
      return;
    }

    console.log("Admin password updated successfully!");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    rl.close();
    await pool.end();
  }
}

resetPassword();
