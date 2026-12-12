import { Button } from "@/components/Button";
import { fmtFxRate } from "@/lib/format";

export function CryptoHeader({ fx, refreshing, onRefresh }) {
    return (
        <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-5 py-4">
            <div>
                <div className="text-[15px] font-semibold tracking-tight">Crypto</div>
                <div className="font-mono text-[11px] text-zinc-400">
                    BTC Â· ETH Â· XRP Â· live quotes, candles, fundamentals and news
                </div>
            </div>
            <div className="flex items-center gap-2">
                <div className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-[5px] font-mono text-[11.5px] text-zinc-500">
                    {fmtFxRate(fx.rate)} · {fx.source === "error" ? "unavailable" : "EODHD"}
                </div>
                <Button variant="outline" onClick={onRefresh} disabled={refreshing} className="px-3.5 py-[7px] text-[12px]">
                    {refreshing ? "Refreshingâ€¦" : "Refresh"}
                </Button>
            </div>
        </div>
    );
}
