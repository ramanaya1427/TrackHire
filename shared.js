export const stages = ["Applied", "Interview", "Offer", "Rejected"];
export const fields = { company: 70, role: 90, location: 70, notes: 2000 };
export function today(date = new Date()) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
export function validate(data) {
  if (!data || typeof data !== "object" || Array.isArray(data))
    return "Provide one application.";
  for (const [key, max] of Object.entries(fields)) {
    const value = data[key] ?? "";
    if (typeof value !== "string" || value.length > max)
      return "Invalid " + key + " (maximum " + max + " characters).";
    if (["company", "role"].includes(key) && !value.trim())
      return "Enter a " + key + ".";
  }
  if (!stages.includes(data.stage)) return "Choose a valid stage.";
  const day = data.applied;
  if (
    typeof day !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(day) ||
    isNaN(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day
  )
    return "Enter a valid application date.";
  if (day > today()) return "The application date cannot be in the future.";
  if (data.interview != null) {
    if (data.stage !== "Interview")
      return "Only interviews can have a scheduled time.";
    if (
      typeof data.interview !== "string" ||
      isNaN(Date.parse(data.interview)) ||
      new Date(data.interview).toISOString() !== data.interview
    )
      return "Enter a valid interview time.";
    if (today(new Date(data.interview)) < day)
      return "Interview cannot precede application.";
  }
}
