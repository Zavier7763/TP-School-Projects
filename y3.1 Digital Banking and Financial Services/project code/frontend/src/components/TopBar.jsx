import { useEffect, useState } from "react";

import { ChevronDown, LogOut, RefreshCw, Search } from "lucide-react";

import { Menu as BaseMenu } from "@base-ui/react/menu";

import { Button } from "@/components/Button";

import { cn } from "@/lib/utils";

import { fmtFxRate } from "@/lib/format";
import { getTrendingCoins } from "@/lib/cryptoDiscover";



const Menu = BaseMenu.Root;

const MenuTrigger = BaseMenu.Trigger;



function MenuPopup({ className, sideOffset = 8, align = "start", children, ...props }) {

  return (

    <BaseMenu.Portal>

      <BaseMenu.Positioner sideOffset={sideOffset} align={align} className="z-[600] outline-none">

        <BaseMenu.Popup className={cn("anim-dlg rounded-xl border border-zinc-200 bg-white p-1.5 shadow-[0_12px_32px_rgba(0,0,0,0.12)] outline-none", className)} {...props}>

          {children}

        </BaseMenu.Popup>

      </BaseMenu.Positioner>

    </BaseMenu.Portal>

  );

}



function MenuItem({ className, ...props }) {

  return (<BaseMenu.Item className={cn("flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-semibold text-zinc-900 outline-none data-[highlighted]:bg-zinc-100", className)} {...props} />);

}



function profileValue(value, fallback = "—") {

  const text = String(value ?? "").trim();

  return text || fallback;

}



function ProfileMenu({ user, onLogout }) {

  const name = String(user.name ?? "");

  const email = String(user.email ?? "");

  const initials = name.split(" ").map((word) => word[0]).filter(Boolean).slice(0, 2).join("").toUpperCase() || "PP";

  const address = user.address || {};

  const accountStatus = user.verified ? "Verified" : "Unverified";

  const emailParts = email.split("@");

  const emailLabel = `${emailParts[0] || "paypal"}@${user.demo ? "sandbox" : emailParts[1] || ""}`;

  const balances = user.balances || {};

  const availableValue = balances.available_balance?.value ?? "0.00";

  const formatBalance = (value) => {

    const numeric = Number(value ?? 0);

    return Number.isFinite(numeric) ? `S$${numeric.toFixed(2)}` : `S$${String(value ?? "0.00")}`;

  };



  return (<div className="border-l border-zinc-200 pl-3.5">

    <Menu>

      <MenuTrigger className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-zinc-100">

        <div className="flex size-7 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-semibold text-zinc-600">{initials}</div>

        <div className="font-mono text-xs text-zinc-500">{emailLabel}</div>

        <ChevronDown className="size-3 text-zinc-400" />

      </MenuTrigger>

      <MenuPopup align="end" className="w-[340px]">

        <div className="flex items-center gap-[11px] border-b border-zinc-100 px-2.5 pb-3 pt-2.5">

          <div className="flex size-[38px] shrink-0 items-center justify-center rounded-full bg-zinc-900 text-[13px] font-semibold text-white">{initials}</div>

          <div className="min-w-0"><div className="text-[13.5px] font-semibold">{profileValue(name)}</div><div className="truncate font-mono text-[11px] text-zinc-400">{profileValue(email)}</div></div>

        </div>

        <div className="border-b border-zinc-100 px-2.5 py-2">

          <div className="mb-1 font-semibold text-zinc-500">Personal Information</div>

          {[["Full Name", profileValue(name)], ["Email", profileValue(email)]].map(([label, value]) => (<div key={label} className="mb-1.5 flex justify-between text-[11.5px] last:mb-0"><span className="text-zinc-500">{label}</span><span className="ml-3 truncate font-mono font-medium">{value}</span></div>))}

          <div className="mb-1 mt-2.5 font-semibold text-zinc-500">Address</div>

          {[["Street Address", profileValue(address.street_address)], ["City", profileValue(address.locality)], ["State", profileValue(address.region)], ["Country", profileValue(address.country)], ["Postal Code", profileValue(address.postal_code)]].map(([label, value]) => (<div key={label} className="mb-1.5 flex justify-between text-[11.5px] last:mb-0"><span className="text-zinc-500">{label}</span><span className="ml-3 truncate font-mono font-medium">{value}</span></div>))}

          <div className="mb-1 mt-2.5 font-semibold text-zinc-500">Account Information</div>

          <div className="mb-1.5 flex justify-between text-[11.5px]"><span className="text-zinc-500">Account verification status</span><span className={`ml-3 flex items-center gap-[5px] font-mono font-medium ${user.verified ? "text-green-800" : ""}`}>{user.verified && <span className="size-1.5 rounded-full bg-green-500" />}{accountStatus}</span></div>

          <div className="mb-1.5 flex justify-between text-[11.5px]"><span className="text-zinc-500">PayPal account ID (payer ID)</span><span className="ml-3 truncate font-mono font-medium">{profileValue(user.payer_id, profileValue(user.user_id))}</span></div>

          <div className="mb-1.5 mt-2.5 flex justify-between text-[11.5px]"><span className="text-zinc-500">Current balance</span><span className="ml-3 font-mono font-medium">{formatBalance(availableValue)}</span></div>

          <div className="mt-2.5 flex justify-between text-[11.5px]"><span className="text-zinc-500">Base currency</span><span className="font-mono font-medium">SGD</span></div>

        </div>

        <div className="pt-1.5"><MenuItem onClick={onLogout} className="text-red-800 data-[highlighted]:bg-red-100"><LogOut className="size-3.5" /> Log out</MenuItem></div>

      </MenuPopup>

    </Menu>

  </div>);

}



