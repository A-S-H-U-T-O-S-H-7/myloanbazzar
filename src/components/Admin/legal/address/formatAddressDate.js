// Address dates are calendar dates in India. The API may return midnight IST as
// 18:30 UTC on the previous day, so convert timestamp values before displaying.
export const formatAddressDate = (value) => {
  if (!value) return "";
  const text = String(value);
  const datePart = text.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
  if (!datePart) return text;
  if (!/[Zz]$|[+-]\d{2}:?\d{2}$/.test(text)) return datePart;

  const date = new Date(text);
  if (Number.isNaN(date.getTime())) return datePart;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const values = Object.fromEntries(parts.map(({ type, value: part }) => [type, part]));
  return `${values.year}-${values.month}-${values.day}`;
};
