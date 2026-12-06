import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { deleteRecord, saveCategory, saveGoal, saveIncome, saveTransaction, updateSettings } from "./actions";

type Search = Promise<{ error?: string; saved?: string }>;

const currencies = ["USD", "CAD", "GBP", "EUR", "AUD", "NZD", "JPY", "CHF", "INR", "SGD", "HKD", "MXN", "BRL", "ZAR"];
const locales = ["en-US", "en-GB", "en-CA", "fr-CA", "de-DE", "ja-JP"];
const inputClass = "data-input";

function money(amount: number, currency: string, locale: string) {
  try { return new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount); }
  catch { return `${currency} ${amount.toFixed(2)}`; }
}

function dateLabel(value: string, locale: string) {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(`${value}T00:00:00Z`));
}

function today() { return new Date().toISOString().slice(0, 10); }

function RecordActions({ entity, id, onDelete }: { entity: string; id: string; onDelete: (data: FormData) => void }) {
  return <form action={onDelete}><input type="hidden" name="entity" value={entity} /><input type="hidden" name="id" value={id} /><button className="record-delete" type="submit" aria-label="Delete record">Delete</button></form>;
}

function SectionHeading({ eyebrow, title, note }: { eyebrow: string; title: string; note?: string }) {
  return <div className="data-section-heading"><div><div className="eyebrow eyebrow-muted">{eyebrow}</div><h2>{title}</h2></div>{note && <p>{note}</p>}</div>;
}

