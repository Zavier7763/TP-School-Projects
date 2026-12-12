import { api } from "@/lib/api";

export async function getTrendingCoins(force = false) {
    const query = force ? "?force=true" : "";
    const payload = await api.get(`/api/crypto/trending${query}`);
    const items = Array.isArray(payload?.items) ? payload.items : [];
    return {
        items,
        source: String(payload?.source ?? "live"),
    };
}
