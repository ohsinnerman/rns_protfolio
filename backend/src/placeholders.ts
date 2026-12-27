/**
 * What the admin page shows before any real website is added: one made-up website for each type of business.
 * `sample` names a design drawn by the frontend (frontend/src/samples). Replace these from the admin page.
 */
export const DOMAINS = [
  ["travel", "Travel"],
  ["restaurants", "Restaurants"],
  ["schools", "Schools"],
  ["healthcare", "Healthcare"],
  ["retail", "Retail"],
  ["manufacturing", "Manufacturing"],
  ["real-estate", "Real estate"],
  ["hotels", "Hotels and stays"],
  ["fitness", "Fitness"],
  ["events", "Weddings and events"],
] as const;

export const PLACEHOLDERS = [
  { domain: "travel", sample: "travel", name: "Monsoon Trails", note: "Trips by date, with one short enquiry." },
  { domain: "restaurants", sample: "food", name: "Tiffin House", note: "Daily menu and orders for tomorrow." },
  { domain: "schools", sample: "school", name: "Northlight School", note: "Admissions and campus visits." },
  { domain: "healthcare", sample: "clinic", name: "Kaveri Clinic", note: "Appointment requests by time." },
  { domain: "retail", sample: "retail", name: "Loom and Lane", note: "A saree shop with the weaver's story." },
  { domain: "manufacturing", sample: "industry", name: "Deccan Gearworks", note: "Quotes from an uploaded drawing." },
  { domain: "real-estate", sample: "homes", name: "Banyan Homes", note: "Floor plans and site visits." },
  { domain: "hotels", sample: "stay", name: "Backwater House", note: "Rooms, dates and direct booking." },
  { domain: "fitness", sample: "gym", name: "Iron Street Gym", note: "Class times and a free first visit." },
  { domain: "events", sample: "events", name: "Marigold Weddings", note: "Past events and a date check." },
] as const;
