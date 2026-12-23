import app from '../server/src/index.js';
import { connectOptionalMongo } from '../server/src/db/sessionStore.js';

export default async function handler(req, res) {
  await connectOptionalMongo();
  return app(req, res);
}
