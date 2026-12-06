-- SaveWise Phase 3: a display locale for number, currency, and date formatting.
alter table public.profiles
  add column locale_code text not null default 'en-US'
  check (locale_code in ('en-US', 'en-GB', 'en-CA', 'fr-CA', 'de-DE', 'ja-JP'));
