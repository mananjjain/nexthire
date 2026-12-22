import dotenv from "dotenv";
dotenv.config();

const clientId = process.env.GOOGLE_CLIENT_ID;
const redirectUri = "https://developers.google.com/oauthplayground";
const scope = "https://www.googleapis.com/auth/calendar.events";

const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;

console.log("=================================================");
console.log("CLICK OR OPEN THIS LINK TO AUTHORIZE YOUR CLIENT ID:");
console.log("=================================================");
console.log(authUrl);
console.log("=================================================");