async function DashboardContent({ searchParams }: { searchParams: Search }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth/sign-in");

  const [initialProfileResult, incomeResult, categoriesResult, transactionsResult, goalsResult] = await Promise.all([
    supabase.from("profiles").select("display_name, currency_code, locale_code").eq("id", user.id).maybeSingle(),
    supabase.from("income_sources").select("id, name, monthly_amount").eq("user_id", user.id).order("created_at"),
    supabase.from("expense_categories").select("id, name, monthly_budget").eq("user_id", user.id).order("name"),
    supabase.from("transactions").select("id, category_id, kind, description, amount, occurred_on").eq("user_id", user.id).order("occurred_on", { ascending: false }).limit(500),
    supabase.from("savings_goals").select("id, name, target_amount, current_amount, target_date").eq("user_id", user.id).order("created_at"),
  ]);
  let profileError = initialProfileResult.error;
  let localeMigrationMissing = false;
  let profileData: { display_name: string | null; currency_code: string; locale_code?: string | null } | null = initialProfileResult.data;
  if (initialProfileResult.error && /locale_code/i.test(initialProfileResult.error.message)) {
    const fallbackProfile = await supabase.from("profiles").select("display_name, currency_code").eq("id", user.id).maybeSingle();
    if (!fallbackProfile.error) {
      profileData = fallbackProfile.data;
      localeMigrationMissing = true;
      profileError = null;
    }
  }
  const profile = profileData;
  const income = incomeResult.data ?? [];
  const categories = categoriesResult.data ?? [];
  const transactions = transactionsResult.data ?? [];
  const goals = goalsResult.data ?? [];
  const currency = profile?.currency_code ?? "USD";
  const locale = profile?.locale_code ?? "en-US";
  const formatMoney = (amount: number) => money(amount, currency, locale);

  const currentDate = new Date();
  const monthStart = new Date(Date.UTC(currentDate.getFullYear(), currentDate.getMonth(), 1)).toISOString().slice(0, 10);
  const nextMonth = new Date(Date.UTC(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)).toISOString().slice(0, 10);
  const monthTransactions = transactions.filter((item) => item.occurred_on >= monthStart && item.occurred_on < nextMonth);
  const monthlyIncome = income.reduce((sum, item) => sum + Number(item.monthly_amount), 0) + monthTransactions.filter((item) => item.kind === "income").reduce((sum, item) => sum + Number(item.amount), 0);
  const monthlyExpenses = monthTransactions.filter((item) => item.kind === "expense").reduce((sum, item) => sum + Number(item.amount), 0);
  const monthlyBudget = categories.reduce((sum, item) => sum + Number(item.monthly_budget), 0);
  const savings = goals.reduce((sum, item) => sum + Number(item.current_amount), 0);
  const categoryById = new Map(categories.map((item) => [item.id, item.name]));
  const trendMonths = Array.from({ length: 6 }, (_, offset) => new Date(Date.UTC(currentDate.getFullYear(), currentDate.getMonth() - 5 + offset, 1)));
  const trend = trendMonths.map((month) => {
    const start = month.toISOString().slice(0, 10);
    const end = new Date(Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);
    const total = transactions.filter((item) => item.kind === "expense" && item.occurred_on >= start && item.occurred_on < end).reduce((sum, item) => sum + Number(item.amount), 0);
    return { label: new Intl.DateTimeFormat(locale, { month: "short", timeZone: "UTC" }).format(month), total };
  });
  const maxTrend = Math.max(1, ...trend.map((month) => month.total));
  const name = profile?.display_name?.trim();

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="brand" href="/"><span className="brand-mark" aria-hidden="true">✳</span><span>SaveWise</span></Link>
        <form action="/auth/sign-out" method="post"><button className="button button-outline" type="submit">Sign out</button></form>
      </header>
      <div className="dashboard-content dashboard-wide">
        <div className="dashboard-welcome"><div><div className="eyebrow eyebrow-muted">Your monthly plan</div><h1>Welcome{name ? `, ${name}` : ""}.</h1><p>Keep your everyday money and savings goals in one clear view.</p></div>
          <form action={updateSettings} className="currency-form"><label htmlFor="currency_code">Display currency</label><select className={inputClass} id="currency_code" name="currency_code" defaultValue={currency}>{currencies.map((code) => <option key={code} value={code}>{code}</option>)}</select><label htmlFor="locale_code">Number format</label><select className={inputClass} id="locale_code" name="locale_code" defaultValue={locale}>{locales.map((code) => <option key={code} value={code}>{code}</option>)}</select><input type="hidden" name="display_name" value={name ?? ""} /><button className="button button-outline button-small" type="submit">Save</button></form>
        </div>

        {params.error && <p className="data-notice data-error" role="alert">{params.error}</p>}
        {params.saved && <p className="data-notice data-success" role="status">Your changes have been saved.</p>}
        {localeMigrationMissing && <p className="data-notice data-error" role="alert">Your profile and financial records are available. Apply the Phase 3 locale migration to save your number format preference.</p>}
        {(profileError || incomeResult.error || categoriesResult.error || transactionsResult.error || goalsResult.error) && <p className="data-notice data-error" role="alert">Some records could not be loaded. Confirm the SaveWise database migrations are applied and try again.</p>}

        <section className="summary-grid" aria-label="This month's summary">
          <article className="summary-card"><span>Monthly income</span><strong>{formatMoney(monthlyIncome)}</strong><small>Recurring income and income entries</small></article>
          <article className="summary-card"><span>Spent this month</span><strong>{formatMoney(monthlyExpenses)}</strong><small>{formatMoney(monthlyBudget)} category budgets</small></article>
          <article className="summary-card"><span>Available after spending</span><strong>{formatMoney(monthlyIncome - monthlyExpenses)}</strong><small>Income minus recorded expenses</small></article>
          <article className="summary-card"><span>Saved toward goals</span><strong>{formatMoney(savings)}</strong><small>Across {goals.length} {goals.length === 1 ? "goal" : "goals"}</small></article>
        </section>

        <section className="data-panel" id="income">
          <SectionHeading eyebrow="Money coming in" title="Income" note="Recurring monthly income, plus one-off income in your transaction history." />
          <div className="record-list">{income.length ? income.map((item) => <article className="record-row" key={item.id}><div><strong>{item.name}</strong><small>Monthly income</small></div><b>{money(Number(item.monthly_amount), currency, locale)}</b><details className="record-edit"><summary>Edit</summary><form action={saveIncome} className="inline-edit"><input type="hidden" name="id" value={item.id} /><label>Name<input className={inputClass} name="name" required maxLength={100} defaultValue={item.name} /></label><label>Monthly amount ({currency}, whole units)<input className={inputClass} name="monthly_amount" required type="number" min="0" max="9999999999" step="1" defaultValue={item.monthly_amount} /></label><button className="button button-outline button-small" type="submit">Save changes</button></form></details><RecordActions entity="income" id={item.id} onDelete={deleteRecord} /></article>) : <p className="empty-state">Add your take-home pay or other regular income to start your plan.</p>}</div>
          <form action={saveIncome} className="entry-form"><h3>Add income source</h3><label>Name<input className={inputClass} name="name" required maxLength={100} placeholder="Salary" /></label><label>Monthly amount ({currency}, whole units)<input className={inputClass} name="monthly_amount" required type="number" min="0" max="9999999999" step="1" placeholder="30000" /></label><button className="button button-primary button-small" type="submit">Add income</button></form>
        </section>

        <section className="data-panel" id="expenses">
          <SectionHeading eyebrow="Plan and track" title="Expense categories" note="Set a monthly target for each category and compare it with your recorded spending." />
          <div className="record-list">{categories.length ? categories.map((item) => {
            const spent = monthTransactions.filter((transaction) => transaction.kind === "expense" && transaction.category_id === item.id).reduce((sum, transaction) => sum + Number(transaction.amount), 0);
            const budget = Number(item.monthly_budget);
            return <article className="category-row" key={item.id}><div className="category-top"><div><strong>{item.name}</strong><small>{money(spent, currency, locale)} spent of {money(budget, currency, locale)}</small></div><b>{budget ? `${Math.min(100, Math.round(spent / budget * 100))}%` : "—"}</b></div><div className="budget-track" aria-label={`${money(spent, currency, locale)} spent of ${money(budget, currency, locale)}`}><span style={{ width: `${budget ? Math.min(100, spent / budget * 100) : 0}%` }} /></div><div className="row-tools"><details className="record-edit"><summary>Edit</summary><form action={saveCategory} className="inline-edit"><input type="hidden" name="id" value={item.id} /><label>Name<input className={inputClass} name="name" required maxLength={100} defaultValue={item.name} /></label><label>Monthly budget ({currency})<input className={inputClass} name="monthly_budget" required type="number" min="0" max="9999999999.99" step="0.01" defaultValue={item.monthly_budget} /></label><button className="button button-outline button-small" type="submit">Save changes</button></form></details><RecordActions entity="category" id={item.id} onDelete={deleteRecord} /></div></article>;
          }) : <p className="empty-state">Categories help you group and plan your expenses.</p>}</div>
          <form action={saveCategory} className="entry-form"><h3>Add expense category</h3><label>Category name<input className={inputClass} name="name" required maxLength={100} placeholder="Groceries" /></label><label>Monthly budget ({currency})<input className={inputClass} name="monthly_budget" required type="number" min="0" max="9999999999.99" step="0.01" defaultValue="0" /></label><button className="button button-primary button-small" type="submit">Add category</button></form>
        </section>

        <section className="data-panel" id="transactions">
          <SectionHeading eyebrow="Day-to-day" title="Transactions" note="Record income and spending with a date and optional expense category." />
          <form action={saveTransaction} className="entry-form transaction-form"><h3>Add transaction</h3><label>Type<select className={inputClass} name="kind" defaultValue="expense"><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Description<input className={inputClass} name="description" required maxLength={200} placeholder="Weekly groceries" /></label><label>Amount ({currency})<input className={inputClass} name="amount" required type="number" min="0.01" max="9999999999.99" step="0.01" placeholder="0.00" /></label><label>Category<select className={inputClass} name="category_id" defaultValue=""><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Date<input className={inputClass} name="occurred_on" required type="date" defaultValue={today()} /></label><button className="button button-primary button-small" type="submit">Add transaction</button></form>
          <div className="record-list transaction-list">{transactions.length ? transactions.map((item) => <article className="record-row" key={item.id}><div><strong>{item.description}</strong><small>{dateLabel(item.occurred_on, locale)}{item.category_id && categoryById.has(item.category_id) ? ` · ${categoryById.get(item.category_id)}` : ""}</small></div><b className={item.kind === "income" ? "amount-positive" : ""}>{item.kind === "income" ? "+" : "−"}{money(Number(item.amount), currency, locale)}</b><details className="record-edit"><summary>Edit</summary><form action={saveTransaction} className="inline-edit"><input type="hidden" name="id" value={item.id} /><label>Type<select className={inputClass} name="kind" defaultValue={item.kind}><option value="expense">Expense</option><option value="income">Income</option></select></label><label>Description<input className={inputClass} name="description" required maxLength={200} defaultValue={item.description} /></label><label>Amount ({currency})<input className={inputClass} name="amount" required type="number" min="0.01" max="9999999999.99" step="0.01" defaultValue={item.amount} /></label><label>Category<select className={inputClass} name="category_id" defaultValue={item.category_id ?? ""}><option value="">No category</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label><label>Date<input className={inputClass} name="occurred_on" required type="date" defaultValue={item.occurred_on} /></label><button className="button button-outline button-small" type="submit">Save changes</button></form></details><RecordActions entity="transaction" id={item.id} onDelete={deleteRecord} /></article>) : <p className="empty-state">Your transactions will appear here as you record them.</p>}</div>
        </section>

        <section className="data-panel">
          <SectionHeading eyebrow="Six-month view" title="Spending trend" note="Recorded expenses by month, displayed in your selected currency." />
          <div className="trend-chart" role="img" aria-label={`Monthly spending for the last six months: ${trend.map((month) => `${month.label} ${money(month.total, currency, locale)}`).join(", ")}`}>
            {trend.map((month) => <div className="trend-column" key={month.label}><span className="trend-amount">{money(month.total, currency, locale)}</span><div className="trend-bar-track"><span style={{ height: `${month.total ? Math.max(4, month.total / maxTrend * 100) : 0}%` }} /></div><small>{month.label}</small></div>)}
          </div>
        </section>

        <section className="data-panel" id="goals">
          <SectionHeading eyebrow="Make room for what matters" title="Savings goals" note="Track saved amounts against your target. Update progress whenever you make a deposit." />
          <div className="record-list">{goals.length ? goals.map((item) => { const target = Number(item.target_amount); const current = Number(item.current_amount); return <article className="category-row" key={item.id}><div className="category-top"><div><strong>{item.name}</strong><small>{money(current, currency, locale)} saved of {money(target, currency, locale)}{item.target_date ? ` · target ${dateLabel(item.target_date, locale)}` : ""}</small></div><b>{Math.round(current / target * 100)}%</b></div><div className="budget-track goal-track"><span style={{ width: `${current / target * 100}%` }} /></div><div className="row-tools"><details className="record-edit"><summary>Edit progress</summary><form action={saveGoal} className="inline-edit"><input type="hidden" name="id" value={item.id} /><label>Goal name<input className={inputClass} name="name" required maxLength={100} defaultValue={item.name} /></label><label>Target ({currency})<input className={inputClass} name="target_amount" required type="number" min="0.01" max="9999999999.99" step="0.01" defaultValue={item.target_amount} /></label><label>Saved so far ({currency})<input className={inputClass} name="current_amount" required type="number" min="0" max="9999999999.99" step="0.01" defaultValue={item.current_amount} /></label><label>Target date<input className={inputClass} name="target_date" type="date" defaultValue={item.target_date ?? ""} /></label><button className="button button-outline button-small" type="submit">Save changes</button></form></details><RecordActions entity="goal" id={item.id} onDelete={deleteRecord} /></div></article>; }) : <p className="empty-state">Choose something you would like to save for. You can start with a small target.</p>}</div>
          <form action={saveGoal} className="entry-form"><h3>Add savings goal</h3><label>Goal name<input className={inputClass} name="name" required maxLength={100} placeholder="Emergency fund" /></label><label>Target amount ({currency})<input className={inputClass} name="target_amount" required type="number" min="0.01" max="9999999999.99" step="0.01" placeholder="1000.00" /></label><label>Already saved ({currency})<input className={inputClass} name="current_amount" required type="number" min="0" max="9999999999.99" step="0.01" defaultValue="0" /></label><label>Target date (optional)<input className={inputClass} name="target_date" type="date" /></label><button className="button button-primary button-small" type="submit">Add goal</button></form>
        </section>
      </div>
    </main>
  );
}

function DashboardLoading() {
  return <main className="dashboard-page" aria-busy="true"><header className="dashboard-header"><Link className="brand" href="/">SaveWise</Link></header><section className="dashboard-content"><div className="eyebrow eyebrow-muted">Your SaveWise account</div><h1>Loading your plan…</h1></section></main>;
}

export default function DashboardPage({ searchParams }: { searchParams: Search }) {
  return <Suspense fallback={<DashboardLoading />}><DashboardContent searchParams={searchParams} /></Suspense>;
}
