export const CRYPTO_REFRESH_EVENT = "crypto:refresh";
export const CRYPTO_ADD_EVENT = "crypto:add";

export function requestCryptoRefresh() {
    window.dispatchEvent(new CustomEvent(CRYPTO_REFRESH_EVENT));
}

export function requestCryptoAddSymbol(symbol, name) {
    const sym = String(symbol || "").toUpperCase().trim();
    if (!sym)
        return;
    const displayName = String(name || "").trim();
    window.dispatchEvent(new CustomEvent(CRYPTO_ADD_EVENT, {
        detail: { symbol: sym, name: displayName || sym },
    }));
}
