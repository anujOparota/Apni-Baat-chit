export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function getDayKey(date) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function formatDateLabel(date, now = new Date()) {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";

  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  if (getDayKey(d) === getDayKey(now)) return "Today";
  if (getDayKey(d) === getDayKey(yesterday)) return "Yesterday";

  const label = `${d.getDate()} ${MONTHS[d.getMonth()]}`;
  return d.getFullYear() === now.getFullYear() ? label : `${label} ${d.getFullYear()}`;
}