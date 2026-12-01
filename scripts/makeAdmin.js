import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { User } from '../models/User.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const identifier = process.argv[2];

if (!identifier) {
  console.error('Usage: npm run make-admin -- <email-or-username>');
  process.exit(1);
}

async function run() {
  await connectDB();
  const user = await User.findOne({
    $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
  });

  if (!user) {
    console.error(`No user found matching "${identifier}". Register first, then run again.`);
    process.exit(1);
  }

  user.role = 'admin';
  await user.save();
  console.log(`Success: ${user.username} (${user.email}) is now an admin.`);
  process.exit(0);
}

run().catch((err) => {
  console.error('Failed to promote admin:', err.message);
  process.exit(1);
});
