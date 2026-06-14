# Credit Card Billing Cycle Refactoring - Progress Document

This document tracks the goals, requirements, decisions, database updates, UI modifications, and progress of the Credit Card and Bank Account refactoring phase.

---

## Goal

Enhance the credit card and bank account systems to support real-world billing mechanisms:
1. Transition credit cards from a fixed `due_day` to a dynamic `grace_period_days` calculation.
2. Evaluate and implement a billing cycle tracking system (`card_billing_cycles`).
3. Optimize Credit Card and Bank Account UIs for mobile-first layouts with premium visuals and correct information tracking (e.g., usable balance, utilization percentage).
4. Relocate detailed configurations to dedicated Account Detail Pages.

---

## Requirements

### 1. Credit Card Refactor
* Replace `due_day` with `grace_period_days` in the database schema, validations, forms, and calculators.
* Calculate `due_date` dynamically: `due_date = statement_date + grace_period_days`.
* Remove obsolete `due_day` references safely.

### 2. Billing Cycle System
* Implement a `card_billing_cycles` table to store statement history, opening/closing balances, payment status, and due dates.
* Support historical billing cycles and future statement generation.
* Update transactions to relate to/filter by active billing cycle.

### 3. Credit Card Card UI
* Display: Card Name, Bank Name, Current Outstanding, Credit Limit (optional), Utilization %, Calculated Due Date.
* Three-dot actions menu (View Details, Edit, Delete). No visible edit/delete icons on the card itself.
* Clicking the card should open current billing cycle transactions.

### 4. Billing Date Display
* Instead of showing "Billing Day: 10th", display meaningful statements like:
  * Current Statement Date: 10 Jun 2026
  * Next Statement Date: 10 Jul 2026

### 5. Bank Account Cards
* Display: Account Name, Bank Name, Masked Account Number, Current Balance, MAB, and Usable Balance.
* Formula: `usable_balance = current_balance - mab`.

### 6. Account Detail Pages
* **Bank Details Page**: Displays full account number, IFSC, Branch, MAB, Configuration, and full transaction history.
* **Credit Card Details Page**: Displays Billing Day, Grace Period, Credit Limit, Historical Billing Cycles, Utilization stats, and transactions.

### 7. Styling Guidelines (Tailwind CSS v4)
* Migrate arbitrary spacing values to the Tailwind v4 spacing scale (e.g., `min-w-[60px]` to `min-w-15`, `w-[40px]` to `w-10`, `h-[48px]` to `h-12`).

---

## Database Changes

### Proposed Schema Changes:
1. **Modify `credit_cards` table**:
   * Remove `due_day` column.
   * Add `grace_period_days` (integer, default 20, not null) column.
2. **Modify `bank_accounts` table**:
   * Add `ifsc` (text, nullable) column.
   * Add `branch` (text, nullable) column.
3. **Add `card_billing_cycles` table**:
   * `id` (uuid, primary key)
   * `card_id` (uuid, foreign key to `credit_cards.id`, cascade delete)
   * `cycle_start_date` (timestamp)
   * `cycle_end_date` (timestamp)
   * `statement_date` (timestamp)
   * `due_date` (timestamp)
   * `opening_balance` (decimal)
   * `closing_balance` (decimal)
   * `status` (text: 'unpaid', 'partially_paid', 'paid')
   * `createdAt` (timestamp)
   * `updatedAt` (timestamp)

---

## UI Changes
* Update dashboard account card rendering (mobile-first grid, utilization bars).
* Create/update dedicated account details routes (`/accounts/[id]`).
* Update account form component to handle Bank (with IFSC/Branch) and Credit Card (with Billing Day & Grace Period).

---

## Decisions Made

### Why a `card_billing_cycles` table is necessary:
1. **Statement Snapshots**: Real credit card statements freeze statement balances and details at a fixed statement date. If past transactions are edited, the official statement closing balance remains the same for auditing/record-keeping.
2. **Payment Tracking**: A dedicated table allows us to track payment status (Paid, Unpaid, Partial) for individual past bills, rather than just computing a global outstanding balance.
3. **Interest/Late Fees calculations**: Having actual cycle records is essential for any future interest calculations.

---

## Completed Tasks
- [x] Initial design and progress documentation setup.

---

## Pending Tasks
- [x] Update Drizzle database schema (`src/db/schema/index.ts`).
- [x] Run migration generation and push changes.
- [x] Seed/backfill existing credit card data to migrate `due_day` to `grace_period_days`.
- [x] Update form validation schemas (`src/validators/index.ts`) and `AccountForm.tsx`.
- [x] Implement billing cycle calculations and helper methods in `src/services/credit-card.service.ts`.
- [x] Refactor client UI components to display calculated dates, utilization, and usable balances.
- [x] Create the details views for Bank Accounts and Credit Cards under `/accounts/[id]`.
- [x] Review and apply Tailwind v4 spacing changes in all modified files.

---

## Files Modified
* `src/db/schema/index.ts`
* `src/validators/index.ts`
* `src/components/AccountForm.tsx`
* `src/services/credit-card.service.ts`
* `src/repositories/account.repository.ts`
* `src/app/accounts/[id]/page.tsx`
* `src/app/accounts/[id]/AccountDetailsClient.tsx`
* `src/app/accounts/AccountsPageClient.tsx`
* `src/app/page.tsx`
* `src/app/credit-cards/page.tsx`
* `src/services/account.service.ts`

---

## Refactor Summary
All tasks for the Bank Account details, Credit Card billing cycles, grace period days migration, dynamic due date displays, and dynamic balance calculations have been successfully implemented, verified, and deployed to production on Vercel.
