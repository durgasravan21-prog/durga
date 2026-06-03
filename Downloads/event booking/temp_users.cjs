const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabase = createClient(
  'https://cohfyzvxnbnowswqgeoo.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNvaGZ5enZ4bmJub3dzd3FnZW9vIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA0MjA0NjUsImV4cCI6MjA5NTk5NjQ2NX0.PwfHsH9nwPSEgDffBfv7srCu8VT-r17YnMupMaoy1q4'
);

async function run() {
  const passwordHash = await bcrypt.hash('Pulseevents@telugu123', 10);
  const usersToUpsert = [
    { email: 'durgasravan21@gmail.com', role: 'admin', isVerified: true, loginMethod: 'local' },
    { email: 'challagollasridevi@gmail.com', role: 'admin', isVerified: true, loginMethod: 'local' }
  ];

  for (const u of usersToUpsert) {
    // Check if user exists
    const { data: existing } = await supabase.from('users').select('id, openId').eq('email', u.email).single();
    if (existing) {
      await supabase.from('users').update({ passwordHash, role: 'admin', isVerified: true }).eq('id', existing.id);
      console.log(`Updated user ${u.email}`);
    } else {
      const openId = `local_admin_${Date.now()}_${Math.random()}`;
      const now = new Date().toISOString();
      await supabase.from('users').insert({
        email: u.email,
        openId,
        passwordHash,
        role: 'admin',
        isVerified: true,
        loginMethod: 'local',
        createdAt: now,
        updatedAt: now,
        lastSignedIn: now,
      });
      console.log(`Created user ${u.email}`);
    }
  }
}

run().catch(console.error);
