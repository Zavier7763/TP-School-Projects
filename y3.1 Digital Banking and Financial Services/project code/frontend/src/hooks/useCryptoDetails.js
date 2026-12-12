import { useEffect, useMemo, useRef, useState } from "react";
import { cryptoApi } from "@/lib/cryptoApi";
import { mapCandles } from "@/lib/cryptoFormat";

export function useCryptoDetails(symbol, coin, activeTab) {
    const [tab, setTab] = useState("overview");
    const [loading, setLoading] = useState(false);
    const [newsLoading, setNewsLoading] = useState(false);
    const [loadedSymbol, setLoadedSymbol] = useState(null);
    const [eod, setEod] = useState(null);
    const [fund, setFund] = useState(null);
    const [news, setNews] = useState(null);
    const [newsError, setNewsError] = useState("");
    const [error, setError] = useState("");
    const inFlightSymbol = useRef(null);
    const currentTab = activeTab ?? tab;

    useEffect(() => {
        if (!symbol)
            return;
        if (loadedSymbol === symbol || inFlightSymbol.current === symbol)
            return;
        inFlightSymbol.current = symbol;
        let alive = true;

        (async () => {
            setLoading(true);
            setError("");
            setNews(null);
            setNewsError("");
            try {
                // Keep the initial mount light: prices are handled elsewhere,
                // and chart/data/news are loaded on-demand by tab.
                if (!alive)
                    return;
                setLoadedSymbol(symbol);
            }
            catch (e) {
                if (alive)
                    setError(e instanceof Error ? e.message : "Failed to load crypto details");
            }
            finally {
                if (alive)
                    setLoading(false);
                if (inFlightSymbol.current === symbol)
                    inFlightSymbol.current = null;
            }
        })();

        return () => {
            alive = false;
        };
    }, [symbol, loadedSymbol]);

    useEffect(() => {
        if (!symbol || currentTab !== "overview" || fund !== null)
            return;
        let alive = true;
        setLoading(true);
        cryptoApi.fundamentals([symbol])
            .then((res) => {
                if (!alive)
                    return;
                const next = (res.items ?? [])[0] ?? null;
                setFund(next);
            })
            .catch((e) => {
                if (!alive)
                    return;
                setFund(null);
            })
            .finally(() => {
                if (alive)
                    setLoading(false);
            });
        return () => {
            alive = false;
        };
    }, [symbol, currentTab, fund]);

    useEffect(() => {
        if (!symbol || currentTab !== "chart" || eod !== null)
            return;
        let alive = true;
        setLoading(true);
        cryptoApi.eod([symbol])
            .then((res) => {
                if (!alive)
                    return;
                const next = (res.items ?? [])[0] ?? null;
                setEod(next);
            })
            .catch((e) => {
                if (!alive)
                    return;
                setEod(null);
            })
            .finally(() => {
                if (alive)
                    setLoading(false);
            });
        return () => {
            alive = false;
        };
    }, [symbol, currentTab, eod]);

    useEffect(() => {
        if (!symbol || currentTab !== "news" || news !== null)
            return;
        let alive = true;
        setNewsLoading(true);
        setNewsError("");
        cryptoApi.news(symbol)
            .then((res) => {
                if (!alive)
                    return;
                const items = res.items ?? [];
                setNews(items);
            })
            .catch((e) => {
                if (!alive)
                    return;
                setNews([]);
                const message = e instanceof Error ? e.message : String(e);
                setNewsError(message);
            })
            .finally(() => {
                if (alive)
                    setNewsLoading(false);
            });
        return () => {
            alive = false;
        };
    }, [symbol, currentTab, news]);

    const eodCandles = useMemo(() => mapCandles(eod?.points), [eod]);
    const candles = eodCandles;
    const spark = useMemo(() => [], []);

    const metrics = useMemo(() => {
        if (!fund)
            return [];
        return [
            ["Name", fund.name ?? coin?.name ?? symbol],
            ["Type", fund.type ?? "—"],
            ["Currency", fund.currency ?? "—"],
            ["Market cap", fund.market_cap ? `$${Number(fund.market_cap).toLocaleString()}` : "—"],
            ["Symbol", fund.symbol ?? symbol],
        ];
    }, [fund, coin?.name, symbol]);

    return {
        tab,
        setTab,
        loading,
        newsLoading,
        loadedSymbol,
        eod,
        fund,
        news,
        newsError,
        candles,
        spark,
        metrics,
        error,
    };
}
