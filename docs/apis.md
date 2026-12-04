Dashboard metrics — /api/dashboard

GET  /api/dashboard/pending-authorisation-count
GET  /api/dashboard/active-branches-count
GET  /api/dashboard/customer-type-split
GET  /api/dashboard/accounts-opened-count
Customers — admin actions & lists — /api/customers

GET  /api/customers/export-csv
GET  /api/customers/approved-registrations
GET  /api/customers/rejected-registrations
POST /api/customers/{customerId}/restrict
POST /api/customers/{customerId}/unrestrict
POST /api/customers/{customerId}/block
POST /api/customers/{customerId}/unblock
POST /api/customers/{customerId}/lien
POST /api/customers/{customerId}/lien/release
Branch performance — /api/Branches

GET  /api/Branches/performance
GET  /api/Branches/summary
Product stats — /api/ProductStats

GET  /api/ProductStats/summary
GET  /api/ProductStats/auto-debit
Deposit maker-checker — /api/FieldAgents

POST /api/FieldAgents/initiate-deposit
POST /api/FieldAgents/approve-deposit
PUT  /api/FieldAgents/reject-deposit
GET  /api/FieldAgents/GetPendingDepositRequests
GET  /api/FieldAgents/approvedDepositRequests