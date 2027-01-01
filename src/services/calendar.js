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

/**
 * Parse time string in "HH:MM AM/PM" format
 */
const parseTime = (timeString) => {
    const match = timeString.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!match) return { hours: 9, minutes: 0 }; // Default to 9:00 AM

    let hours = parseInt(match[1]);
    const minutes = parseInt(match[2]);
    const period = match[3].toUpperCase();

    // Convert to 24-hour format
    if (period === 'PM' && hours !== 12) {
        hours += 12;
    } else if (period === 'AM' && hours === 12) {
        hours = 0;
    }

    return { hours, minutes };
};

/**
 * Get next occurrence of a specific day
 */
const getNextOccurrence = (dayString, timeString) => {
    // Extract day name from "Day X (DayName)" format
    const dayMatch = dayString.match(/\(([^)]+)\)/);
    const dayName = dayMatch ? dayMatch[1] : dayString;

    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const targetDayIndex = daysOfWeek.findIndex(d => dayName.startsWith(d));

    if (targetDayIndex === -1) {
        // If day not found, default to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow;
    }

    const today = new Date();
    const currentDayIndex = today.getDay();

    // Calculate days until target day
    let daysUntil = targetDayIndex - currentDayIndex;
    if (daysUntil <= 0) {
        daysUntil += 7; // Next week
    }

    const targetDate = new Date();
    targetDate.setDate(today.getDate() + daysUntil);

    // Set the time
    const { hours, minutes } = parseTime(timeString);
    targetDate.setHours(hours, minutes, 0, 0);

    return targetDate;
};

/**
 * Format date for Google Calendar (YYYYMMDDTHHMMSS format)
 */
const formatForGoogleCalendar = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = '00';

    return `${year}${month}${day}T${hours}${minutes}${seconds}`;
};

export const addToCalendar = (item) => {
    // 1. Construct Event Details
    const title = encodeURIComponent(`Post: ${item.topic}`);
    const details = encodeURIComponent(`Intent: ${item.intent}\nReasoning: ${item.reasoning}`);

    // 2. Calculate next occurrence of the scheduled day and time
    const startDate = getNextOccurrence(item.day, item.time || '09:00 AM');

    // 3. Set end time (1 hour after start by default)
    const endDate = new Date(startDate);
    endDate.setHours(endDate.getHours() + 1);

    // 4. Format for Google Calendar
    const startFormatted = formatForGoogleCalendar(startDate);
    const endFormatted = formatForGoogleCalendar(endDate);

    const url = `https://www.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${startFormatted}/${endFormatted}`;

    window.open(url, '_blank');
};

/* 
   Full API Implementation Stubs 
   (Uncomment if Client ID is provided)
*/
export const initCalendarAPI = () => {
    console.log("Initializing Calendar API...");
};
