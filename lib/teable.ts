// Live Teable access is deliberately disabled until authenticated owner/tenant
// authorization is independently verified. No credentials, network, or fallback.
import "server-only"
export function requireTeableConnection(): never {
  throw new Error("Teable integration disabled in local review mode.")
}
