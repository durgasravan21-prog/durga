const { Client } = require('pg');
const bcrypt = require('bcryptjs');

async function run() {
  const connectionString = process.env.POSTGRES_URL || "postgres://pulse_admin:PulseEvents123!@db.cohfyzvxnbnowswqgeoo.supabase.co:5432/postgres";
  const client = new Client({ connectionString });
  
  await client.connect();
  console.log("Connected to Postgres!");
  
  const email = "testuser@pulse.com";
  const password = "testpassword123";
  const name = "Test User";
  const phone = "+919999999999";
  const role = "user";
  const openId = `local_test_${Date.now()}`;
  const now = new Date().toISOString();
  
  // Check if exists
  const checkRes = await client.query('SELECT id FROM users WHERE email = $1', [email]);
  if (checkRes.rows.length > 0) {
    console.log("User already exists, updating password and verification status...");
    const passwordHash = await bcrypt.hash(password, 10);
    await client.query(
      'UPDATE users SET "passwordHash" = $1, "isVerified" = true, name = $2, phone = $3, "updatedAt" = $4 WHERE email = $5',
      [passwordHash, name, phone, now, email]
    );
    console.log("User updated successfully!");
  } else {
    const passwordHash = await bcrypt.hash(password, 10);
    await client.query(
      `INSERT INTO users ("openId", name, email, phone, "passwordHash", "isVerified", "loginMethod", role, "createdAt", "updatedAt", "lastSignedIn")
       VALUES ($1, $2, $3, $4, $5, true, 'local', $6, $7, $8, $9)`,
      [openId, name, email, phone, passwordHash, role, now, now, now]
    );
    console.log("User created successfully!");
  }
  
  await client.end();
}

run().catch(console.error);
