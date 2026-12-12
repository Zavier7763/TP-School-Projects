"""CoinGecko crypto helpers split by URI purpose."""

from ..config import Config
from .http import cached_fetch, get_json

BASE = "https://api.coingecko.com/api/v3"

COINS = (
	("BTC", "bitcoin"),
	("ETH", "ethereum"),
	("XRP", "ripple"),
	("SOL", "solana"),
	("BNB", "binancecoin"),
	("DOGE", "dogecoin"),
	("ADA", "cardano"),
	("TRX", "tron"),
	("AVAX", "avalanche-2"),
	("LINK", "chainlink"),
	("DOT", "polkadot"),
	("LTC", "litecoin"),
	("BCH", "bitcoin-cash"),
	("XLM", "stellar"),
	("ATOM", "cosmos"),
	("NEAR", "near"),
	("APT", "aptos"),
	("ARB", "arbitrum"),
	("OP", "optimism"),
	("FIL", "filecoin"),
	("ALGO", "algorand"),
	("ETC", "ethereum-classic"),
	("UNI", "uniswap"),
	("AAVE", "aave"),
	("MKR", "maker"),
	("SUI", "sui"),
	("ICP", "internet-computer"),
	("HBAR", "hedera-hashgraph"),
	("VET", "vechain"),
	("MATIC", "matic-network"),
	("PEPE", "pepe"),
	("SHIB", "shiba-inu"),
)
COINS_BY_SYMBOL = dict(COINS)


def _empty_fundamentals(symbol: str):
	return {
		"symbol": symbol,
		"name": symbol,
		"description": None,
		"type": "coin",
		"currency": "SGD",
		"market_cap": None,
		"raw": {},
	}


def _normalize_symbols(symbols):
	if not symbols:
		return [symbol for symbol, _ in COINS]
	seen = set()
	selected = []
	for raw in symbols:
		symbol = str(raw or "").strip().upper()
		if not symbol or symbol in seen or not symbol.isalnum() or len(symbol) < 2 or len(symbol) > 15:
			continue
		seen.add(symbol)
		selected.append(symbol)
	return selected


def _resolve_coin_id(symbol: str, force: bool = False):
	known = COINS_BY_SYMBOL.get(symbol)
	if known:
		return known

	def live():
		headers = {}
		if Config.COINGECKO_API_KEY:
			headers["x-cg-demo-api-key"] = Config.COINGECKO_API_KEY

		payload = get_json(
			f"{BASE}/search", # not counted under the 10 URIS
			params={"query": symbol},
			headers=headers or None,
		)
		coins = payload.get("coins") if isinstance(payload, dict) else []
		for coin in coins:
			coin_symbol = str(coin.get("symbol") or "").upper().strip()
			coin_id = str(coin.get("id") or "").strip()
			if coin_symbol == symbol and coin_id:
				return {"coin_id": coin_id}
		if coins:
			coin_id = str((coins[0] or {}).get("id") or "").strip()
			if coin_id:
				return {"coin_id": coin_id}
		return {"coin_id": ""}

	resolved, _source = cached_fetch(
		f"coingecko:resolveid:{symbol}",
		24 * 3600,
		live,
		lambda: {"coin_id": ""},
		force=force,
	)
	return str((resolved or {}).get("coin_id") or "").strip() or None


def fundamentals(symbol: str, coin_id: str, force: bool = False):
	"""URI: GET /coins/{id} — coin detail payload."""

	def live():
		headers = {}
		if Config.COINGECKO_API_KEY:
			headers["x-cg-demo-api-key"] = Config.COINGECKO_API_KEY

		payload = get_json(
			f"{BASE}/coins/{coin_id}",
			params={
				"localization": "false",
				"tickers": "false",
				"market_data": "true",
				"community_data": "false",
				"developer_data": "false",
				"sparkline": "false",
			},
			headers=headers or None,
		)
		if not isinstance(payload, dict) or not payload:
			raise ValueError("empty coingecko coin detail")

		market_data = payload.get("market_data") or {}
		market_cap = (market_data.get("market_cap") or {}).get("sgd")
		if market_cap is None:
			market_cap = (market_data.get("market_cap") or {}).get("usd")

		return {
			"symbol": symbol,
			"name": payload.get("name") or symbol,
			"description": (payload.get("description") or {}).get("en") or None,
			"type": "coin",
			"currency": "SGD",
			"market_cap": market_cap,
			"raw": payload,
		}

	return cached_fetch(
		f"coingecko:fundamentals:{symbol}",
		24 * 3600,
		live,
		lambda: _empty_fundamentals(symbol),
		force=force,
	)


