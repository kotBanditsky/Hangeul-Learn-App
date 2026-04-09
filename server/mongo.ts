import { MongoClient, type Db } from "mongodb";

let client: MongoClient | null = null;
let db: Db | null = null;

export async function initMongo(): Promise<Db> {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("MONGO_URI environment variable is required");

  const dbName = process.env.MONGO_DB || "hangeul";

  client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: Number(process.env.MONGO_SERVER_SELECTION_TIMEOUT_MS) || 5000,
    connectTimeoutMS: Number(process.env.MONGO_CONNECT_TIMEOUT_MS) || 5000,
  });

  await client.connect();
  db = client.db(dbName);
  console.log(`[mongo] connected to ${dbName}`);
  return db;
}

export function getDb(): Db {
  if (!db) throw new Error("MongoDB not initialized — call initMongo() first");
  return db;
}

export async function closeMongo(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    db = null;
  }
}
