export type Domain = { id: string; name: string };
export type Site = { id: string; domain: string; name: string; url: string; note: string; image: string | null; sample: string | null };
export type Portfolio = { domains: Domain[]; sites: Site[] };
export type Status = "new" | "called" | "done";
export type Enquiry = {
  id: string; kind: "demo" | "question"; name: string; business: string; phone: string; field: string; needs: string;
  day: string; time: string; message: string; status: Status; created_at: string;
};
/** Calls the backend as the admin. Logs out by itself when the login has run out. */
export type Call = <T>(path: string, options?: { method?: string; body?: unknown }) => Promise<T>;
