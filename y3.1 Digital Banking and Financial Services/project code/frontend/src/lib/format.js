export const isValidFxRate = (rate) => Number.isFinite(Number(rate)) && Number(rate) > 0;
export const usdToSgd = (usd, fxRate) => isValidFxRate(fxRate) ? Number(usd) * Number(fxRate) : NaN;
export const fmtUsd = (n) => Number.isFinite(Number(n)) ? "$" + Number(n).toFixed(2) : "$--";
export const fmtSgd = (n) => Number.isFinite(Number(n)) ? "S$" + Number(n).toFixed(2) : "S$--";
export const fmtFxRate = (rate) => isValidFxRate(rate) ? `1 USD = S$${Number(rate).toFixed(4)}` : "FX unavailable";
export const fmtPct = (n) => (n >= 0 ? "+" : "") + n.toFixed(2) + "%";
export const fmtQty = (q) => Math.abs(q - Math.round(q)) < 1e-4 ? String(Math.round(q)) : q.toFixed(4);
export const SENT_BG = {
    Bullish: "#dcfce7",
    Neutral: "#f4f4f5",
    Bearish: "#fee2e2",
};
export const SENT_FG = {
    Bullish: "#166534",
    Neutral: "#52525b",
    Bearish: "#991b1b",
};
export function timeAgo(unixSeconds) {
    const diff = Math.max(0, Date.now() / 1000 - unixSeconds);
    if (diff < 3600)
        return Math.max(1, Math.round(diff / 60)) + "m";
    if (diff < 86400)
        return Math.round(diff / 3600) + "h";
    return Math.round(diff / 86400) + "d";
}
