"""Helpers for fetching Crypto data providers without local or remote caching."""
import requests

TIMEOUT = 8


def cached_fetch(key: str, max_age_s: int, fetch_live, demo, force: bool = False):
    del key, max_age_s, force
    try:
        data = fetch_live()
        if data is not None:
            return data, "live"
    except (requests.RequestException, ValueError, KeyError):
        pass
    return demo(), "demo"


def get_json(url: str, params: dict | None = None, headers: dict | None = None):
    response = requests.get(url, params=params, headers=headers, timeout=TIMEOUT)
    response.raise_for_status()
    return response.json()
