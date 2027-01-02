# vue-vite-admin-starter

Vue + Vite admin starter for the `go-lang-starter` suite.

## UI components

Before building a button, input, dialog or table, pick one from [docs/ui-components.md](docs/ui-components.md).
The running app shows all of them at `/ui-components`.

## Optional modules

The API turns these on with `MODULES_ENABLED`, then migrate must run again. While a module is off, the API
answers 404 for its routes and nobody holds its permissions, so the menu and page stay hidden.

| Module | Page |
| --- | --- |
| `api_keys` | `/api-keys` |
| `feature_flags` | `/feature-flags` |
