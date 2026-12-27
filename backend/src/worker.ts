/** Runs the API on Cloudflare Workers. */
import { answer } from "./hosted.js";

export default { fetch: (request: Request, bindings: Record<string, string>) => answer(request, bindings) };
