import { useCallback, useEffect, useState } from "preact/hooks";
import { LookButton } from "../components/Header";
import { api, ApiError } from "../lib/api";
import { BRAND } from "../lib/brand";
import "./admin.css";
import { Login } from "./Login";
import { Requests } from "./Requests";
import type { Call, Enquiry, Portfolio } from "./types";
import { Websites } from "./Websites";

const KEY = "rns-admin";
type Session = { token: string; expires: number };

const saved = (): Session | null => {
  try {
    const session = JSON.parse(localStorage.getItem(KEY) ?? "null") as Session | null;
    return session && session.expires * 1000 > Date.now() ? session : null;
  } catch {
    return null;
  }
};

export function Admin() {
  const [session, setSession] = useState(saved);
  const [tab, setTab] = useState<"websites" | "requests">("websites");
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [problem, setProblem] = useState("");

  const logIn = (next: Session | null) => {
    try { next ? localStorage.setItem(KEY, JSON.stringify(next)) : localStorage.removeItem(KEY); } catch { /* private browsing */ }
    setSession(next);
    if (!next) { setPortfolio(null); setEnquiries(null); }
  };

  const token = session?.token;
  const call: Call = useCallback(async (path, options = {}) => {
    try {
      return await api(`/admin${path}`, { ...options, token });
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) logIn(null);
      throw error;
    }
  }, [token]);

  const load = useCallback(async () => {
    setProblem("");
    try {
      const [sites, requests] = await Promise.all([call<Portfolio>("/portfolio"), call<{ enquiries: Enquiry[] }>("/enquiries")]);
      setPortfolio(sites);
      setEnquiries(requests.enquiries);
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "Could not load. Try again.");
    }
  }, [call]);

  useEffect(() => { document.title = `Admin. ${BRAND}`; }, []);
  useEffect(() => { if (token) void load(); }, [token, load]);

  if (!session) return <Login onDone={logIn} />;
  const fresh = enquiries?.filter((e) => e.status === "new").length ?? 0;

  return (
    <div class="admin">
      <header class="admin-top">
        <a href="/" class="wordmark">{BRAND}</a>
        <LookButton />
        <button type="button" class="chip" onClick={() => logIn(null)}>Log out</button>
        <div class="tabs" role="tablist" aria-label="Admin">
          <button type="button" role="tab" id="tab-websites" aria-controls="panel" aria-selected={tab === "websites"} onClick={() => setTab("websites")}>Websites</button>
          <button type="button" role="tab" id="tab-requests" aria-controls="panel" aria-selected={tab === "requests"} onClick={() => setTab("requests")}>Requests{fresh > 0 && <span class="count">{fresh} new</span>}</button>
        </div>
      </header>
      <main>
        <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {problem ? <div class="admin-note"><p role="alert">{problem}</p><button type="button" class="button" onClick={() => void load()}>Try again</button></div>
          : !portfolio || !enquiries ? <p class="admin-note" role="status">Loading</p>
          : tab === "websites" ? <Websites data={portfolio} call={call} reload={load} />
          : <Requests list={enquiries} call={call} onChange={setEnquiries} />}
        </div>
      </main>
    </div>
  );
}
