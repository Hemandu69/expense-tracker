# Small Store Expense Tracker — Requirements

## 1. Project Overview

A full-stack expense and small-business finance application starting with a small retail store as the primary use case.

The project begins with expense tracking but now includes the previously planned future scope **except receipt attachment/OCR**. The application will be developed as a complete frontend + backend system, with both sides implemented in parallel and delivered through a CI/CD pipeline.

The architecture should remain simple enough for a small store while being structured so the product can grow without a major rewrite.

## 2. Goals

- Record and manage store expenses.
- Track revenue and calculate basic profit/loss.
- Organize spending by category, supplier and payment method.
- Support recurring expenses and budgets.
- Provide useful dashboards, reports and analytics.
- Support exports to CSV, Excel and PDF.
- Support inventory-related integration.
- Support supplier-linked expenses.
- Support multiple user accounts.
- Persist data in a cloud-backed environment.
- Provide backup and restore capabilities.
- Automate testing, validation and deployment through CI/CD.
- Keep receipt attachment and OCR explicitly out of scope.

## 3. Target Users

### Primary User
Small-store owner or manager.

### Secondary User
Store staff with an authorized account.

## 4. Product Scope

### 4.1 Expense Management

Users must be able to:

- Add expenses.
- View expenses.
- Edit expenses.
- Delete expenses.
- View expense details.
- Search and filter expenses.

Each expense should support:

- Expense ID
- Date
- Amount
- Category
- Payment method
- Description
- Notes
- Supplier (when applicable)
- Created timestamp
- Updated timestamp

### 4.2 Expense Categories

Default categories should include:

- Inventory / Stock
- Rent
- Electricity
- Water
- Internet / Phone
- Salaries / Wages
- Transport
- Repairs & Maintenance
- Packaging
- Marketing
- Office Supplies
- Miscellaneous

Categories should be configurable.

### 4.3 Payment Methods

Default methods:

- Cash
- UPI
- Debit Card
- Credit Card
- Bank Transfer
- Other

Payment methods should be configurable.

## 5. Expanded Business Features

### 5.1 Recurring Expenses

Users can define recurring expenses with:

- Amount
- Category
- Payment method
- Frequency
- Start date
- Optional end date
- Description

The system should generate expense records according to the configured schedule.

### 5.2 Budgets

Users can configure budgets by:

- Category
- Time period
- Spending limit
- Alert threshold

The system should indicate when spending approaches or exceeds the configured limit.

### 5.3 Revenue

To support profit/loss, the application should support basic revenue recording.

A revenue record should include:

- ID
- Date
- Amount
- Source/category
- Description
- Notes
- Created timestamp
- Updated timestamp

### 5.4 Profit & Loss

The system should provide:

**Profit/Loss = Revenue - Expenses**

Users should be able to review this by selected time periods.

### 5.5 Supplier Management

Users should be able to:

- Add suppliers.
- Edit suppliers.
- Deactivate suppliers.
- Associate expenses with suppliers.
- Review supplier-related spending.

### 5.6 Inventory Integration

The first integration should remain basic.

It should allow relevant stock/inventory information to connect with expense records without turning this project into a full warehouse-management system.

### 5.7 Multi-User Accounts

The system should support multiple authorized users.

Minimum account concepts:

- User ID
- Name
- Email/username
- Password/authentication credential
- Active/inactive status
- Created timestamp

Authentication and authorization must be handled on the backend.

### 5.8 Cloud Synchronization

Application data should be persisted in a backend/cloud environment so authorized users can access current data across supported devices.

## 6. Dashboard & Analytics

The dashboard should provide:

- Total expenses.
- Today's expenses.
- Current month's expenses.
- Total revenue.
- Current profit/loss.
- Number of expenses.
- Highest expense.
- Spending by category.
- Spending by payment method.
- Spending by supplier.
- Budget status.
- Recent expenses/revenue.
- Useful spending trends.

Advanced analytics should include practical time-based and category-based comparisons while remaining understandable to a small-store owner.

## 7. Search & Filters

Expense and financial records should support:

- Date range.
- Category.
- Payment method.
- Supplier.
- Amount range.
- Text search.
- Revenue/expense type where applicable.

## 8. Reports & Export

The system should support:

- Daily expense report.
- Monthly expense report.
- Category-wise report.
- Payment-method report.
- Supplier spending report.
- Revenue report.
- Profit/loss report.
- Budget report.
- CSV export.
- Excel export.
- PDF export.

Exports should respect the active filters/time period where applicable.

## 9. Backup & Restore

The application should provide a reliable mechanism to:

- Create a backup.
- Store backup data safely.
- Restore from a valid backup.
- Validate backup data before restoration.
- Avoid accidental data loss during restore operations.

## 10. Validation

### Expense

- Date is required.
- Amount is required.
- Amount must be numeric.
- Amount must be greater than zero.
- Category is required.
- Payment method is required.
- Supplier is optional.

### Revenue

- Date is required.
- Amount is required.
- Amount must be greater than zero.

### General

- Invalid records cannot be saved.
- Delete operations require confirmation.
- Backend validation must not rely solely on frontend validation.
- API inputs must be validated before persistence.

## 11. Frontend + Backend Development Strategy

The project will be developed **full-stack from the beginning**.

For each major feature:

1. Define the data/API contract.
2. Implement backend model/service/controller logic.
3. Implement validation.
4. Implement frontend UI.
5. Connect frontend to the real backend API.
6. Test the complete flow.
7. Run CI checks.
8. Merge/deploy through the pipeline.

The core product should not be developed as a frontend-only prototype with the backend postponed until the end.

## 12. Backend Requirements

The backend should provide:

