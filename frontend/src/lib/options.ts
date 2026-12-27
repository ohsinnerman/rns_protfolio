/** The choices in the booking form. */
export const FIELDS = ["Travel", "Restaurant", "School", "Healthcare", "Retail", "Manufacturing", "Something else"];
export const NEEDS = ["A new website", "A redesign", "An online shop", "Not sure yet"];
export const TIMES = ["11 am", "12 noon", "3 pm", "4 pm", "5 pm", "6 pm"];

/** The next six days that are not Sunday, such as "Mon, 28 Dec". */
export function nextDays(today = new Date()): string[] {
  const days: string[] = [];
  for (let i = 1; days.length < 6; i++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
    if (day.getDay()) days.push(day.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
  }
  return days;
}
