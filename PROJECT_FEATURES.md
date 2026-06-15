# Project Features: Fino Finance

## Project Overview
Fino Finance is a personal finance management application built with Next.js, Drizzle ORM, and PostgreSQL. It focuses on tracking transactions, managing multiple account types (Bank, Cash, Credit Card), and maintaining personal lending/borrowing ledgers.

## Core Features
- **Comprehensive Transaction Tracking**: Record income, expenses, transfers, lending, borrowing, and credit card specific movements.
- **Attachment Management**: Support for uploading receipts and documents directly to Cloudflare R2 with image previews and automatic cleanup on deletion.
- **Credit Card Lifecycle Management**: Automatic billing cycle generation, statement tracking, utilization monitoring, and payment status tracking.
- **Personal Ledger**: Track outstanding receivables and payables for individuals (lending/borrowing history).
- **Dynamic Balance Calculation**: Real-time balance updates for bank accounts and credit cards based on transaction history.
- **Categorization & Tagging**: Organize transactions with hierarchical categories and flexible tags.

## Modules
- **Accounts Module**: Manage Bank, Cash, and Credit Card accounts. Includes specialized details for bank accounts (MAB, IFSC) and credit cards (Limits, Billing Days).
- **Transactions Module**: Core engine for financial records with support for S3-compatible (R2) attachments.
- **Categories & Tags Module**: Metadata management for financial organization.
- **Persons Module**: Relationship management for tracking money lent to or borrowed from individuals.
- **Billing Cycle Module**: Specialized logic for credit card statement periods and due dates.

## Database Summary
- **Primary Tables**: `accounts`, `transactions`, `persons`, `categories`, `tags`.
- **Specialized Tables**: 
  - `bank_accounts`, `credit_cards`: Extension tables for specific account types.
  - `attachments`: Links transactions to Cloudflare R2 stored files.
  - `card_billing_cycles`: Tracks statement history for credit cards.
  - `transaction_tags`: Many-to-many relationship for tagging.
- **Enums**: `transaction_type` (income, expense, transfer, lend, borrow, credit_card_expense, credit_card_payment).

## Completed Features
- Full CRUD for Accounts, Categories, Persons, Tags, and Transactions.
*   **Cloudflare R2 Integration**: Successful implementation of file uploads, previews, and managed deletion.
- **Credit Card Engine**: Billing cycle generation and stats calculation (utilization, days left).
- **Ledger Logic**: Calculation of receivable/payable balances per person.
- **Vercel Deployment**: Fully configured for Vercel with environment variable sync.

## Partial/TODO Features
- **Advanced Reporting**: Basic monthly reports are hinted at but could be expanded with charts.
- **Recurrence**: No explicit support for recurring transactions in the schema yet.
- **Budgeting**: Budget limits per category are not yet implemented.

## Files Reviewed
- `src/db/schema/index.ts` (Database Architecture)
- `src/services/storage.service.ts` (R2 Integration)
- `src/services/credit-card.service.ts` (Billing Logic)
- `src/services/account.service.ts` (Balance Logic)
- `src/services/person.service.ts` (Ledger Logic)
- `src/features/transactions/actions.ts` (Feature Implementation)
- `src/app/transactions/[id]/TransactionDetailsClient.tsx` (UI Capabilities)
