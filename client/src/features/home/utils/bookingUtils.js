const weekdayNames = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
];

export function getSupportedBookingTypes(bookingTypes = []) {
  const supportedTypes = new Set(
    (Array.isArray(bookingTypes) ? bookingTypes : []).map((type) =>
      String(type).toLowerCase(),
    ),
  );
  return ["daily", "hourly"].filter((type) => supportedTypes.has(type));
}

export function getDefaultBookingType(bookingTypes = []) {
  return getSupportedBookingTypes(bookingTypes)[0] || "";
}

export function getDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseDateKey(dateKey) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey || "");
  if (!match) return null;

  const [, year, month, day] = match.map(Number);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

export function parseTimeToMinutes(time) {
  const match = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)?$/i.exec(
    String(time || "").trim(),
  );
  if (!match) return null;

  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  const meridiem = match[3]?.toUpperCase();

  if (minutes > 59 || hours > 23 || (meridiem && (hours < 1 || hours > 12)))
    return null;
  if (meridiem === "AM" && hours === 12) hours = 0;
  if (meridiem === "PM" && hours !== 12) hours += 12;

  return hours * 60 + minutes;
}

export function formatTime(minutesFromMidnight) {
  const hours = Math.floor(minutesFromMidnight / 60);
  const minutes = minutesFromMidnight % 60;
  const displayHours = hours % 12 || 12;
  const meridiem = hours < 12 ? "AM" : "PM";
  return `${displayHours}:${String(minutes).padStart(2, "0")} ${meridiem}`;
}

export function generateTimeSlots(availability, dateKey, now = new Date()) {
  const openingMinutes = parseTimeToMinutes(availability?.openingTime);
  const closingMinutes = parseTimeToMinutes(availability?.closingTime);
  const duration = Number(availability?.slotDuration);

  if (
    openingMinutes === null ||
    closingMinutes === null ||
    !Number.isFinite(duration) ||
    duration <= 0 ||
    closingMinutes <= openingMinutes
  ) {
    return [];
  }

  const isToday = dateKey === getDateKey(now);
  const currentMinutes =
    now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;
  const slots = [];

  for (
    let startMinutes = openingMinutes;
    startMinutes + duration <= closingMinutes;
    startMinutes += duration
  ) {
    if (isToday && startMinutes < currentMinutes) continue;

    const endMinutes = startMinutes + duration;
    slots.push({
      startMinutes,
      endMinutes,
      label: `${formatTime(startMinutes)} – ${formatTime(endMinutes)}`,
    });
  }

  return slots;
}

export function isDateBookable(
  dateKey,
  availability,
  bookingType,
  now = new Date(),
) {
  const date = parseDateKey(dateKey);
  if (!date || dateKey < getDateKey(now)) return false;

  const workingDays = (availability?.workingDays || []).map((day) =>
    String(day).toLowerCase(),
  );
  const weekday = weekdayNames[date.getDay()];
  if (!workingDays.includes(weekday)) return false;

  if (bookingType === "hourly") {
    return generateTimeSlots(availability, dateKey, now).length > 0;
  }

  return bookingType === "daily";
}

export function getCalendarDates(year, monthIndex) {
  const firstWeekday = new Date(year, monthIndex, 1).getDay();
  const numberOfDays = new Date(year, monthIndex + 1, 0).getDate();
  const numberOfCells = Math.ceil((firstWeekday + numberOfDays) / 7) * 7;

  return Array.from({ length: numberOfCells }, (_, index) => {
    const day = index - firstWeekday + 1;
    if (day < 1 || day > numberOfDays) return null;
    return getDateKey(new Date(year, monthIndex, day));
  });
}
