/** The next six days that are not Sunday, such as "Mon, 28 Dec". */
export function nextDays(today = new Date()): string[] {
  const days: string[] = [];
  for (let i = 1; days.length < 6; i++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (day.getDay()) days.push(day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
  }
  return days;
}
