-- Additive staff-verified link to an existing Workflow record. No data is copied from Workflow.
CREATE TABLE IF NOT EXISTS public.workflow_studio_case_links (
  trademark_id text PRIMARY KEY REFERENCES public.trademarks(id) ON DELETE RESTRICT,
  workflow_record_id bigint NOT NULL UNIQUE CHECK (workflow_record_id BETWEEN 1 AND 9007199254740991),
  series text NOT NULL,
  client_code text NOT NULL,
  case_number text NOT NULL,
  nice_class text NOT NULL,
  tm_number_norm text NOT NULL,
  approved_by uuid NOT NULL REFERENCES auth.users(id),
  approved_at timestamptz NOT NULL DEFAULT now(),
  verification_note text NOT NULL CHECK (length(verification_note) BETWEEN 8 AND 500)
);

ALTER TABLE public.workflow_studio_case_links ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.workflow_studio_case_links FROM anon, authenticated, PUBLIC;
GRANT SELECT ON public.workflow_studio_case_links TO authenticated;
CREATE POLICY "Staff read linked Workflow references" ON public.workflow_studio_case_links
  FOR SELECT TO authenticated USING (coalesce(public.current_brandex_role()::text IN ('admin','viewer'), false));

CREATE OR REPLACE FUNCTION public.approve_workflow_studio_link(
  p_trademark_id text, p_workflow_record_id bigint, p_series text, p_client_code text,
  p_case_number text, p_nice_class text, p_tm_number text, p_verification_note text
) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'pg_temp'
AS $function$
DECLARE
  v_case public.trademarks%ROWTYPE;
  v_link public.workflow_studio_case_links%ROWTYPE;
  v_tm text := regexp_replace(coalesce(p_tm_number, ''), '[^0-9]', '', 'g');
  v_user uuid := auth.uid();
BEGIN
  IF v_user IS NULL OR public.current_brandex_role()::text IS DISTINCT FROM 'admin' THEN
    RAISE EXCEPTION 'Only administrators can approve a Workflow link.';
  END IF;
  IF p_workflow_record_id IS NULL OR p_workflow_record_id NOT BETWEEN 1 AND 9007199254740991 OR
    length(trim(coalesce(p_verification_note,''))) NOT BETWEEN 8 AND 500 THEN
    RAISE EXCEPTION 'Enter a valid Workflow record ID and a verification note.';
  END IF;
  SELECT * INTO v_case FROM public.trademarks WHERE id = p_trademark_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'CMS trademark case not found.'; END IF;
  IF upper(trim(coalesce(v_case.case_type,''))) <> 'TRADEMARK' OR v_case.status = 'STOPPED' THEN
    RAISE EXCEPTION 'Link only an active trademark case.';
  END IF;
  IF upper(trim(coalesce(p_series,''))) <> upper(trim(v_case.type))
    OR upper(trim(coalesce(p_client_code,''))) <> upper(trim(v_case.client_code))
    OR upper(trim(coalesce(p_case_number,''))) <> upper(trim(v_case.case_number))
    OR trim(coalesce(p_nice_class,'')) = ''
    OR trim(coalesce(p_nice_class,'')) <> trim(coalesce(v_case.nice_class,''))
    OR v_tm <> regexp_replace(coalesce(v_case.tm_cpr_number,''), '[^0-9]', '', 'g')
    OR (trim(coalesce(p_tm_number,'')) <> '' AND v_tm = '') THEN
    RAISE EXCEPTION 'Workflow case identifiers do not match this CMS record.';
  END IF;
  SELECT * INTO v_link FROM public.workflow_studio_case_links WHERE trademark_id = p_trademark_id;
  IF FOUND THEN
    IF v_link.workflow_record_id = p_workflow_record_id AND v_link.series = upper(trim(p_series))
      AND v_link.client_code = upper(trim(p_client_code)) AND v_link.case_number = upper(trim(p_case_number))
      AND v_link.nice_class = trim(p_nice_class) AND v_link.tm_number_norm = v_tm THEN RETURN; END IF;
    RAISE EXCEPTION 'A different or stale Workflow link already exists. Review the confirmed mapping; it will not be overwritten.';
  END IF;
  IF EXISTS (SELECT 1 FROM public.workflow_studio_case_links WHERE workflow_record_id = p_workflow_record_id) THEN
    RAISE EXCEPTION 'This Workflow record is linked to another CMS case.';
  END IF;
  INSERT INTO public.workflow_studio_case_links
    (trademark_id, workflow_record_id, series, client_code, case_number, nice_class, tm_number_norm, approved_by, verification_note)
  VALUES (p_trademark_id, p_workflow_record_id, upper(trim(p_series)), upper(trim(p_client_code)), upper(trim(p_case_number)),
    trim(p_nice_class), v_tm, v_user, trim(p_verification_note));
END;
$function$;
REVOKE ALL ON FUNCTION public.approve_workflow_studio_link(text,bigint,text,text,text,text,text,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_workflow_studio_link(text,bigint,text,text,text,text,text,text) TO authenticated;