export function TopBar({ user, fx, refreshing, coins, onAddSymbol, onRefresh, onLogout }) {

  const [search, setSearch] = useState("");
  const [trendingOpen, setTrendingOpen] = useState(false);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const [trendingItems, setTrendingItems] = useState([]);
  const [trendingError, setTrendingError] = useState("");

  const query = search.trim().toLowerCase();

  const filtered = query ? coins.filter((coin) => coin.symbol.toLowerCase().includes(query) || coin.name.toLowerCase().includes(query)) : coins;

  useEffect(() => {
    if (!trendingOpen || trendingItems.length > 0)
      return;
    let alive = true;
    setTrendingLoading(true);
    setTrendingError("");
    getTrendingCoins()
      .then((payload) => {
        if (!alive)
          return;
        setTrendingItems((payload.items || []).slice(0, 10));
      })
      .catch((e) => {
        if (!alive)
          return;
        setTrendingError(e instanceof Error ? e.message : "Failed to load trending");
      })
      .finally(() => {
        if (alive)
          setTrendingLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [trendingOpen, trendingItems.length]);

  return (<div className="relative z-[500] flex h-14 shrink-0 items-center gap-3.5 border-b border-zinc-200 bg-white px-5">

    <div className="flex items-center gap-2.5">

      <div className="flex size-7 items-center justify-center rounded-[7px] bg-zinc-900 font-mono text-[13px] font-semibold text-white">S</div>

      <div className="text-sm font-semibold tracking-tight">Straits Digital</div>

      <div className="rounded-lg px-2 py-1 text-sm font-medium text-zinc-400">/ Crypto</div>

    </div>

    <div className="flex-1" />

    <button type="button" aria-label="Refresh crypto market data" title="Refresh crypto prices and related data" disabled={refreshing} onClick={onRefresh} className="flex size-8 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"><RefreshCw className={`size-3.5 ${refreshing ? "animate-spin" : ""}`} /></button>

    <Menu onOpenChange={setTrendingOpen}>

      <MenuTrigger render={<Button variant="outline" className="px-3.5 py-[7px]">Trending</Button>} />

      <MenuPopup align="end" className="w-[320px]">

        <div className="px-2 pb-1 pt-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-zinc-400">Top 10 · CoinGecko</div>

        <div className="max-h-[340px] overflow-y-auto">

          {trendingLoading && <div className="p-3 text-center text-xs text-zinc-400">Loading trending coins…</div>}

          {!trendingLoading && trendingError && <div className="p-3 text-center text-xs text-red-700">{trendingError}</div>}

          {!trendingLoading && !trendingError && trendingItems.map((coin, index) => {
            const symbol = String(coin?.symbol || "").toUpperCase();
            const addable = Boolean(coin?.addable);
            const title = String(coin?.name || symbol || "Unknown");
            return (
              <MenuItem
                key={`${symbol}-${index}`}
                onClick={() => addable && onAddSymbol(symbol, title)}
                className={!addable ? "cursor-not-allowed opacity-55" : ""}
              >
                <span className="w-6 font-mono text-[11px] text-zinc-400">#{index + 1}</span>
                <span className="min-w-11 font-mono text-xs font-semibold">{symbol || "—"}</span>
                <span className="flex-1 truncate text-xs font-normal text-zinc-500">{title}</span>
                {!addable && <span className="font-mono text-[10px] text-zinc-400">N/A</span>}
              </MenuItem>
            );
          })}

          {!trendingLoading && !trendingError && trendingItems.length === 0 && (
            <div className="p-3 text-center text-xs text-zinc-400">No trending coins right now</div>
          )}

        </div>

      </MenuPopup>

    </Menu>

    <div className="rounded-full border border-zinc-200 bg-zinc-100 px-2.5 py-[5px] font-mono text-[11.5px] text-zinc-500">{fmtFxRate(fx.rate)} · {fx.source === "error" ? "unavailable" : "EODHD"}</div>

    <Menu onOpenChange={(open) => !open && setSearch("")}>

      <MenuTrigger render={<Button variant="outline" className="px-3.5 py-[7px]">+ Add crypto</Button>} />

      <MenuPopup align="end" className="w-[330px]">

        <div className="relative mb-1.5" onClick={(event) => event.stopPropagation()}>

          <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />

          <input autoFocus type="search" value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.stopPropagation()} placeholder="Search symbol or coin" aria-label="Search cryptocurrencies" className="w-full rounded-lg border border-zinc-200 bg-zinc-50 py-2 pl-8 pr-2.5 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-zinc-400 focus:bg-white" />

        </div>

        <div className="max-h-[340px] overflow-y-auto">

          {filtered.map((coin) => (<MenuItem key={coin.symbol} onClick={() => onAddSymbol(coin.symbol)}><span className="min-w-11 font-mono text-xs font-semibold">{coin.symbol}</span><span className="flex-1 truncate text-xs font-normal text-zinc-500">{coin.name}</span></MenuItem>))}

          {filtered.length === 0 && <div className="p-3 text-center text-xs text-zinc-400">No crypto assets match your search</div>}

        </div>

      </MenuPopup>

    </Menu>

    <ProfileMenu user={user} onLogout={onLogout} />

  </div>);

}

