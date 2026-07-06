import { MongoClient } from "mongodb";

const mongoUri = process.env.MONGODB_URI;

if (!mongoUri) {
  throw new Error("MONGODB_URI is not configured");
}

const uri = mongoUri;

declare global {
  // eslint-disable-next-line no-var
  var __dsaMongoClientPromise: Promise<MongoClient> | undefined;
}

function getClientPromise() {
  if (!global.__dsaMongoClientPromise) {
    const client = new MongoClient(uri);
    global.__dsaMongoClientPromise = client.connect();
  }
  return global.__dsaMongoClientPromise;
}

export async function getDb() {
  const connectedClient = await getClientPromise();
  return connectedClient.db("dsa_journey");
}
