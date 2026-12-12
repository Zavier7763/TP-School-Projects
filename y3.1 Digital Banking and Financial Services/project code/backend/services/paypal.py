"""PayPal helpers for Zavier's crypto feature routes."""

import time

import requests

from ..config import Config

_TOKEN_VALUE = None
_TOKEN_EXPIRY = 0


def configured() -> bool:
	return bool(Config.PAYPAL_CLIENT_ID and Config.PAYPAL_CLIENT_SECRET)


def _raise_http_error(prefix: str, exc: requests.HTTPError):
	response = exc.response
	if response is not None:
		try:
			detail = response.json()
		except ValueError:
			detail = response.text
		raise RuntimeError(f"{prefix} ({response.status_code}): {detail}") from exc
	raise exc


def _access_token() -> str:
	global _TOKEN_VALUE, _TOKEN_EXPIRY

	if not configured():
		raise RuntimeError("PayPal credentials are not configured")

	now = int(time.time())
	if _TOKEN_VALUE and now < _TOKEN_EXPIRY - 30:
		return _TOKEN_VALUE

	try:
		response = requests.post(
			f"{Config.PAYPAL_BASE}/v1/oauth2/token",
			auth=(Config.PAYPAL_CLIENT_ID, Config.PAYPAL_CLIENT_SECRET),
			headers={"Accept": "application/json", "Accept-Language": "en_US"},
			data={"grant_type": "client_credentials"},
			timeout=20,
		)
		response.raise_for_status()
	except requests.HTTPError as exc:
		_raise_http_error("paypal auth error", exc)

	payload = response.json()
	token = payload.get("access_token", "")
	expires_in = int(payload.get("expires_in", 300))
	if not token:
		raise RuntimeError("paypal auth error: missing access token")

	_TOKEN_VALUE = token
	_TOKEN_EXPIRY = now + expires_in
	return token


def _paypal_request(method: str, path: str, *, params=None, json_body=None, bearer=None) -> dict:
	headers = {"Content-Type": "application/json"}
	token = bearer or _access_token()
	headers["Authorization"] = f"Bearer {token}"

	try:
		response = requests.request(
			method,
			f"{Config.PAYPAL_BASE}{path}",
			params=params,
			json=json_body,
			headers=headers,
			timeout=20,
		)
		response.raise_for_status()
	except requests.HTTPError as exc:
		_raise_http_error("paypal upstream error", exc)

	return response.json()


def create_order(
	*,
	amount_sgd: str,
	symbol: str,
	shares: float,
	price_usd: float,
	fx_rate: float,
	return_url: str,
	cancel_url: str,
	shipping_address: dict | None = None,
	recipient_name: str | None = None,
) -> dict:
	qty_label = f"{shares:.6f}".rstrip("0").rstrip(".")
	name = f"Bought {qty_label} {symbol}"
	description = f"For S${amount_sgd} at USD{price_usd:.4f}, FX{fx_rate:.4f}"
	purchase_unit = {
		"amount": {
			"currency_code": "SGD",
			"value": amount_sgd,
			"breakdown": {
				"item_total": {
					"currency_code": "SGD",
					"value": amount_sgd,
				},
			},
		},
		"description": description,
		"items": [{
			"name": name,
			"description": description,
			"sku": f"{symbol}-SGD",
			"category": "DIGITAL_GOODS",
			"quantity": "1",
			"unit_amount": {
				"currency_code": "SGD",
				"value": amount_sgd,
			},
		}],
	}
	shipping_preference = "GET_FROM_FILE"
	if shipping_address:
		country = str(shipping_address.get("country") or "").strip().upper()
		address = {
			"address_line_1": str(shipping_address.get("street_address") or "").strip(),
			"admin_area_2": str(shipping_address.get("locality") or "").strip(),
			"admin_area_1": str(shipping_address.get("region") or "").strip(),
			"postal_code": str(shipping_address.get("postal_code") or "").strip(),
			"country_code": country,
		}
		address = {key: value for key, value in address.items() if value}
		if address.get("country_code") and address.get("address_line_1"):
			purchase_unit["shipping"] = {
				"name": {
					"full_name": str(recipient_name or "PayPal User").strip() or "PayPal User",
				},
				"address": address,
			}
			shipping_preference = "SET_PROVIDED_ADDRESS"
	payload = _paypal_request(
		"POST",
		"/v2/checkout/orders",
		json_body={
			"intent": "CAPTURE",
			"purchase_units": [purchase_unit],
			"application_context": {
				"brand_name": "Straits Digital Bank",
				"return_url": return_url,
				"cancel_url": cancel_url,
				"shipping_preference": shipping_preference,
				"user_action": "PAY_NOW",
			},
		},
	)
	approve = ""
	for link in payload.get("links", []):
		if link.get("rel") == "approve":
			approve = link.get("href", "")
			break

	return {
		"id": payload.get("id", ""),
		"status": payload.get("status", ""),
		"approve_url": approve,
		"raw": payload,
	}


def capture_order(order_id: str) -> dict:
	order_id = (order_id or "").strip()
	if not order_id:
		raise ValueError("missing order id")
	return _paypal_request("POST", f"/v2/checkout/orders/{order_id}/capture", json_body={})


def create_payout(*, sender_batch_id: str, receiver_email: str, amount_sgd: str, note: str) -> dict:
	receiver = (receiver_email or "").strip()
	if not receiver:
		raise ValueError("missing payout receiver email")
	payload = _paypal_request(
		"POST",
		"/v1/payments/payouts",
		json_body={
			"sender_batch_header": {
				"sender_batch_id": sender_batch_id,
				"email_subject": "You received a payout",
				"email_message": note,
			},
			"items": [{
				"recipient_type": "EMAIL",
				"amount": {"value": amount_sgd, "currency": "SGD"},
				"receiver": receiver,
				"note": note,
				"sender_item_id": sender_batch_id,
			}],
		},
	)
	return {
		"batch_id": ((payload.get("batch_header") or {}).get("payout_batch_id", "")),
		"status": ((payload.get("batch_header") or {}).get("batch_status", "")),
		"raw": payload,
	}


def userinfo_strict(user_access_token: str) -> dict:
	"""URI: GET /v1/identity/openidconnect/userinfo?schema=openid"""
	token = (user_access_token or "").strip()
	if not token:
		raise ValueError("missing user access token")
	return _paypal_request(
		"GET",
		"/v1/identity/openidconnect/userinfo",
		params={"schema": "openid"},
		bearer=token,
	)


def get_reporting_balances_sgd(user_access_token: str) -> dict:
	"""URI: GET /v1/reporting/balances?currency_code=SGD"""
	token = (user_access_token or "").strip()
	if not token:
		raise ValueError("missing user access token")
	payload = _paypal_request(
		"GET",
		"/v1/reporting/balances",
		params={"currency_code": "SGD"},
		bearer=token,
	)
	balances = payload.get("balances") or []
	sgd_balance = None
	for balance in balances:
		currency = (balance.get("currency") or balance.get("currency_code") or "").upper()
		if currency == "SGD":
			sgd_balance = balance
			break
	if not sgd_balance:
		sgd_balance = {}
	return {
		"currency_code": "SGD",
		"available_balance": sgd_balance.get("available_balance") or {"currency_code": "SGD", "value": "0.00"},
		"raw": payload,
	}

