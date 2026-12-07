import { MongoClient, type Db } from "mongodb";

declare global {
  var portfolioMongoClientPromise: Promise<MongoClient> | undefined;
}

export function isDbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

function getClientPromise() {
  if (global.portfolioMongoClientPromise) return global.portfolioMongoClientPromise;
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI. Configure your MongoDB connection in .env.local.");
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 10000 });
  const promise = client.connect().catch((error) => {
    global.portfolioMongoClientPromise = undefined;
    throw error;
  });
  global.portfolioMongoClientPromise = promise;
  return promise;
}

export async function getDb(): Promise<Db> {
  const client = await getClientPromise();
  return client.db(process.env.MONGODB_DB || "my-portfolio");
}

export async function closeDb(): Promise<void> {
  const promise = global.portfolioMongoClientPromise;
  if (!promise) return;
  global.portfolioMongoClientPromise = undefined;
  const client = await promise.catch(() => null);
  if (client) await client.close();
}