- REST/appropriate API endpoints.
- Request validation.
- Business logic.
- Persistent data storage.
- Authentication.
- Authorization.
- Error handling.
- Logging where appropriate.
- Data aggregation for dashboards/reports.
- Export generation.
- Backup/restore services.

Business logic should remain outside UI components.

## 13. Frontend Requirements

The frontend should provide:

- Dashboard.
- Expense management.
- Revenue management.
- Recurring expenses.
- Budgets.
- Suppliers.
- Inventory integration views.
- Reports and analytics.
- Export controls.
- User/account screens.
- Settings.
- Clear loading/error/empty states.
- Responsive desktop/tablet usability.

## 14. CI/CD Requirements

The project must include a CI/CD pipeline.

### CI

On pushes and pull requests, the pipeline should run appropriate checks such as:

- Dependency installation.
- Linting.
- Type checking.
- Unit tests.
- Integration/API tests where available.
- Frontend build.
- Backend build.
- Other project-specific validation.

A failing check should fail the pipeline.

### CD

Validated changes should be deployable automatically through the configured deployment environment.

The pipeline should:

- Build the application.
- Use environment-specific configuration.
- Keep secrets out of source control.
- Deploy only after required checks pass.
- Provide enough visibility to diagnose failed deployments.

## 15. Security Requirements

- Authentication handled securely.
- Authorization enforced on the backend.
- Passwords must never be stored in plaintext.
- Secrets must use environment/secret configuration.
- Frontend code must not contain private credentials.
- APIs must validate and authorize requests.
- Sensitive operations should be protected.
- Production configuration must be separated from development configuration.

## 16. Data Model — Initial Concepts

### Expense

- `id`
- `date`
- `amount`
- `categoryId`
- `paymentMethodId`
- `supplierId`
- `description`
- `notes`
- `createdAt`
- `updatedAt`

### Revenue

- `id`
- `date`
- `amount`
- `category/source`
- `description`
- `notes`
- `createdAt`
- `updatedAt`

### Category

- `id`
- `name`
- `isActive`
- `createdAt`

### Payment Method

- `id`
- `name`
- `isActive`
- `createdAt`

### Supplier

- `id`
- `name`
- `contact information`
- `isActive`
- `createdAt`

### User

- `id`
- `name`
- `email/username`
- `authentication data`
- `isActive`
- `createdAt`

### Budget

- `id`
- `categoryId`
- `period`
- `limit`
- `alertThreshold`
- `createdAt`
- `updatedAt`

### Recurring Expense

- `id`
- `amount`
- `categoryId`
- `paymentMethodId`
- `frequency`
- `startDate`
- `endDate`
- `isActive`
- `createdAt`
- `updatedAt`

Inventory-related models can be introduced as the integration is implemented.

## 17. Initial Screens

1. Dashboard
2. Expenses
3. Add/Edit Expense
4. Revenue
5. Recurring Expenses
6. Budgets
7. Suppliers
8. Inventory Integration
9. Reports & Analytics
10. Export
11. Users / Account
12. Settings
13. Backup & Restore

## 18. Explicitly Out of Scope

### Receipt Attachment / OCR

Receipt image/file attachment and OCR are **not required** for this project.

Do not make receipt uploading, image storage, OCR processing, or receipt scanning a dependency of the expense workflow.

## 19. Development Phases

### Phase 1 — Foundation

- Repository/project setup.
- Frontend setup.
- Backend setup.
- Database/persistence setup.
- Environment configuration.
- API foundation.
- CI pipeline foundation.
- Initial deployment setup.

### Phase 2 — Core Financial Data

Build frontend and backend together:

- Expense CRUD.
- Revenue CRUD.
- Categories.
- Payment methods.
- Persistent storage.
- Validation.

### Phase 3 — Users & Security

- Authentication.
- User accounts.
- Authorization.
- Secure configuration.

### Phase 4 — Business Features

- Recurring expenses.
- Budgets.
- Budget alerts.
- Suppliers.
- Basic inventory integration.

### Phase 5 — Dashboard & Reporting

- Expense dashboard.
- Revenue dashboard.
- Profit/loss.
- Category/payment/supplier breakdowns.
- Trends.
- Advanced analytics.

### Phase 6 — Export & Data Operations

- CSV export.
- Excel export.
- PDF export.
- Backup.
- Restore.
- Data validation around restore.

### Phase 7 — CI/CD & Production Hardening

- Full CI checks.
- Automated builds.
- Deployment automation.
- Environment separation.
- Error handling.
- Logging.
- Performance and security review.

### Phase 8 — Testing & Polish

- Unit tests.
- API/integration tests.
- Frontend tests.
- End-to-end critical workflows.
- Responsive UI testing.
- Edge-case validation.
- Production readiness review.

## 20. Acceptance Criteria

The product is considered ready when:

- A user can create, edit, view and delete expenses.
- Expenses persist reliably.
- Revenue can be recorded and reported.
- Profit/loss is calculated correctly.
- Categories, payment methods and suppliers work correctly.
- Recurring expenses generate records according to configuration.
- Budgets and alerts work correctly.
- Inventory integration supports the agreed basic workflows.
- Multiple authorized users can use the system securely.
- Dashboard totals reconcile with underlying records.
- Reports and analytics reconcile with source data.
- CSV, Excel and PDF exports work correctly.
- Backup and restore work with valid backup data.
- Cloud-backed data remains available to authorized users.
- Backend validation protects data integrity.
- CI runs required checks automatically.
- Deployment occurs only after required validation passes.
- Receipt attachment/OCR is not required anywhere in the workflow.

## 21. Core Product Principle

The product should remain **small-store friendly** even as functionality expands.

The guiding workflow is:

**Record → Organize → Analyze → Act**

The system should provide powerful capabilities without making everyday expense entry unnecessarily complicated.
