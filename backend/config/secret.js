// JWT secret comes from the environment; never hardcode it.
require('dotenv').config();
const secret = process.env.JWT_SECRET;
if (!secret) {
  console.error('FATAL: JWT_SECRET is not set. Copy .env.example to .env and set it.');
  process.exit(1);
}
module.exports = secret;
