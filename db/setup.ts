/**
 * Run the Kin database schema setup against the Neon database.
 * Usage: bun run db/setup.ts
 */
import { neon } from "@neondatabase/serverless";
import { CREATE_TABLES } from "../src/db/schema";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("ERROR: DATABASE_URL is not set");
  process.exit(1);
}

const sql = neon(url);

async function runSchema() {
  console.log("Running Kin database schema setup...");
  
  const statements = CREATE_TABLES
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0);

  for (const stmt of statements) {
    try {
      await sql.query(stmt);
      console.log(`  ✓ Executed: ${stmt.substring(0, 60)}...`);
    } catch (err) {
      console.error(`  ✗ Error executing: ${stmt.substring(0, 60)}...`);
      console.error(`    ${err instanceof Error ? err.message : String(err)}`);
    }
  }
  console.log("Schema setup complete!");
}

runSchema().catch((err) => {
  console.error("Schema setup failed:", err);
  process.exit(1);
});