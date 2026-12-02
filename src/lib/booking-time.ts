export type BookingTimeParts = {
  date: string;
  hour: string;
  minute: string;
  period: string;
};

export type BookingTimeResult = {
  dateTime?: string;
  error?: string;
};

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const VALID_HOURS = new Set(Array.from({ length: 12 }, (_, index) => String(index + 1)));
const VALID_MINUTES = new Set(["00", "15", "30", "45"]);
const VALID_PERIODS = new Set(["AM", "PM"]);

export function buildBookingDateTime({
  date,
  hour,
  minute,
  period,
}: BookingTimeParts): BookingTimeResult {
  const hasDate = Boolean(date);
  const hasAnyTime = Boolean(hour || minute || period);
  const hasCompleteTime = Boolean(hour && minute && period);

  if (hasAnyTime && !hasCompleteTime) {
    return { error: "Please complete the time (hour, minutes and AM/PM)." };
  }
  if (hasDate && !hasCompleteTime) {
    return { error: "Please choose the time as well, or clear the date." };
  }
  if (!hasDate && hasCompleteTime) {
    return { error: "Please choose a date, or clear the time." };
  }
  if (!hasDate) return {};
  if (
    !DATE_PATTERN.test(date) ||
    !VALID_HOURS.has(hour) ||
    !VALID_MINUTES.has(minute) ||
    !VALID_PERIODS.has(period)
  ) {
    return { error: "Please complete the time (hour, minutes and AM/PM)." };
  }

  const hour24 = (Number(hour) % 12) + (period === "PM" ? 12 : 0);
  return { dateTime: `${date}T${String(hour24).padStart(2, "0")}:${minute}` };
}

export function formatBookingDateTimeForDisplay(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
  if (!match) throw new RangeError("Invalid booking date and time");

  const [, yearText, monthText, dayText, hourText, minute] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const hour = Number(hourText);
  const timestamp = Date.UTC(year, month - 1, day, hour, Number(minute));
  if (new Date(timestamp).toISOString().slice(0, 16) !== value) {
    throw new RangeError("Invalid booking date and time");
  }

  const date = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(timestamp);
  const hour12 = hour % 12 || 12;
  const period = hour < 12 ? "AM" : "PM";

  return `${date}, ${hour12}:${minute} ${period}`;
}
