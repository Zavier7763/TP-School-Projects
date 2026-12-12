import { useState } from "react";
import { fmtSgd, fmtUsd, usdToSgd } from "@/lib/format";

function formatTimestamp(value) {
    const date = typeof value === "number"
        ? new Date(value * 1000)
        : new Date(String(value).replace(" ", "T"));
    if (Number.isNaN(date.getTime()))
        return String(value ?? "");
    const hasTime = typeof value === "string" && String(value).length > 10;
    return date.toLocaleString(undefined, hasTime
        ? { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
        : { month: "short", day: "numeric", year: "numeric" });
}

export function Candles({ candles, fxRate }) {
    const [hovered, setHovered] = useState(null);
    if (!candles.length) {
        return (<div className="flex min-h-[70px] flex-1 items-center justify-center text-xs text-zinc-400">
            No chart data
        </div>);
    }
    const data = candles.slice(-40);
    const hi = Math.max(...data.map((c) => c.h));
    const lo = Math.min(...data.map((c) => c.l));
    const span = hi - lo || 1;
    const pct = (value) => ((hi - value) / span) * 100;
    const n = data.length;
    const slot = 100 / n;
    const active = hovered === null ? null : data[hovered];
    const activeMove = active ? ((active.c / active.o) - 1) * 100 : 0;
    return (<div
        className="relative min-h-[90px] flex-1 cursor-crosshair overflow-hidden rounded-xl border border-zinc-200/80 bg-gradient-to-br from-zinc-50 via-white to-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
        onPointerLeave={() => setHovered(null)}
    >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,255,255,0.95),_transparent_45%)]" />
        {[25, 50, 75].map((position) => (<div
            key={position}
            className="pointer-events-none absolute left-0 right-0 border-t border-dashed border-zinc-300/70"
            style={{ top: `${position}%` }}
        />))}
        <span className="pointer-events-none absolute right-2 top-2 z-10 rounded-full bg-white/80 px-2 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-zinc-500 shadow-sm">{fmtUsd(hi)}</span>
        <span className="pointer-events-none absolute bottom-2 right-2 z-10 rounded-full bg-white/80 px-2 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.16em] text-zinc-500 shadow-sm">{fmtUsd(lo)}</span>

        {data.map((candle, index) => {
            const upBar = candle.c >= candle.o;
            const top = pct(Math.max(candle.o, candle.c));
            const bodyHeight = Math.max(2, Math.abs(pct(candle.o) - pct(candle.c)));
            const dimmed = hovered !== null && hovered !== index;
            return (<div key={`${candle.t}-${index}`} className={dimmed ? "opacity-40" : "opacity-100"}>
                <div className="pointer-events-none absolute w-[2px] rounded-full bg-zinc-400/80 shadow-[0_0_0_1px_rgba(255,255,255,0.25)]" style={{
                    left: `calc(${(index * slot).toFixed(2)}% + ${slot / 2}% - 1px)`,
                    top: `${pct(candle.h).toFixed(1)}%`,
                    height: `${(pct(candle.l) - pct(candle.h)).toFixed(1)}%`,
                }} />
                <div className="pointer-events-none absolute rounded-[3px] shadow-sm" style={{
                    left: `${(index * slot + slot * 0.15).toFixed(2)}%`,
                    width: `${(slot * 0.7).toFixed(2)}%`,
                    top: `${top.toFixed(1)}%`,
                    height: `${bodyHeight.toFixed(1)}%`,
                    background: upBar ? "#16a34a" : "#dc2626",
                    border: upBar ? "1px solid rgba(34, 197, 94, 0.28)" : "1px solid rgba(248, 113, 113, 0.28)",
                }} />
            </div>);
        })}

        {active && (<>
            <div className="pointer-events-none absolute bottom-0 top-0 z-10 border-l border-zinc-500/60" style={{ left: `${(hovered + 0.5) * slot}%` }} />
            <div className="pointer-events-none absolute left-0 right-0 z-10 border-t border-dashed border-zinc-500/60" style={{ top: `${pct(active.c)}%` }} />
            <div className={`pointer-events-none absolute top-2 z-20 rounded-xl border border-zinc-700/70 bg-zinc-900/95 px-2.5 py-2 font-mono text-[9.5px] leading-relaxed text-white shadow-2xl ${hovered < n / 2 ? "right-2" : "left-2"}`}>
                <div className="mb-1 text-[9px] uppercase tracking-[0.18em] text-zinc-400">{formatTimestamp(active.t)}</div>
                <div className="grid grid-cols-4 gap-x-2">
                    <span className="text-zinc-400">O</span><span>{fmtUsd(active.o)}</span>
                    <span className="text-zinc-400">H</span><span>{fmtUsd(active.h)}</span>
                    <span className="text-zinc-400">L</span><span>{fmtUsd(active.l)}</span>
                    <span className="text-zinc-400">C</span><span>{fmtUsd(active.c)}</span>
                </div>
                <div className="mt-1 flex justify-between gap-3 border-t border-zinc-700/80 pt-1">
                    <span style={{ color: activeMove >= 0 ? "#86efac" : "#fca5a5" }}>
                        {activeMove >= 0 ? "+" : ""}{activeMove.toFixed(2)}%
                    </span>
                    <span className="text-zinc-300">{fmtSgd(usdToSgd(active.c, fxRate))}</span>
                </div>
            </div>
        </>)}

        {data.map((candle, index) => (<button
            key={`hit-${candle.t}-${index}`}
            type="button"
            aria-label={`${formatTimestamp(candle.t)}, open ${fmtUsd(candle.o)}, high ${fmtUsd(candle.h)}, low ${fmtUsd(candle.l)}, close ${fmtUsd(candle.c)}`}
            onPointerEnter={() => setHovered(index)}
            onFocus={() => setHovered(index)}
            onBlur={() => setHovered(null)}
            className="absolute bottom-0 top-0 z-30 border-0 bg-transparent p-0 outline-none"
            style={{ left: `${index * slot}%`, width: `${slot}%` }}
        />))}
    </div>);
}
