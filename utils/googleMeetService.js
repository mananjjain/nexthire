import dotenv from "dotenv";
dotenv.config();

/**
 * Programmatically creates an official Google Meet URL via Google Calendar API.
 * Uses GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REFRESH_TOKEN from .env.
 * 
 * @param {Object} params
 * @param {string} params.summary - Title/Subject of the interview
 * @param {string} params.description - Interview details / notes
 * @param {Date|string} params.scheduledAt - Start date & time
 * @returns {Promise<{ success: boolean, meetingLink: string|null, message?: string }>}
 */
export async function createGoogleMeetLink({ summary, description, scheduledAt }) {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN;

  if (!clientId || !clientSecret || !refreshToken) {
    return {
      success: false,
      meetingLink: null,
      message: "Google OAuth credentials (GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_REFRESH_TOKEN) not set in .env.",
    };
  }

  try {
    // 1. Refresh OAuth Access Token
    const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        refresh_token: refreshToken,
        grant_type: "refresh_token",
      }),
    });

    const tokenData = await tokenResponse.json();
    if (!tokenData.access_token) {
      console.error("[GoogleMeetService] OAuth token refresh failed:", tokenData);
      return {
        success: false,
        meetingLink: null,
        message: tokenData.error_description || "Google OAuth token refresh failed.",
      };
    }

    const accessToken = tokenData.access_token;
    const startDate = scheduledAt ? new Date(scheduledAt) : new Date(Date.now() + 30 * 60 * 1000);
    const endDate = new Date(startDate.getTime() + 45 * 60 * 1000); // 45 minutes

    // 2. Call Google Calendar API v3 to create event with Hangouts/Google Meet conference data
    const eventPayload = {
      summary: summary || "NextHire Job Interview",
      description: description || "Scheduled via NextHire Job Portal",
      start: { dateTime: startDate.toISOString() },
      end: { dateTime: endDate.toISOString() },
      conferenceData: {
        createRequest: {
          requestId: `nexthire-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          conferenceSolutionKey: { type: "hangoutsMeet" },
        },
      },
    };

    const eventResponse = await fetch(
      "https://www.googleapis.com/calendar/v3/calendars/primary/events?conferenceDataVersion=1",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventPayload),
      }
    );

    const eventData = await eventResponse.json();

    if (eventData.hangoutLink) {
      return {
        success: true,
        meetingLink: eventData.hangoutLink,
        message: "Google Meet link generated via Google Calendar API.",
      };
    }

    const videoEntryPoint = eventData.conferenceData?.entryPoints?.find(
      (ep) => ep.entryPointType === "video"
    );
    if (videoEntryPoint?.uri) {
      return {
        success: true,
        meetingLink: videoEntryPoint.uri,
        message: "Google Meet link generated via Google Calendar API.",
      };
    }

    console.warn("[GoogleMeetService] Calendar event created without hangoutLink:", eventData);
    return {
      success: false,
      meetingLink: null,
      message: eventData.error?.message || "Google Calendar API did not return a hangoutLink.",
    };
  } catch (err) {
    console.error("[GoogleMeetService] Exception creating Google Meet link:", err);
    return {
      success: false,
      meetingLink: null,
      message: err.message || "Network error contacting Google API.",
    };
  }
}

