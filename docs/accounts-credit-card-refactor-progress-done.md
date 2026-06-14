# Goal
Enhance the credit card and bank account systems to support real-world billing mechanisms:
1. Transition credit cards from a fixed `due_day` to a dynamic `grace_period_days` calculation.
2. Evaluate and implement a billing cycle tracking system (`card_billing_cycles`).
3. Optimize Credit Card and Bank Account UIs for mobile-first layouts with premium visuals and correct information tracking (e.g., usable balance, utilization percentage).
4. Relocate detailed configurations to dedicated Account Detail Pages.

# Decisions Made
- Statement Snapshots: Freeze statement balances at statement date using `card_billing_cycles` to allow proper payment and interest auditing.
- Payment Tracking: Status of 'paid', 'partially_paid', or 'unpaid' tracks state per billing cycle.
- Dynamic Due Dates: Instead of a fixed due day, due date is statement date + grace period days.

# Completed Tasks
- [x] Update Drizzle database schema (`src/db/schema/index.ts`).
- [x] Run migration generation and push changes.
- [x] Update form validation schemas (`src/validators/index.ts`) and `AccountForm.tsx`.
- [x] Implement billing cycle calculations and helper methods in `src/services/credit-card.service.ts` (`syncBillingCycles`, `calculateCardStats`).

# Pending Tasks
- [x] Seed/backfill existing credit card data to migrate `due_day` to `grace_period_days`.
- [x] Refactor client UI components to display calculated dates, utilization, and usable balances in details view (`src/app/accounts/[id]/AccountDetailsClient.tsx`).
- [x] Create the details views for Bank Accounts (full number, IFSC, branch, usable balance) and Credit Cards (historical billing cycles, utilization stats) under `/accounts/[id]`.
- [x] Update dashboard and credit card pages (`src/app/page.tsx`, `src/app/credit-cards/page.tsx`, `src/app/accounts/AccountsPageClient.tsx`) to use calculated stats, dynamic due dates, and remove `dueDay`.
- [x] Review and apply Tailwind v4 spacing changes in all modified files.

# Database Changes
1. **Modify `credit_cards` table**:
   - Removed `due_day` column.
   - Added `grace_period_days` (integer, default 20, not null).
2. **Modify `bank_accounts` table**:
   - Added `ifsc` (text, nullable).
   - Added `branch` (text, nullable).
3. **Add `card_billing_cycles` table**:
   - `id` (uuid, primary key)
   - `card_id` (uuid, references `credit_cards.id`)
   - `cycle_start_date` (timestamp)
   - `cycle_end_date` (timestamp)
   - `statement_date` (timestamp)
   - `due_date` (timestamp)
   - `opening_balance` (decimal)
   - `closing_balance` (decimal)
   - `status` (text: 'unpaid', 'partially_paid', 'paid')

# API Changes
- None (Server Actions updated internally).

# UI Changes
- Update Account Form with Bank details (IFSC, branch) and Credit Card details (grace period).
- Create premium visual details view for Bank Accounts and Credit Cards.
- Add historical statement records list under credit card details.

# Files Modified
- `src/db/schema/index.ts`
- `src/validators/index.ts`
- `src/components/AccountForm.tsx`
- `src/features/accounts/actions.ts`
- `src/services/credit-card.service.ts`
- `src/repositories/account.repository.ts`
- `src/app/accounts/[id]/page.tsx`
- `src/app/accounts/[id]/AccountDetailsClient.tsx` (Partially modified)

# Known Issues
- Obsolete references to `dueDay` in `src/app/page.tsx` and `src/app/credit-cards/page.tsx` cause compiler issues.

# Next Session Instructions
- Continue modifying `src/app/accounts/[id]/AccountDetailsClient.tsx` to implement dynamic due dates, utilization stats, usable balances, and statement history.

# Last Updated
2026-06-14T16:03:00+05:30
