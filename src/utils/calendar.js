/**
 * Generate Google Calendar URL for a post
 */
export const generateCalendarLink = (post) => {
    // Parse day and time
    const dayMatch = post.day.match(/Day \d+ \((\w+)\)/);
    const dayName = dayMatch ? dayMatch[1] : 'Mon';

    // Get next occurrence of this day
    const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const targetDayIndex = daysOfWeek.indexOf(dayName);

    const today = new Date();
    const currentDayIndex = today.getDay();
    let daysUntilTarget = targetDayIndex - currentDayIndex;
    if (daysUntilTarget <= 0) daysUntilTarget += 7;

    const eventDate = new Date(today);
    eventDate.setDate(today.getDate() + daysUntilTarget);

    // Parse time (e.g., "09:00 AM")
    const [time, period] = post.time.split(' ');
    const [hours, minutes] = time.split(':');
    let hour = parseInt(hours);
    if (period === 'PM' && hour !== 12) hour += 12;
    if (period === 'AM' && hour === 12) hour = 0;

    eventDate.setHours(hour, parseInt(minutes), 0);

    // End time (30 minutes later)
    const endDate = new Date(eventDate);
    endDate.setMinutes(endDate.getMinutes() + 30);

    // Format dates for Google Calendar (YYYYMMDDTHHMMSS)
    const formatDate = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const mins = String(date.getMinutes()).padStart(2, '0');
        return `${year}${month}${day}T${hours}${mins}00`;
    };

    const startTime = formatDate(eventDate);
    const endTime = formatDate(endDate);

    // Build Google Calendar URL
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: `LinkedIn Post: ${post.topic}`,
        dates: `${startTime}/${endTime}`,
        details: `Post Type: ${post.intent}\n\nReasoning: ${post.reasoning}\n\n${post.draftContent ? 'Draft:\n' + post.draftContent : 'Generate draft in the app'}`,
        location: 'LinkedIn'
    });

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
};
