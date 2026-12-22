import dotenv from "dotenv";
import mongoose from "mongoose";
import { User } from "../models/user.model.js";

dotenv.config();

const reorderUserNameFields = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const users = await User.collection.find({ firstName: { $exists: true } }).toArray();
  let reordered = 0;

  for (const user of users) {
    const reorderedUser = {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
    };

    for (const [key, value] of Object.entries(user)) {
      if (!["_id", "firstName", "lastName", "fullname"].includes(key)) {
        reorderedUser[key] = value;
      }
    }

    await User.collection.replaceOne({ _id: user._id }, reorderedUser);
    reordered += 1;
  }

  console.log(`Reordered name fields for ${reordered} user(s).`);
  await mongoose.disconnect();
};

reorderUserNameFields().catch(async (error) => {
  console.error("Could not reorder user fields:", error.message);
  await mongoose.disconnect();
  process.exitCode = 1;
});
