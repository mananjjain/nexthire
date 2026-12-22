import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/project";

async function cleanupCollections() {
  console.log("========================================");
  console.log("  Collection Cleanup - Keep 1 Record Each");
  console.log("========================================");
  console.log("");

  try {
    await mongoose.connect(MONGO_URI);
    const db = mongoose.connection.db;
    console.log(` Connected to: ${mongoose.connection.name}`);
    console.log("");

    const collections = ["users", "companies", "jobs", "applications"];
    const keptIds = {};

    for (const colName of collections) {
      const collection = db.collection(colName);
      const count = await collection.countDocuments();

      console.log(`──────────────────────────────────`);
      console.log(` Collection: ${colName}`);
      console.log(`   Current count: ${count}`);

      if (count <= 1) {
        if (count === 1) {
          const onlyDoc = await collection.findOne();
          keptIds[colName] = onlyDoc._id;
          console.log(`   Already has 1 record — keeping _id: ${onlyDoc._id}`);
        } else {
          console.log(`   Collection is empty`);
        }
        continue;
      }

      const firstDoc = await collection.findOne({}, { sort: { _id: 1 } });
      keptIds[colName] = firstDoc._id;
      console.log(`   Keeping _id: ${firstDoc._id}`);

      const deleteResult = await collection.deleteMany({ _id: { $ne: firstDoc._id } });
      console.log(`   Deleted: ${deleteResult.deletedCount} records`);

      const remaining = await collection.countDocuments();
      console.log(`   Remaining: ${remaining}`);
    }

    console.log("");
    console.log(` Updating references in kept records...`);

    if (keptIds.companies && keptIds.users) {
      await db.collection("companies").updateOne(
        { _id: keptIds.companies },
        { $set: { userId: keptIds.users } }
      );
      console.log(`   Companies.userId → ${keptIds.users}`);
    }

    if (keptIds.jobs && keptIds.companies && keptIds.users) {
      await db.collection("jobs").updateOne(
        { _id: keptIds.jobs },
        {
          $set: {
            company: keptIds.companies,
            created_by: keptIds.users,
            applications: keptIds.applications ? [keptIds.applications] : [],
          },
        }
      );
      console.log(`   Jobs.company → ${keptIds.companies}`);
      console.log(`   Jobs.created_by → ${keptIds.users}`);
      console.log(`   Jobs.applications → ${keptIds.applications ? [keptIds.applications] : "[]"}`);
    }

    if (keptIds.applications && keptIds.jobs && keptIds.users) {
      await db.collection("applications").updateOne(
        { _id: keptIds.applications },
        {
          $set: {
            job: keptIds.jobs,
            applicant: keptIds.users,
          },
        }
      );
      console.log(`   Applications.job → ${keptIds.jobs}`);
      console.log(`   Applications.applicant → ${keptIds.users}`);
    }

    if (keptIds.users && keptIds.companies) {
      await db.collection("users").updateOne(
        { _id: keptIds.users },
        { $set: { "profile.company": keptIds.companies } }
      );
      console.log(`   Users.profile.company → ${keptIds.companies}`);
    }

    console.log("");
    console.log("========================================");
    console.log("  Final Verification");
    console.log("========================================");
    for (const colName of collections) {
      const count = await db.collection(colName).countDocuments();
      console.log(`   ${colName}: ${count} record(s)`);
    }

    console.log("");
    console.log("  Cleanup complete!");
    console.log("========================================");
  } catch (error) {
    console.error(" Error:", error.message);
    process.exit(1);
  } finally {
    try {
      await mongoose.connection.close();
    } catch (_) {}
  }
}

cleanupCollections();
