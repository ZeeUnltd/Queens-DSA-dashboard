# Customers module

The RM-only `/dashboard/customers` route uses the existing authenticated API client. DSAs are redirected to their dashboard, including on direct navigation.

## API behavior

- Summary: `GET /api/dashboard/customer-type-split`.
- Customer details currently display the selected table record directly while the detail endpoint returns HTTP 403. Opening the dialog does not call `/api/customers/{customerId}`. The API helper and tests are retained for re-enabling the request once access is resolved; the full response mapping still needs confirmation. Missing fields continue to display an em dash.
- All customers: `GET /api/customers`, with the supplied named filters and server pagination. Account-number search is exact to the backend filter; first/last name are available in the filter panel. Applying filters resets to page 1.
- Registrations: `GET /api/customers/approved-registrations` and `/rejected-registrations`, using `Keywords`, `PageNumber`, and `PageSize`. The adapter recognizes the documented `currentPage` pagination field. Nonempty registration row fields still need confirmation with an authorized account; the tested account received HTTP 403 for approved registrations.
- CSV: `GET /api/customers/export-csv` with applied filters, omitting pagination to request the filtered export. This follows the endpoint description; the backend determines the exported scope.
- Account actions use the numeric customer ID. Restrict/block send `{ reason }`; lien sends `{ reason, amount }`; unrestrict/unblock/lien release send no body. Success is shown only after `isSuccess: true`, and customer queries are invalidated. Actions are tested using mocks, not live customer mutations.

## Unavailable data and integration gaps

- The supplied summary does not include a restricted/blocked/lien count. Its card displays “Unavailable”.
- Customer rows do not supply restriction/lien flags. The status badge reports only the returned `isActive` value, without inferring those flags. All six actions remain explicit choices; the server validates applicability and permissions.
- Missing account types and product balances display an em dash. Products are listed only when the corresponding account numbers are returned in `details`.
- Direct tier upgrade/document upload is not wired: Swagger describes approvals of existing requests, which is a different workflow. The design's tier dialog is included with a clear unavailable message and disabled submission. No fake upgrade success is shown. A direct-upgrade endpoint, document contract, and eligibility rules are required to enable it.
- The listing follows Figma frame `5910:32443`, with registration tabs and additional API filters required by this task. The dialogs follow the supplied screenshots; the success artwork is the supplied SVG.

## Validation

Run `npm run build`, `npm run lint`, and `node --test tests/customers-api.test.mjs`. The API tests use Vite's existing TypeScript loader with mocked client methods and make no network requests. Browser checks cover 390px, 768px, and 1440px layouts, live summary/list loading, dialog keyboard focus, Escape dismissal, and the conditional lien amount input.
