import dotenv from "dotenv";
dotenv.config();

import { createGoogleMeetLink } from "../utils/googleMeetService.js";

console.log("Client ID:", process.env.GOOGLE_CLIENT_ID);
console.log("Client Secret:", process.env.GOOGLE_CLIENT_SECRET);
console.log("Refresh Token:", process.env.GOOGLE_REFRESH_TOKEN);

async function test() {
  console.log("\nTesting Google Meet API Link Generation...");
  const result = await createGoogleMeetLink({
    summary: "Test Interview for NextHire",
    description: "Scheduled via NextHire Job Portal",
    scheduledAt: new Date(Date.now() + 3600000),
  });

  console.log("Result:", JSON.stringify(result, null, 2));
}

test();
