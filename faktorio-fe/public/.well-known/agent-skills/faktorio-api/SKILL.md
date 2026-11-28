---
name: faktorio-api
description: Authenticate to the Faktorio Public API and work with issued and received invoices using its OpenAPI schema.
---

# Faktorio Public API

1. Read the [Swagger documentation](https://api.faktorio.cz/swagger) or the [OpenAPI schema](https://api.faktorio.cz/swagger/json) for current routes, filters, and request fields.
2. Sign in to Faktorio and generate a token under [Settings](https://faktorio.cz/settings) → API tokeny. Keep the token in your secret store or local `FAKTORIO_API_KEY` environment variable.
3. Send the token in the `X-API-KEY` request header to `https://api.faktorio.cz`.

List up to ten issued invoices with `GET /invoices?limit=10`.

```sh
curl --fail-with-body 'https://api.faktorio.cz/invoices?limit=10' \
  --header "X-API-KEY: $FAKTORIO_API_KEY"
```

Use `GET /invoices/{id}` to retrieve a specific issued invoice and its line items. Use `GET /received-invoices` for incoming invoices. For creation and updates, follow the request schemas for the specific operation in OpenAPI.

If the API returns `401`, check that the request includes `X-API-KEY`. If it returns `403`, check that the token is still valid in Faktorio settings.
