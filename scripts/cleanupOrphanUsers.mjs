import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/project";

async function cleanup() {
  console.log("========================================");
  console.log("  Database Cleanup: Orphan Registered Users");
  console.log("========================================");

  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;

  // 1. Identify active candidate user IDs
  const candidates = await db.collection("candidates").find({}).toArray();
  const candidateUserIds = new Set(candidates.map((c) => String(c.userId)));

  // 2. Identify active recruiter user IDs
  const recruiters = await db.collection("recruiters").find({}).toArray();
  const recruiterUserIds = new Set(recruiters.map((r) => String(r.userId)));

  // 3. Find target users to delete (not candidate, not recruiter, and not admin)
  const allUsers = await db.collection("users").find({}).toArray();
  const usersToDelete = allUsers.filter((u) => {
    if (u.role === "admin" || u.email === "admin") return false;
    const isCand = candidateUserIds.has(String(u._id));
    const isRec = recruiterUserIds.has(String(u._id));
    return !isCand && !isRec;
  });

  console.log(`Found ${usersToDelete.length} unlinked user(s) to delete:`);
  usersToDelete.forEach((u) => {
    console.log(` - [${u._id}] ${u.email} (${u.firstName} ${u.lastName}, role: ${u.role})`);
  });

  if (usersToDelete.length === 0) {
    console.log("No unlinked users found. Nothing to delete.");
    await mongoose.disconnect();
    return;
  }

  const deleteIds = usersToDelete.map((u) => u._id);

  // 4. Find Arjun's recruiter user record to reassign jobs to
  const arjunUser = allUsers.find((u) => u.email === "arjun.recruiter@globaltech.com");
  if (!arjunUser) {
    throw new Error("Target recruiter Arjun Mehta (arjun.recruiter@globaltech.com) not found!");
  }
  console.log(`\nReassigning jobs to Recruiter: ${arjunUser.email} [${arjunUser._id}]`);

  // 5. Reassign jobs created by any of the deleteIds to Arjun
  const jobsToReassign = await db.collection("jobs").find({ created_by: { $in: deleteIds } }).toArray();
  console.log(`Found ${jobsToReassign.length} job(s) created by users to be deleted.`);
  if (jobsToReassign.length > 0) {
    const jobIds = jobsToReassign.map((j) => j._id);
    const reassignRes = await db.collection("jobs").updateMany(
      { created_by: { $in: deleteIds } },
      { $set: { created_by: arjunUser._id } }
    );
    console.log(`✅ Reassigned ${reassignRes.modifiedCount} job(s) to ${arjunUser.email}.`);

    // Add to Arjun recruiter's postedJobs array
    await db.collection("recruiters").updateOne(
      { userId: arjunUser._id },
      { $addToSet: { postedJobs: { $each: jobIds } } }
    );
    console.log(`✅ Added ${jobIds.length} job(s) to Arjun's recruiter profile.`);
  }

  // 6. Find applications submitted by these deleted users
  const appsToDelete = await db.collection("applications").find({ applicant: { $in: deleteIds } }).toArray();
  console.log(`\nFound ${appsToDelete.length} application(s) submitted by users to be deleted.`);
  if (appsToDelete.length > 0) {
    const appIds = appsToDelete.map((a) => a._id);

    // Pull application IDs from jobs
    await db.collection("jobs").updateMany(
      { applications: { $in: appIds } },
      { $pull: { applications: { $in: appIds } } }
    );

    // Delete related interviews
    const delInterviews = await db.collection("interviews").deleteMany({
      $or: [{ application: { $in: appIds } }, { candidate: { $in: deleteIds } }],
    });
    console.log(`✅ Deleted ${delInterviews.deletedCount} interview(s) linked to deleted applicants.`);

    // Delete applications
    const delApps = await db.collection("applications").deleteMany({ _id: { $in: appIds } });
    console.log(`✅ Deleted ${delApps.deletedCount} application(s).`);
  }

  // 7. Delete notifications for these users
  const delNotifs = await db.collection("notifications").deleteMany({ user: { $in: deleteIds } });
  console.log(`✅ Deleted ${delNotifs.deletedCount} notification(s).`);

  // 8. Delete email verification tokens for these users
  const delTokens = await db.collection("emailverificationtokens").deleteMany({ userId: { $in: deleteIds } });
  console.log(`✅ Deleted ${delTokens.deletedCount} email verification token(s).`);

  // 9. Delete users from users collection
  const delUsers = await db.collection("users").deleteMany({ _id: { $in: deleteIds } });
  console.log(`\n✅ Successfully deleted ${delUsers.deletedCount} user(s) from 'users' collection.`);

  // 10. Verification
  const remainingUsers = await db.collection("users").find({}).toArray();
  console.log("========================================");
  console.log(`Remaining Users in DB: ${remainingUsers.length}`);
  console.log("========================================");
  remainingUsers.forEach((u) => {
    console.log(` • [${u.role.padEnd(9)}] ${u.email} (${u.firstName} ${u.lastName})`);
  });

  await mongoose.disconnect();
}

cleanup().catch((err) => {
  console.error("Cleanup error:", err);
  process.exit(1);
});