def quote(symbol: str, coin_id: str, force: bool = False):
	"""URI: GET /coins/{id} — quote fields from market_data."""

	def live():
		headers = {}
		if Config.COINGECKO_API_KEY:
			headers["x-cg-demo-api-key"] = Config.COINGECKO_API_KEY

		payload = get_json(
			f"{BASE}/coins/{coin_id}",
			params={
				"localization": "false",
				"tickers": "false",
				"market_data": "true",
				"community_data": "false",
				"developer_data": "false",
				"sparkline": "false",
			},
			headers=headers or None,
		)
		if not isinstance(payload, dict) or not payload:
			raise ValueError("empty coingecko quote")

		market = payload.get("market_data") or {}
		current = market.get("current_price") or {}
		price = current.get("usd")
		if price is None:
			raise ValueError("empty coingecko quote")

		return {
			"symbol": symbol,
			"price": float(price),
			"change_pct": float(market.get("price_change_percentage_24h") or 0.0),
			"open": None,
			"high": (market.get("high_24h") or {}).get("usd"),
			"low": (market.get("low_24h") or {}).get("usd"),
			"volume": (market.get("total_volume") or {}).get("usd"),
			"timestamp": payload.get("last_updated"),
			"raw": payload,
		}

	return cached_fetch(
		f"coingecko:quote:{symbol}",
		60,
		live,
		lambda: {"symbol": symbol, "price": None},
		force=force,
	)


def fundamentals_all(force: bool = False, symbols=None):
	"""Return CoinGecko-backed fundamentals for the requested symbol subset."""
	items = []
	for symbol in _normalize_symbols(symbols):
		coin_id = _resolve_coin_id(symbol, force=force)
		if not coin_id:
			items.append({**_empty_fundamentals(symbol), "source": "demo"})
			continue
		payload, source = fundamentals(symbol, coin_id, force=force)
		items.append({**payload, "source": source})
	return items


def quotes_all(force: bool = False, symbols=None):
	"""Return CoinGecko-backed quote fields for the requested symbol subset."""
	items = []
	for symbol in _normalize_symbols(symbols):
		coin_id = _resolve_coin_id(symbol, force=force)
		if not coin_id:
			items.append({"symbol": symbol, "price": None, "source": "demo"})
			continue
		payload, source = quote(symbol, coin_id, force=force)
		items.append({**payload, "source": source})
	return items


def trending(limit: int = 10, force: bool = False):
	"""URI: GET /search/trending — top trending coins."""
	limit = max(1, min(int(limit or 10), 10))

	def live():
		headers = {}
		if Config.COINGECKO_API_KEY:
			headers["x-cg-demo-api-key"] = Config.COINGECKO_API_KEY

		payload = get_json(
			f"{BASE}/search/trending",
			headers=headers or None,
		)
		coins = payload.get("coins") if isinstance(payload, dict) else []
		items = []
		for row in coins[:limit]:
			item = row.get("item") if isinstance(row, dict) else {}
			symbol = str(item.get("symbol") or "").upper().strip()
			if not symbol:
				continue
			items.append({
				"symbol": symbol,
				"name": str(item.get("name") or symbol).strip() or symbol,
				"rank": item.get("market_cap_rank"),
				"score": item.get("score"),
				"addable": symbol.isalnum() and 2 <= len(symbol) <= 15,
			})
		return {"items": items}

	return cached_fetch(
		"coingecko:trending:top10",
		5 * 60,
		live,
		lambda: {"items": []},
		force=force,
	)
