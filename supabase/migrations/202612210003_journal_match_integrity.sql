-- Keep the existing CMS publication pipeline and allow only precise, auditable matches.
create table public.case_journal_match_history (
  case_id text not null references public.trademarks(id) on delete restrict,
  registry_row_id uuid not null,
  matched_at timestamptz not null default now(),
  matched_by uuid not null,
  source_snapshot jsonb not null,
  primary key (case_id, registry_row_id)
);

alter table public.case_journal_match_history enable row level security;
revoke all on public.case_journal_match_history from public, anon, authenticated;
grant select on public.case_journal_match_history to authenticated;
create policy "Staff can read verified journal matches"
  on public.case_journal_match_history for select to authenticated
  using (public.current_brandex_role() in ('admin', 'viewer'));

create function public.prevent_case_journal_match_history_change()
returns trigger language plpgsql set search_path = pg_catalog as $$
begin
  raise exception 'Journal match history is append only';
end;
$$;
create trigger protect_case_journal_match_history
  before update or delete on public.case_journal_match_history
  for each row execute function public.prevent_case_journal_match_history_change();

create or replace function public.run_journal_match()
returns jsonb language plpgsql security definer set search_path = pg_catalog, public as $$
declare
  matched_count integer;
begin
  if coalesce(public.current_brandex_role()::text, '') <> 'admin' or auth.uid() is null then
    raise exception 'Access denied: admin role required';
  end if;

  with ranked as (
    select t.id as case_id, jr.id as registry_row_id, jr.journal_no, jr.journal_date,
      jsonb_build_object(
        'found', true, 'Application No', jr.application_no, 'Journal No', jr.journal_no,
        'Journal Date', jr.journal_date, 'Class', jr.nice_class,
        'Applicant Name and Address', jr.applicant, 'Agent Name and Address', jr.agent,
        'Date of Filing', jr.date_of_filing, 'Generated Doc', jr.generated_doc
      ) as metadata,
      dense_rank() over (partition by t.id order by jr.journal_date desc) as date_rank,
      count(*) over (partition by t.id, jr.journal_date) as same_day_count,
      jr.source_row, jr.imported_at, jr.imported_by
    from public.trademarks t
    join public.journal_registry jr
      on regexp_replace(coalesce(t.tm_cpr_number,''), '[^0-9]', '', 'g') = jr.application_no_norm
      and btrim(t.nice_class) ~ '^[0-9]+$'
      and btrim(jr.nice_class) ~ '^[0-9]+$'
      and ltrim(btrim(t.nice_class), '0') = ltrim(btrim(jr.nice_class), '0')
    where t.type in ('A', 'X', 'N')
      and coalesce(jr.application_no_norm,'') <> ''
      and jr.journal_date is not null
      and btrim(jr.journal_no) <> ''
  ), applied as (
    update public.trademarks t
    set journal_number = r.journal_no, journal_date = r.journal_date,
        publication_date = r.journal_date,
        opposition_deadline = (r.journal_date + interval '2 months')::date,
        journal_data = r.metadata
    from ranked r
    where t.id = r.case_id and r.date_rank = 1 and r.same_day_count = 1
      and (t.journal_date is null or r.journal_date > t.journal_date)
      and not exists (
        select from public.case_journal_match_history h
        where h.case_id = t.id and h.registry_row_id = r.registry_row_id
      )
    returning t.id, r.registry_row_id,
      r.metadata || jsonb_build_object(
        'source_row', r.source_row, 'imported_at', r.imported_at, 'imported_by', r.imported_by
      ) as source_snapshot
  )
  insert into public.case_journal_match_history(case_id, registry_row_id, matched_by, source_snapshot)
  select id, registry_row_id, auth.uid(), source_snapshot from applied;

  get diagnostics matched_count = row_count;
  return jsonb_build_object(
    'status','success', 'matched_trademarks', matched_count,
    'message','Unambiguous TM and class journal matches applied', 'ran_at', now()
  );
end;
$$;
revoke all on function public.run_journal_match() from public, anon;
grant execute on function public.run_journal_match() to authenticated;
