// Google Calendar Service
// For MVP/Demo: Defaults to intent URL if API not configured

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const API_KEY = import.meta.env.VITE_GOOGLE_API_KEY;
const DISCOVERY_DOCS = ["https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest"];
const SCOPES = "https://www.googleapis.com/auth/calendar.events";

let gapiInited = false;
let gisInited = false;

// Helpers to load scripts if we were doing full auth
// For this MVP, we will prioritize the "Link" method which is 100% reliable for demos

export const addToCalendar = (item) => {
    // 1. Construct Event Details
    const title = encodeURIComponent(`Post: ${item.topic}`);
    const details = encodeURIComponent(`Intent: ${item.intent}\nReasoning: ${item.reasoning}`);

    // Parse time (Mock time "09:00 AM")
    // simplified for demo: assume next occurrence of that day
    const date = new Date(); // today
    // Logic to find "next [Day]" would go here, defaulting to tomorrow for demo
    const startDate = date.toISOString().replace(/-|:|\.\d\d\d/g, "");
    const endDate = date.toISOString().replace(/-|:|\.\d\d\d/g, "");

    const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${startDate}/${endDate}`;

    window.open(url, '_blank');
};

/* 
   Full API Implementation Stubs 
   (Uncomment if Client ID is provided)
*/
export const initCalendarAPI = () => {
    console.log("Initializing Calendar API...");
};
