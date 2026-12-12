import { useCallback, useEffect, useState } from "react";
import { LoginScreen } from "@/components/LoginScreen";
import { TopBar } from "@/components/TopBar";
import { CryptoPage } from "@/CryptoPage";
import { COINS } from "@/lib/constants";
import { requestCryptoAddSymbol, requestCryptoRefresh } from "@/lib/topbarRefresh";
import { api } from "@/lib/api";
import { isValidFxRate } from "@/lib/format";

const AUTH_BASE = "/api/auth";

export default function App() {
  const [me, setMe] = useState(null);
  const [fx, setFx] = useState({ rate: null, source: "loading", provider: "" });
  const [topbarCoins, setTopbarCoins] = useState(COINS);
  const [refreshing, setRefreshing] = useState(false);
  const authed = !!me?.authenticated;

  const refreshTopbarCoins = useCallback(async () => {
    try {
      const payload = await api.get("/api/crypto/holdings");
      const holdings = Array.isArray(payload?.holdings) ? payload.holdings : [];
      const bySymbol = new Map(COINS.map((coin) => [coin.symbol, coin]));
      for (const row of holdings) {
        const symbol = String(row?.symbol ?? "").toUpperCase().trim();
        if (!symbol || bySymbol.has(symbol))
          continue;
        bySymbol.set(symbol, { symbol, name: symbol });
      }
      setTopbarCoins(Array.from(bySymbol.values()));
    } catch {
      setTopbarCoins(COINS);
    }
  }, []);

  const refreshFx = useCallback(async () => {
    try {
      const payload = await api.get("/api/crypto/fx");
      const rate = Number(payload?.rate);
      if (!isValidFxRate(rate)) {
        throw new Error("Invalid FX rate");
      }
      setFx({
        rate,
        source: String(payload?.source ?? "live"),
        provider: String(payload?.provider ?? "EODHD Forex"),
      });
    } catch {
      setFx({ rate: null, source: "error", provider: "" });
    }
  }, []);

  useEffect(() => {
    api.get(`${AUTH_BASE}/me`).then(setMe).catch(() => setMe({ authenticated: false, paypal_configured: false }));
  }, []);

  useEffect(() => {
    if (!authed)
      return;
    refreshFx();
    refreshTopbarCoins();
  }, [authed, refreshFx, refreshTopbarCoins]);

  const logout = useCallback(async () => {
    await api.post(`${AUTH_BASE}/logout`).catch(() => { });
    setMe((current) => current ? { ...current, authenticated: false, user: undefined } : current);
    setTopbarCoins(COINS);
  }, []);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    requestCryptoRefresh();
    await Promise.all([refreshFx(), refreshTopbarCoins()]);
    window.setTimeout(() => setRefreshing(false), 350);
  }, [refreshFx, refreshTopbarCoins]);

  if (!me) {
    return <div className="flex h-full items-center justify-center font-mono text-xs text-zinc-400">Connecting...</div>;
  }
  if (!authed || !me.user) {
    return <LoginScreen paypalConfigured={me.paypal_configured} onDemoLogin={(user) => setMe({ authenticated: true, paypal_configured: me.paypal_configured, user })} />;
  }

  return (<div className="flex h-screen flex-col overflow-hidden bg-zinc-50">
    <TopBar
      user={me.user}
      fx={fx}
      refreshing={refreshing}
      coins={topbarCoins}
      onAddSymbol={requestCryptoAddSymbol}
      onRefresh={refresh}
      onLogout={logout}
    />
    <CryptoPage />
  </div>);
}
