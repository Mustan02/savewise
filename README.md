# SaveWise

SaveWise is a personal savings planner focused on helping people understand their monthly spending and make a realistic savings plan.

## Current phase

Phase 1 establishes the Next.js App Router project and public landing page. Phase 2 adds the Supabase data model, row-level security, and email/password authentication. Phase 3 adds the protected planner dashboard, account recovery, and saved locale-aware display preferences.

## Requirements

- Node.js 20.9 or newer
- pnpm

## Local development

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available commands

```bash
pnpm dev      # Start the local development server
pnpm lint     # Run ESLint
pnpm build    # Create a production build
pnpm start    # Serve a production build
```

## Backend setup (Phase 2)

The schema is in `supabase/migrations/`. The initial migration stores money amounts as decimal values, associates every record with its owner, and enables row-level security so authenticated users can only access their own data. The Phase 3 migration adds a constrained profile locale preference. A profile is created automatically when a user signs up. Supabase SSR helpers live in `src/lib/supabase`; sign-in, sign-up, email confirmation, password recovery/reset, sign-out, and the protected `/dashboard` route use Supabase Auth. Dashboard mutations verify the session with `auth.getUser()`, validate form values, derive ownership from that verified user, and use the publishable/anon client under RLS. No service-role key is needed.

To apply the schema, create a Supabase project and run both files in `supabase/migrations/` in filename order in its SQL Editor. Configure an email provider and keep the Supabase recovery email link pointed through Supabase's confirmation URL so the PKCE code reaches the app callback. The app exchanges the callback code and accepts only the internal password-update destination. Add `http://localhost:3000/auth/callback?next=/auth/update-password` to allowed redirect URLs in addition to the regular callback URL.

Copy `.env.example` to `.env.local` and fill in the project URL and publishable/anon key. In the Supabase dashboard, set the Site URL to your local app URL (for example `http://localhost:3000`) and add `http://localhost:3000/auth/callback` to the allowed redirect URLs so email confirmation returns to SaveWise.

```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-publishable-key
```

Never expose a Supabase service-role key in browser code or a `NEXT_PUBLIC_` variable.

## Dashboard data entry

After signing in, open `/dashboard` to manage recurring monthly income, expense categories and budgets, dated income/expense transactions, and savings goals. Records can be edited or deleted from their list. Removing a category leaves existing transactions intact and uncategorized. The dashboard summarizes this month's recurring income plus income transactions, recorded expense transactions, category budgets, and saved goal balances. Its six-month chart shows recorded expenses by month. Select a display currency and number format (locale) in the dashboard settings; currency formatting uses the locale's grouping, separators, symbol placement, and standard fraction digits. Changing either preference changes display only and does not convert stored values. Supported locales are en-US, en-GB, en-CA, fr-CA, de-DE, and ja-JP.

## Phase 3 account recovery

From sign-in, choose “Forgot your password?” and request a reset link. The callback exchanges the emailed Supabase auth code for a session; the update page requires a verified user, validates matching passwords (8–128 characters), updates the password, and signs the user out so they sign in with the new password. Reset links require email delivery and the redirect URL allowlist described above. Apply `202611280001_phase3_locale.sql` after the initial schema before using the locale setting.

## Live Supabase verification

To verify against a real project:

1. Create a Supabase project, apply migrations in filename order in the SQL Editor, configure the local `.env.local` values above, and enable an email provider.
2. Set the Supabase Site URL to `http://localhost:3000` and allow `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/callback?next=/auth/update-password` as redirects.
3. Run `pnpm dev`, create an account, complete email confirmation if enabled, then sign in. On the sign-in page, request a password reset, open the email link, set a matching password, confirm the app returns to sign-in, and sign in with the new password. Also test mismatched passwords and an expired/used link.
4. Add and edit an income source, expense category, transaction, and savings goal; confirm totals, category progress, and the spending chart update after each save. Try deleting a category that has a transaction and confirm that transaction remains uncategorized.
5. Change currency and locale (for example, CAD with fr-CA or JPY with ja-JP); verify currency symbols, grouping, decimal digits, and date/month labels follow the locale. Sign out and sign into a second account. Confirm the second account sees no records from the first account and cannot modify them.

Live verification requires project credentials and confirmed email access; lint and build checks alone do not contact Supabase.
