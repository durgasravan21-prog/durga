const fs = require('fs');
const env = fs.readFileSync('.env', 'utf-8');

const matchProject = env.match(/FIREBASE_PROJECT_ID=\"(.*?)\"/);
const matchEmail = env.match(/FIREBASE_CLIENT_EMAIL=\"(.*?)\"/);
const matchKey = env.match(/FIREBASE_PRIVATE_KEY=\"(.*?)\"/s);

if (!matchKey) {
  console.error("No FIREBASE_PRIVATE_KEY found in .env");
  process.exit(1);
}

let rawKey = matchKey[1].replace(/\\n/g, '');
rawKey = rawKey.replace('-----BEGIN PRIVATE KEY-----', '').replace('-----END PRIVATE KEY-----', '').trim();

// Chunk into 64 characters
const chunks = [];
for (let i = 0; i < rawKey.length; i += 64) {
  chunks.push(rawKey.substring(i, i + 64));
}

const formattedKey = `-----BEGIN PRIVATE KEY-----\n${chunks.join('\n')}\n-----END PRIVATE KEY-----\n`;

const sa = {
  type: 'service_account',
  project_id: matchProject ? matchProject[1] : '',
  client_email: matchEmail ? matchEmail[1] : '',
  private_key: formattedKey
};

fs.writeFileSync('server/firebase-service-account.json', JSON.stringify(sa, null, 2));
console.log('Successfully wrote formatted service account json');
