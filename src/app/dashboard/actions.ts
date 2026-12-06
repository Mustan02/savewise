"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Entity = "income" | "category" | "transaction" | "goal";
type Fields = Record<string, FormDataEntryValue | null>;

function value(fields: Fields, key: string) {
  return typeof fields[key] === "string" ? (fields[key] as string).trim() : "";
}

function fail(message: string): never {
  redirect(`/dashboard?error=${encodeURIComponent(message)}`);
}

function text(fields: Fields, key: string, label: string, max = 100) {
  const result = value(fields, key);
  if (!result || result.length > max) fail(`${label} must be between 1 and ${max} characters.`);
  return result;
}

function amount(fields: Fields, key: string, label: string, allowZero = false, wholeNumber = false) {
  const raw = value(fields, key);
  const parsed = Number(raw);
  const validFormat = wholeNumber ? /^\d{1,10}$/.test(raw) : /^\d{1,10}(\.\d{1,2})?$/.test(raw);
  if (!raw || !Number.isFinite(parsed) || parsed < (allowZero ? 0 : 0.01) || parsed > 9999999999.99 || !validFormat) {
    fail(wholeNumber
      ? `${label} must be a whole number ${allowZero ? "of zero or more" : "greater than zero"}.`
      : `${label} must be ${allowZero ? "zero or more" : "greater than zero"}, with at most two decimal places.`);
  }
  return parsed;
}

function date(fields: Fields, key: string, label: string, optional = false) {
  const raw = value(fields, key);
  if (optional && !raw) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw) || Number.isNaN(Date.parse(`${raw}T00:00:00Z`)) || new Date(`${raw}T00:00:00Z`).toISOString().slice(0, 10) !== raw) fail(`${label} must be a valid date.`);
  return raw;
}

async function authenticated() {
  const supabase = await createClient();
  const { data: { user }, error } = await supabase.auth.getUser();
  if (error || !user) redirect("/auth/sign-in");
  return { supabase, user };
}

function refresh() {
  revalidatePath("/dashboard");
  redirect("/dashboard?saved=1");
}

function recordId(fields: Fields) {
  const id = value(fields, "id");
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) fail("Choose a valid record to update.");
  return id;
}

async function saveEntity(entity: Entity, formData: FormData) {
  const fields = Object.fromEntries(formData.entries()) as Fields;
  const { supabase, user } = await authenticated();
  const id = value(fields, "id");
  const common = { user_id: user.id };

  if (entity === "income") {
    const data = { ...common, name: text(fields, "name", "Income name"), monthly_amount: amount(fields, "monthly_amount", "Monthly amount", true, true) };
    const result = id ? await supabase.from("income_sources").update(data).eq("id", recordId(fields)).eq("user_id", user.id) : await supabase.from("income_sources").insert(data);
    if (result.error) fail("Could not save income. Check the values and try again.");
  } else if (entity === "category") {
    const data = { ...common, name: text(fields, "name", "Category name"), monthly_budget: amount(fields, "monthly_budget", "Monthly budget", true) };
    const result = id ? await supabase.from("expense_categories").update(data).eq("id", recordId(fields)).eq("user_id", user.id) : await supabase.from("expense_categories").insert(data);
    if (result.error) fail(result.error.code === "23505" ? "You already have a category with that name." : "Could not save category. Check the values and try again.");
  } else if (entity === "transaction") {
    const kind = value(fields, "kind");
    if (kind !== "income" && kind !== "expense") fail("Choose income or expense for this transaction.");
    const categoryId = value(fields, "category_id") || null;
    if (categoryId && !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(categoryId)) fail("Choose a valid category.");
    const data = { ...common, kind, category_id: kind === "expense" ? categoryId : null, description: text(fields, "description", "Description", 200), amount: amount(fields, "amount", "Amount"), occurred_on: date(fields, "occurred_on", "Date")! };
    const result = id ? await supabase.from("transactions").update(data).eq("id", recordId(fields)).eq("user_id", user.id) : await supabase.from("transactions").insert(data);
    if (result.error) fail("Could not save transaction. Check the values and try again.");
  } else {
    const target = amount(fields, "target_amount", "Target amount");
    const current = amount(fields, "current_amount", "Saved so far", true);
    if (current > target) fail("Saved so far cannot be greater than the target.");
    const data = { ...common, name: text(fields, "name", "Goal name"), target_amount: target, current_amount: current, target_date: date(fields, "target_date", "Target date", true) };
    const result = id ? await supabase.from("savings_goals").update(data).eq("id", recordId(fields)).eq("user_id", user.id) : await supabase.from("savings_goals").insert(data);
    if (result.error) fail("Could not save savings goal. Check the values and try again.");
  }
  refresh();
}

export async function saveIncome(formData: FormData) { await saveEntity("income", formData); }
export async function saveCategory(formData: FormData) { await saveEntity("category", formData); }
export async function saveTransaction(formData: FormData) { await saveEntity("transaction", formData); }
export async function saveGoal(formData: FormData) { await saveEntity("goal", formData); }

export async function deleteRecord(formData: FormData) {
  const fields = Object.fromEntries(formData.entries()) as Fields;
  const entity = value(fields, "entity") as Entity;
  if (!["income", "category", "transaction", "goal"].includes(entity)) fail("Choose a valid record type.");
  const id = recordId(fields);
  const { supabase, user } = await authenticated();
  const table = { income: "income_sources", category: "expense_categories", transaction: "transactions", goal: "savings_goals" }[entity];
  const { error } = await supabase.from(table).delete().eq("id", id).eq("user_id", user.id);
  if (error) fail("Could not delete this record. Try again.");
  refresh();
}

export async function updateSettings(formData: FormData) {
  const fields = Object.fromEntries(formData.entries()) as Fields;
  const currency = value(fields, "currency_code");
  if (!/^[A-Z]{3}$/.test(currency) || !["USD", "CAD", "GBP", "EUR", "AUD", "NZD", "JPY", "CHF", "INR", "SGD", "HKD", "MXN", "BRL", "ZAR"].includes(currency)) fail("Choose a supported currency.");
  const displayName = value(fields, "display_name");
  const locale = value(fields, "locale_code");
  if (!["en-US", "en-GB", "en-CA", "fr-CA", "de-DE", "ja-JP"].includes(locale)) fail("Choose a supported display locale.");
  if (displayName.length > 100) fail("Your name must be 100 characters or fewer.");
  const { supabase, user } = await authenticated();
  const { error } = await supabase.from("profiles").upsert({ id: user.id, display_name: displayName, currency_code: currency, locale_code: locale });
  if (error) fail("Could not update your settings. Try again.");
  refresh();
}
