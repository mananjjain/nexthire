import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/project";

async function inspectCollections() {
  console.log("========================================");
  console.log("  MongoDB Collection Inspector");
  console.log("========================================");
  console.log("");

  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;

    console.log(` Connected to: ${mongoose.connection.name}`);
    console.log("");

    const collections = await db.listCollections().toArray();
    console.log(` Found ${collections.length} collection(s):`);
    console.log("");

    if (collections.length === 0) {
      console.log("   (No collections exist yet)");
    }

    for (const col of collections) {
      console.log(`──────────────────────────────────`);
      console.log(` Collection: ${col.name}`);
      console.log(`   Options: ${JSON.stringify(col.options)}`);

      const count = await db.collection(col.name).countDocuments();
      console.log(`   Document count: ${count}`);

      const indexes = await db.collection(col.name).indexes();
      console.log(`   Indexes (${indexes.length}):`);
      for (const idx of indexes) {
        const fields = Object.keys(idx.key).join(", ");
        const unique = idx.unique ? " [UNIQUE]" : "";
        console.log(`     • ${idx.name} (${fields})${unique}`);
      }

      const sample = await db.collection(col.name).findOne();
      if (sample) {
        console.log(`   Sample document fields: ${Object.keys(sample).join(", ")}`);
      } else {
        console.log(`   (No documents yet — empty collection)`);
      }
      console.log("");
    }

    console.log("========================================");
    console.log("   Inspection complete");
    console.log("========================================");

  } catch (error) {
    console.error(" Error:", error.message);
    process.exit(1);
  } finally {
    try { await mongoose.connection.close(); } catch (_) {}
  }
}

inspectCollections();
