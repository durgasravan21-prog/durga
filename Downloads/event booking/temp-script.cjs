const { Client } = require('pg');
const client = new Client({ connectionString: 'postgres://pulse_admin:PulseEvents123!@db.cohfyzvxnbnowswqgeoo.supabase.co:5432/postgres' });
client.connect()
  .then(() => client.query('ALTER TABLE bookings ADD COLUMN IF NOT EXISTS "paymentScreenshot" TEXT;'))
  .then(() => { console.log('Column added'); process.exit(0); })
  .catch(err => { console.error(err); process.exit(1); });
