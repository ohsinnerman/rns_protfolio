import { useCallback, useEffect, useState } from "preact/hooks";
import { LookButton } from "../components/Header";
import { api, ApiError } from "../lib/api";
import { BRAND } from "../lib/brand";
import "./admin.css";
import { changed, EditSite, type Draft } from "./EditSite";
import { Demo } from "./Demo";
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
  // Demo opens first, so nothing private is on screen when a call starts
  const [tab, setTab] = useState<"demo" | "websites">("demo");
  const [page, setPage] = useState<"list" | "requests" | "edit">("list");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [enquiries, setEnquiries] = useState<Enquiry[] | null>(null);
  const [problem, setProblem] = useState("");

  const logIn = (next: Session | null) => {
    try { next ? localStorage.setItem(KEY, JSON.stringify(next)) : localStorage.removeItem(KEY); } catch { /* private browsing */ }
    setSession(next);
    if (!next) { setPortfolio(null); setEnquiries(null); setDraft(null); setTab("demo"); setPage("list"); }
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

  const unsaved = changed(draft);
  useEffect(() => {
    if (!unsaved) return;
    const ask = (event: BeforeUnloadEvent) => event.preventDefault();
    addEventListener("beforeunload", ask);
    return () => removeEventListener("beforeunload", ask);
  }, [unsaved]);
  const open = (next: typeof page) => { setTab("websites"); setPage(next); scrollTo(0, 0); };

  if (!session) return <Login onDone={logIn} />;

  return (
    <div class="admin">
      <header class="admin-top">
        <a href="/" class="wordmark">{BRAND}</a>
        <LookButton />
        <button type="button" class="chip" onClick={() => logIn(null)}>Log out</button>
        <div class="tabs" role="tablist" aria-label="Admin">
          <button type="button" role="tab" id="tab-demo" aria-controls="panel" aria-selected={tab === "demo"} onClick={() => { setTab("demo"); scrollTo(0, 0); }}>Demo</button>
          <button type="button" role="tab" id="tab-websites" aria-controls="panel" aria-selected={tab === "websites"} onClick={() => open("list")}>Websites</button>
        </div>
      </header>
      <main>
        <div id="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {problem ? <div class="admin-note"><p role="alert">{problem}</p><button type="button" class="button" onClick={() => void load()}>Try again</button></div>
          : !portfolio || !enquiries ? <p class="admin-note" role="status">Loading</p>
          : tab === "demo" ? <Demo data={portfolio} onManage={() => open("list")} />
          : page === "requests" ? <Requests list={enquiries} call={call} onChange={setEnquiries} onBack={() => open("list")} />
          : page === "edit" ? <EditSite draft={draft} onDraft={setDraft} sites={portfolio.sites} call={call} onBack={() => open("list")} />
          : <Websites data={portfolio} call={call} reload={load} fresh={enquiries.filter((e) => e.status === "new").length} unsaved={unsaved} onRequests={() => open("requests")} onEdit={() => open("edit")} />}
        </div>
      </main>
    </div>
  );
}
