/**
 * In-memory mock Supabase client used ONLY when VITE_SUPABASE_URL /
 * VITE_SUPABASE_PUBLISHABLE_KEY are not configured (e.g. local preview in AI Studio).
 * When real Supabase environment variables are present, src/lib/supabase.ts
 * exports the real createClient() instance instead.
 */

type FilterFn = (row: Record<string, any>) => boolean;
type OrderSpec = { column: string; ascending: boolean; nullsFirst?: boolean };

const DEMO_USER = {
  id: "00000000-0000-4000-8000-000000000001",
  email: "staff@brandexlaw.local",
  app_metadata: {},
  user_metadata: { display_name: "Staff Admin (Demo)" },
  aud: "authenticated",
  created_at: "2026-01-01T00:00:00.000Z",
};

const DEMO_SESSION = {
  access_token: "demo-access-token",
  refresh_token: "demo-refresh-token",
  expires_in: 3600,
  token_type: "bearer",
  user: DEMO_USER,
};

function daysAgoIso(days: number): string {
  return new Date(Date.now() - days * 86_400_000).toISOString();
}

function daysFromNowDate(days: number): string {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

function digitsOnly(val: string | null | undefined): string | null {
  const digits = String(val ?? "").replace(/\D/g, "");
  return digits || null;
}

function createInitialStore() {
  const series1Id = "10000000-0000-4000-8000-000000000001";
  const series2Id = "10000000-0000-4000-8000-000000000002";

  const client1Id = "20000000-0000-4000-8000-000000000001";
  const client2Id = "20000000-0000-4000-8000-000000000002";
  const client3Id = "20000000-0000-4000-8000-000000000003";

  const agent1Id = "30000000-0000-4000-8000-000000000001";
  const agent2Id = "30000000-0000-4000-8000-000000000002";
  const agent3Id = "30000000-0000-4000-8000-000000000003";

  const tm1Id = "40000000-0000-4000-8000-000000000001";
  const tm2Id = "40000000-0000-4000-8000-000000000002";
  const tm3Id = "40000000-0000-4000-8000-000000000003";
  const tm4Id = "40000000-0000-4000-8000-000000000004";
  const tm5Id = "40000000-0000-4000-8000-000000000005";
  const tm6Id = "40000000-0000-4000-8000-000000000006";
  const tm7Id = "40000000-0000-4000-8000-000000000007";

  const lCase1Id = "50000000-0000-4000-8000-000000000001";
  const lCase2Id = "50000000-0000-4000-8000-000000000002";
  const lCase3Id = "50000000-0000-4000-8000-000000000003";

  const trademarks = [
    {
      id: tm1Id,
      filing_date: "2026-09-10",
      type: "X",
      client_code: "BX-101",
      client_name: "AL-NOOR FOODS (PVT) LTD",
      case_number: "ANF-2026-01",
      application_name: "NOOR CRISP",
      tm_cpr_number: "612401",
      tm_cpr_number_norm: "612401",
      tm_number: "612401",
      trademark_name: "NOOR CRISP",
      client: "AL-NOOR FOODS (PVT) LTD",
      stage_status: "STAGE 3 / Published",
      file_number: "ANF-2026-01",
      class_number: "30",
      nice_class: "30",
      status: "STAGE 3",
      sub_status: "Published",
      case_type: "TRADEMARK",
      agent: "AHSAN KHAN",
      assigned_agent_id: agent1Id,
      agent_rate: 15000,
      city: "KARACHI",
      notes: "Published in Journal 892. Monitoring opposition window.",
      tm5: true,
      tm6: false,
      tm11: true,
      tm16: false,
      tm56: false,
      journal_number: "892",
      journal_date: daysFromNowDate(-25),
      journal_data: {
        found: true,
        "Application No": "612401",
        "Journal No": "892",
        "Journal Date": daysFromNowDate(-25),
        Title: "NOOR CRISP",
        Class: "30",
        "Applicant Name and Address": "AL-NOOR FOODS (PVT) LTD, KARACHI",
      },
      publication_date: daysFromNowDate(-25),
      opposition_deadline: daysFromNowDate(35),
      demand_note_received: false,
      demand_note_date: null,
      stage1_paid: true,
      stage1_paid_date: "2026-09-12",
      stage2_paid: true,
      stage2_paid_date: "2026-10-05",
      stage3_paid: false,
      stage3_paid_date: null,
      stage4_paid: false,
      stage4_paid_date: null,
      logo_path: null,
      legacy_image_url: "/branding/brandex-square-gold.png",
      created_at: daysAgoIso(45),
      updated_at: daysAgoIso(1),
      version: 2,
    },
    {
      id: tm2Id,
      filing_date: "2026-10-02",
      type: "A",
      client_code: "BX-102",
      client_name: "INDUS PHARMA LABORATORIES",
      case_number: "IPL-2026-14",
      application_name: "INDOCARE PLUS",
      tm_cpr_number: "618920",
      tm_cpr_number_norm: "618920",
      tm_number: "618920",
      trademark_name: "INDOCARE PLUS",
      client: "INDUS PHARMA LABORATORIES",
      stage_status: "STAGE 2 / Assigned",
      file_number: "IPL-2026-14",
      class_number: "5",
      nice_class: "5",
      status: "STAGE 2",
      sub_status: "Assigned",
      case_type: "TRADEMARK",
      agent: "TARIQ MAHMOOD",
      assigned_agent_id: agent2Id,
      agent_rate: 12000,
      city: "LAHORE",
      notes: "Assigned to Lahore counsel for show-cause hearing.",
      tm5: true,
      tm6: false,
      tm11: false,
      tm16: false,
      tm56: false,
      journal_number: null,
      journal_date: null,
      journal_data: null,
      publication_date: null,
      opposition_deadline: null,
      demand_note_received: false,
      demand_note_date: null,
      stage1_paid: true,
      stage1_paid_date: "2026-10-03",
      stage2_paid: false,
      stage2_paid_date: null,
      stage3_paid: false,
      stage3_paid_date: null,
      stage4_paid: false,
      stage4_paid_date: null,
      logo_path: null,
      legacy_image_url: null,
      created_at: daysAgoIso(30),
      updated_at: daysAgoIso(2),
      version: 1,
    },
    {
      id: tm3Id,
      filing_date: "2026-11-15",
      type: "N",
      client_code: "BX-103",
      client_name: "KARACHI TEXTILE MILLS",
      case_number: "KTM-2026-08",
      application_name: "SILVER WEAVE",
      tm_cpr_number: "624110",
      tm_cpr_number_norm: "624110",
      tm_number: "624110",
      trademark_name: "SILVER WEAVE",
      client: "KARACHI TEXTILE MILLS",
      stage_status: "STAGE 1 / Filing",
      file_number: "KTM-2026-08",
      class_number: "24",
      nice_class: "24",
      status: "STAGE 1",
      sub_status: "Filing",
      case_type: "TRADEMARK",
      agent: null,
      assigned_agent_id: null,
      agent_rate: null,
      city: "KARACHI",
      notes: "New TM-1 filing submitted at Karachi registry.",
      tm5: false,
      tm6: false,
      tm11: false,
      tm16: false,
      tm56: false,
      journal_number: null,
      journal_date: null,
      journal_data: null,
      publication_date: null,
      opposition_deadline: null,
      demand_note_received: false,
      demand_note_date: null,
      stage1_paid: false,
      stage1_paid_date: null,
      stage2_paid: false,
      stage2_paid_date: null,
      stage3_paid: false,
      stage3_paid_date: null,
      stage4_paid: false,
      stage4_paid_date: null,
      logo_path: null,
      legacy_image_url: null,
      created_at: daysAgoIso(12),
      updated_at: daysAgoIso(3),
      version: 1,
    },
    {
      id: tm4Id,
      filing_date: "2026-08-05",
      type: "X",
      client_code: "BX-101",
      client_name: "AL-NOOR FOODS (PVT) LTD",
      case_number: "ANF-2026-02",
      application_name: "NOOR BASMATI GOLD",
      tm_cpr_number: "605882",
      tm_cpr_number_norm: "605882",
      tm_number: "605882",
      trademark_name: "NOOR BASMATI GOLD",
      client: "AL-NOOR FOODS (PVT) LTD",
      stage_status: "STAGE 4 / CER Dispatch",
      file_number: "ANF-2026-02",
      class_number: "30",
      nice_class: "30",
      status: "STAGE 4",
      sub_status: "CER Dispatch",
      case_type: "TRADEMARK",
      agent: "AHSAN KHAN",
      assigned_agent_id: agent1Id,
      agent_rate: 15000,
      city: "ISLAMABAD",
      notes: "Registration certificate dispatched to client.",
      tm5: true,
      tm6: false,
      tm11: true,
      tm16: true,
      tm56: false,
      journal_number: "884",
      journal_date: "2026-08-25",
      journal_data: {
        found: true,
        "Application No": "605882",
        "Journal No": "884",
        "Journal Date": "2026-08-25",
        Title: "NOOR BASMATI GOLD",
        Class: "30",
      },
      publication_date: "2026-08-25",
      opposition_deadline: "2026-10-24",
      demand_note_received: true,
      demand_note_date: "2026-10-28",
      stage1_paid: true,
      stage1_paid_date: "2026-08-06",
      stage2_paid: true,
      stage2_paid_date: "2026-08-20",
      stage3_paid: true,
      stage3_paid_date: "2026-10-30",
      stage4_paid: true,
      stage4_paid_date: "2026-11-18",
      logo_path: null,
      legacy_image_url: "/branding/brandex-square-maroon.png",
      created_at: daysAgoIso(90),
      updated_at: daysAgoIso(4),
      version: 4,
    },
    {
      id: tm5Id,
      filing_date: "2026-09-22",
      type: "A",
      client_code: "BX-102",
      client_name: "INDUS PHARMA LABORATORIES",
      case_number: "IPL-2026-19",
      application_name: "VITACORE SYRUP",
      tm_cpr_number: "614905",
      tm_cpr_number_norm: "614905",
      tm_number: "614905",
      trademark_name: "VITACORE SYRUP",
      client: "INDUS PHARMA LABORATORIES",
      stage_status: "STAGE 3 / D-Note Submitted",
      file_number: "IPL-2026-19",
      class_number: "5",
      nice_class: "5",
      status: "STAGE 3",
      sub_status: "D-Note Submitted",
      case_type: "TRADEMARK",
      agent: "SANAULLAH & CO",
      assigned_agent_id: agent3Id,
      agent_rate: 10000,
      demand_note_submitted_date: daysFromNowDate(-10),
      certificate_due_date: daysFromNowDate(15),
      city: "ISLAMABAD",
      notes: "Demand note fee challan submitted; awaiting certificate.",
      tm5: true,
      tm6: false,
      tm11: false,
      tm16: true,
      tm56: false,
      journal_number: "889",
      journal_date: daysFromNowDate(-70),
      journal_data: {
        found: true,
        "Application No": "614905",
        "Journal No": "889",
        "Journal Date": daysFromNowDate(-70),
        Title: "VITACORE SYRUP",
        Class: "5",
      },
      publication_date: daysFromNowDate(-70),
      opposition_deadline: daysFromNowDate(-10),
      demand_note_received: true,
      demand_note_date: daysFromNowDate(-12),
      stage1_paid: true,
      stage1_paid_date: "2026-09-23",
      stage2_paid: true,
      stage2_paid_date: "2026-10-14",
      stage3_paid: true,
      stage3_paid_date: daysFromNowDate(-8),
      stage4_paid: false,
      stage4_paid_date: null,
      logo_path: null,
      legacy_image_url: null,
      created_at: daysAgoIso(60),
      updated_at: daysAgoIso(5),
      version: 3,
    },
    {
      id: tm6Id,
      filing_date: "2026-11-28",
      type: "N",
      client_code: "BX-103",
      client_name: "KARACHI TEXTILE MILLS",
      case_number: "KTM-2026-11",
      application_name: "ROYAL LOOM",
      tm_cpr_number: "626740",
      tm_cpr_number_norm: "626740",
      tm_number: "626740",
      trademark_name: "ROYAL LOOM",
      client: "KARACHI TEXTILE MILLS",
      stage_status: "STAGE 1 / Examination",
      file_number: "KTM-2026-11",
      class_number: "25",
      nice_class: "25",
      status: "STAGE 1",
      sub_status: "Examination",
      case_type: "TRADEMARK",
      agent: null,
      assigned_agent_id: null,
      agent_rate: null,
      city: "LAHORE",
      notes: "Examination report awaited.",
      tm5: false,
      tm6: false,
      tm11: false,
      tm16: false,
      tm56: false,
      journal_number: null,
      journal_date: null,
      journal_data: null,
      publication_date: null,
      opposition_deadline: null,
      demand_note_received: false,
      demand_note_date: null,
      stage1_paid: true,
      stage1_paid_date: "2026-11-29",
      stage2_paid: false,
      stage2_paid_date: null,
      stage3_paid: false,
      stage3_paid_date: null,
      stage4_paid: false,
      stage4_paid_date: null,
      logo_path: null,
      legacy_image_url: null,
      created_at: daysAgoIso(10),
      updated_at: daysAgoIso(2),
      version: 1,
    },
    {
      id: tm7Id,
      filing_date: "2026-07-18",
      type: "X",
      client_code: "BX-101",
      client_name: "AL-NOOR FOODS (PVT) LTD",
      case_number: "ANF-2026-05",
      application_name: "CRESCENT SPICE",
      tm_cpr_number: "599301",
      tm_cpr_number_norm: "599301",
      tm_number: "599301",
      trademark_name: "CRESCENT SPICE",
      client: "AL-NOOR FOODS (PVT) LTD",
      stage_status: "STAGE 3 / Published",
      file_number: "ANF-2026-05",
      class_number: "30",
      nice_class: "30",
      status: "STAGE 3",
      sub_status: "Published",
      case_type: "TRADEMARK",
      agent: "AHSAN KHAN",
      assigned_agent_id: agent1Id,
      agent_rate: 15000,
      city: "KARACHI",
      notes: "Opposition window elapsed; awaiting demand note from IPO.",
      tm5: true,
      tm6: false,
      tm11: false,
      tm16: false,
      tm56: false,
      journal_number: "882",
      journal_date: daysFromNowDate(-72),
      journal_data: {
        found: true,
        "Application No": "599301",
        "Journal No": "882",
        "Journal Date": daysFromNowDate(-72),
        Title: "CRESCENT SPICE",
        Class: "30",
      },
      publication_date: daysFromNowDate(-72),
      opposition_deadline: daysFromNowDate(-12),
      demand_note_received: false,
      demand_note_date: null,
      stage1_paid: true,
      stage1_paid_date: "2026-07-20",
      stage2_paid: true,
      stage2_paid_date: "2026-08-15",
      stage3_paid: false,
      stage3_paid_date: null,
      stage4_paid: false,
      stage4_paid_date: null,
      logo_path: null,
      legacy_image_url: null,
      created_at: daysAgoIso(100),
      updated_at: daysAgoIso(6),
      version: 2,
    },
  ];

  const agents = [
    {
      id: agent1Id,
      name: "AHSAN KHAN",
      city: "KARACHI",
      phone: "+92-300-5550101",
      email: "ahsan.khan@brandexlaw.local",
      notes: "Karachi IPO & Sindh High Court appearances",
      is_active: true,
      created_at: daysAgoIso(120),
      updated_at: daysAgoIso(5),
    },
    {
      id: agent2Id,
      name: "TARIQ MAHMOOD",
      city: "LAHORE",
      phone: "+92-321-5550142",
      email: "tariq.m@brandexlaw.local",
      notes: "Lahore Registry hearings",
      is_active: true,
      created_at: daysAgoIso(95),
      updated_at: daysAgoIso(10),
    },
    {
      id: agent3Id,
      name: "SANAULLAH & CO",
      city: "ISLAMABAD",
      phone: "+92-333-5550188",
      email: "sanaullah@brandexlaw.local",
      notes: "IPO Head Office filings and demand notes",
      is_active: true,
      created_at: daysAgoIso(80),
      updated_at: daysAgoIso(15),
    },
  ];

  const agent_fees = [
    {
      id: "60000000-0000-4000-8000-000000000001",
      trademark_id: tm1Id,
      agent_id: agent1Id,
      description: "Stage 2 Hearing & Acceptance Representation",
      amount_billed: 15000,
      amount_paid: 15000,
      fee_date: "2026-10-05",
      paid: true,
      paid_date: "2026-10-06",
      notes: "Settled in full",
      created_at: daysAgoIso(40),
    },
    {
      id: "60000000-0000-4000-8000-000000000002",
      trademark_id: tm2Id,
      agent_id: agent2Id,
      description: "Stage 2 Assigned Counsel Fee",
      amount_billed: 12000,
      amount_paid: 5000,
      fee_date: "2026-10-15",
      paid: false,
      paid_date: null,
      notes: "Advance paid; balance on acceptance",
      created_at: daysAgoIso(25),
    },
    {
      id: "60000000-0000-4000-8000-000000000003",
      trademark_id: tm5Id,
      agent_id: agent3Id,
      description: "Demand Note Submission & Follow-up",
      amount_billed: 10000,
      amount_paid: 0,
      fee_date: daysFromNowDate(-10),
      paid: false,
      paid_date: null,
      notes: "Pending settlement",
      created_at: daysAgoIso(10),
    },
  ];

  const trademark_workflow_history = [
    {
      id: 1,
      trademark_id: tm1Id,
      event_type: "CREATED",
      from_status: null,
      from_sub_status: null,
      to_status: "STAGE 1",
      to_sub_status: "Filing",
      event_at: daysAgoIso(45),
      changed_by: DEMO_USER.id,
    },
    {
      id: 2,
      trademark_id: tm1Id,
      event_type: "STATUS_CHANGE",
      from_status: "STAGE 2",
      from_sub_status: "Accepted",
      to_status: "STAGE 3",
      to_sub_status: "Published",
      event_at: daysAgoIso(25),
      changed_by: DEMO_USER.id,
    },
    {
      id: 3,
      trademark_id: tm2Id,
      event_type: "STATUS_CHANGE",
      from_status: "STAGE 1",
      from_sub_status: "Acknowledgment",
      to_status: "STAGE 2",
      to_sub_status: "Assigned",
      event_at: daysAgoIso(14),
      changed_by: DEMO_USER.id,
    },
  ];

  const audit_logs: Array<{
    id: number;
    changed_at: string;
    changed_by: string;
    action: string;
    trademark_id: string;
    old_record: Record<string, any> | null;
    new_record: Record<string, any> | null;
  }> = [
    {
      id: 101,
      changed_at: daysAgoIso(1),
      changed_by: DEMO_USER.email,
      action: "UPDATE",
      trademark_id: tm1Id,
      old_record: { case_number: "ANF-2026-01", status: "STAGE 2", sub_status: "Accepted" },
      new_record: {
        case_number: "ANF-2026-01",
        tm_cpr_number: "612401",
        application_name: "NOOR CRISP",
        client_code: "BX-101",
        type: "X",
        status: "STAGE 3",
        sub_status: "Published",
      },
    },
    {
      id: 102,
      changed_at: daysAgoIso(2),
      changed_by: DEMO_USER.email,
      action: "UPDATE",
      trademark_id: tm2Id,
      old_record: { case_number: "IPL-2026-14", status: "STAGE 1", sub_status: "Acknowledgment" },
      new_record: {
        case_number: "IPL-2026-14",
        tm_cpr_number: "618920",
        application_name: "INDOCARE PLUS",
        client_code: "BX-102",
        type: "A",
        status: "STAGE 2",
        sub_status: "Assigned",
      },
    },
    {
      id: 103,
      changed_at: daysAgoIso(3),
      changed_by: DEMO_USER.email,
      action: "INSERT",
      trademark_id: tm3Id,
      old_record: null,
      new_record: {
        case_number: "KTM-2026-08",
        tm_cpr_number: "624110",
        application_name: "SILVER WEAVE",
        client_code: "BX-103",
        type: "N",
        status: "STAGE 1",
        sub_status: "Filing",
      },
    },
  ];

  const ledger_series = [
    { id: series1Id, code: "BX", name: "Brandex General Series", prefix: "BX-", sort_order: 1, is_active: true, created_at: daysAgoIso(120) },
    { id: series2Id, code: "IP", name: "Corporate Pharma Series", prefix: "IP-", sort_order: 2, is_active: true, created_at: daysAgoIso(120) },
  ];

  const ledger_clients = [
    {
      id: client1Id,
      series_id: series1Id,
      client_code: "BX-101",
      client_name: "AL-NOOR FOODS (PVT) LTD",
      city: "KARACHI",
      email: "legal@alnoorfoods.local",
      phone: "+92-21-5550190",
      header_balance: 0,
      bank_name: "Meezan Bank",
      bank_account: "0102-0104556789",
      bank_iban: "PK00MEZN0001020104556789",
      notes: "Retainer client",
      is_active: true,
      created_at: daysAgoIso(120),
      updated_at: daysAgoIso(1),
    },
    {
      id: client2Id,
      series_id: series2Id,
      client_code: "BX-102",
      client_name: "INDUS PHARMA LABORATORIES",
      city: "LAHORE",
      email: "ip@induspharma.local",
      phone: "+92-42-5550210",
      header_balance: 0,
      bank_name: "HBL",
      bank_account: "0042-7901234503",
      bank_iban: "PK00HABB0000427901234503",
      notes: "Monthly consolidated billing",
      is_active: true,
      created_at: daysAgoIso(90),
      updated_at: daysAgoIso(2),
    },
    {
      id: client3Id,
      series_id: series1Id,
      client_code: "BX-103",
      client_name: "KARACHI TEXTILE MILLS",
      city: "KARACHI",
      email: "accounts@karachitextile.local",
      phone: "+92-21-5550882",
      header_balance: 0,
      bank_name: null,
      bank_account: null,
      bank_iban: null,
      notes: null,
      is_active: true,
      created_at: daysAgoIso(30),
      updated_at: daysAgoIso(3),
    },
  ];

  const ledger_client_stage_rates = [
    { id: "70000000-0000-4000-8000-000000000001", client_id: client1Id, stage: "S1", amount: 25000 },
    { id: "70000000-0000-4000-8000-000000000002", client_id: client1Id, stage: "S2", amount: 20000 },
    { id: "70000000-0000-4000-8000-000000000003", client_id: client1Id, stage: "S3", amount: 30000 },
    { id: "70000000-0000-4000-8000-000000000004", client_id: client1Id, stage: "S4", amount: 15000 },
    { id: "70000000-0000-4000-8000-000000000005", client_id: client2Id, stage: "S1", amount: 30000 },
    { id: "70000000-0000-4000-8000-000000000006", client_id: client2Id, stage: "S2", amount: 25000 },
    { id: "70000000-0000-4000-8000-000000000007", client_id: client2Id, stage: "S3", amount: 35000 },
    { id: "70000000-0000-4000-8000-000000000008", client_id: client2Id, stage: "S4", amount: 20000 },
  ];

  const ledger_cases = [
    {
      id: lCase1Id,
      client_id: client1Id,
      cms_trademark_id: tm1Id,
      reconciliation_status: "approved_link",
      tm_no: "612401",
      tm_no_normalized: "612401",
      case_ref: "ANF-2026-01",
      application_name: "NOOR CRISP",
      folder_no: "ANF-2026-01",
      notes: "Linked to CMS record 612401",
      status: "open",
      created_at: daysAgoIso(45),
      updated_at: daysAgoIso(1),
    },
    {
      id: lCase2Id,
      client_id: client2Id,
      cms_trademark_id: tm2Id,
      reconciliation_status: "approved_link",
      tm_no: "618920",
      tm_no_normalized: "618920",
      case_ref: "IPL-2026-14",
      application_name: "INDOCARE PLUS",
      folder_no: "IPL-2026-14",
      notes: "Linked to CMS record 618920",
      status: "open",
      created_at: daysAgoIso(30),
      updated_at: daysAgoIso(2),
    },
    {
      id: lCase3Id,
      client_id: client3Id,
      cms_trademark_id: tm3Id,
      reconciliation_status: "approved_link",
      tm_no: "624110",
      tm_no_normalized: "624110",
      case_ref: "KTM-2026-08",
      application_name: "SILVER WEAVE",
      folder_no: "KTM-2026-08",
      notes: null,
      status: "open",
      created_at: daysAgoIso(12),
      updated_at: daysAgoIso(3),
    },
  ];

  const ledger_entries = [
    {
      id: "80000000-0000-4000-8000-000000000001",
      client_id: client1Id,
      case_id: lCase1Id,
      entry_date: "2026-09-10",
      entry_type: "charge",
      stage: "S1",
      amount_due: 25000,
      amount_received: 0,
      payment_method: null,
      bank_name: null,
      cheque_no: null,
      receipt_no: null,
      details: "Stage 1 Filing Fee",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(45),
      created_by: DEMO_USER.id,
    },
    {
      id: "80000000-0000-4000-8000-000000000002",
      client_id: client1Id,
      case_id: lCase1Id,
      entry_date: "2026-09-12",
      entry_type: "receiving",
      stage: "S1",
      amount_due: 0,
      amount_received: 25000,
      payment_method: "bank_transfer",
      bank_name: "Meezan Bank",
      cheque_no: null,
      receipt_no: "BX-RCP-0001",
      details: "Stage 1 Filing Payment Cleared",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(43),
      created_by: DEMO_USER.id,
    },
    {
      id: "80000000-0000-4000-8000-000000000003",
      client_id: client1Id,
      case_id: lCase1Id,
      entry_date: "2026-10-02",
      entry_type: "charge",
      stage: "S2",
      amount_due: 20000,
      amount_received: 0,
      payment_method: null,
      bank_name: null,
      cheque_no: null,
      receipt_no: null,
      details: "Stage 2 Hearing & Acceptance Fee",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(32),
      created_by: DEMO_USER.id,
    },
    {
      id: "80000000-0000-4000-8000-000000000004",
      client_id: client1Id,
      case_id: lCase1Id,
      entry_date: "2026-10-05",
      entry_type: "receiving",
      stage: "S2",
      amount_due: 0,
      amount_received: 20000,
      payment_method: "cheque",
      bank_name: "Meezan Bank",
      cheque_no: "CHQ-88412",
      receipt_no: "BX-RCP-0002",
      details: "Stage 2 Payment Cleared",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(30),
      created_by: DEMO_USER.id,
    },
    {
      id: "80000000-0000-4000-8000-000000000005",
      client_id: client2Id,
      case_id: lCase2Id,
      entry_date: "2026-10-02",
      entry_type: "charge",
      stage: "S1",
      amount_due: 30000,
      amount_received: 0,
      payment_method: null,
      bank_name: null,
      cheque_no: null,
      receipt_no: null,
      details: "Stage 1 Filing Fee",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(30),
      created_by: DEMO_USER.id,
    },
    {
      id: "80000000-0000-4000-8000-000000000006",
      client_id: client2Id,
      case_id: lCase2Id,
      entry_date: "2026-10-03",
      entry_type: "receiving",
      stage: "S1",
      amount_due: 0,
      amount_received: 30000,
      payment_method: "bank_transfer",
      bank_name: "HBL",
      cheque_no: null,
      receipt_no: "BX-RCP-0003",
      details: "Stage 1 Payment Cleared",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(29),
      created_by: DEMO_USER.id,
    },
    {
      id: "80000000-0000-4000-8000-000000000007",
      client_id: client3Id,
      case_id: lCase3Id,
      entry_date: "2026-11-15",
      entry_type: "charge",
      stage: "S1",
      amount_due: 25000,
      amount_received: 0,
      payment_method: null,
      bank_name: null,
      cheque_no: null,
      receipt_no: null,
      details: "Stage 1 Filing Fee (Pending)",
      notes: null,
      voided_at: null,
      void_reason: null,
      created_at: daysAgoIso(12),
      created_by: DEMO_USER.id,
    },
  ];

  const form_registry = [
    {
      id: "90000000-0000-4000-8000-000000000001",
      serial_number: "FR-001",
      office: "KARACHI",
      tm_number: "612401",
      tm_number_norm: "612401",
      nice_class: "30",
      form_type: "tm5",
      status: "FILED",
      form_date: "2026-09-18",
    },
    {
      id: "90000000-0000-4000-8000-000000000002",
      serial_number: "FR-002",
      office: "KARACHI",
      tm_number: "612401",
      tm_number_norm: "612401",
      nice_class: "30",
      form_type: "tm11",
      status: "FILED",
      form_date: "2026-10-08",
    },
    {
      id: "90000000-0000-4000-8000-000000000003",
      serial_number: "FR-003",
      office: "LAHORE",
      tm_number: "618920",
      tm_number_norm: "618920",
      nice_class: "5",
      form_type: "tm5",
      status: "FILED",
      form_date: "2026-10-12",
    },
  ];

  const journal_registry = [
    {
      id: "a0000000-0000-4000-8000-000000000001",
      journal_no: "892",
      journal_date: daysFromNowDate(-25),
      application_no: "612401",
      application_no_norm: "612401",
      nice_class: "30",
      applicant: "AL-NOOR FOODS (PVT) LTD",
      agent: "AHSAN KHAN",
      date_of_filing: "2026-09-10",
      generated_doc: "JOURNAL-892-P44",
    },
  ];

  return {
    profiles: [
      {
        user_id: DEMO_USER.id,
        email: DEMO_USER.email,
        display_name: "Staff Admin (Demo)",
        role: "admin",
      },
    ],
    clients: [
      { code: "BX-101", name: "AL-NOOR FOODS (PVT) LTD" },
      { code: "BX-102", name: "INDUS PHARMA LABORATORIES" },
      { code: "BX-103", name: "KARACHI TEXTILE MILLS" },
      { code: "BX-104", name: "LAHORE TECH SOLUTIONS" },
    ],
    trademarks,
    agents,
    agent_fees,
    trademark_workflow_history,
    audit_logs,
    form_registry,
    journal_registry,
    trademark_files: [] as Record<string, any>[],
    opposition_events: [] as Record<string, any>[],
    app_settings: [] as Record<string, any>[],
    ledger_series,
    ledger_clients,
    ledger_client_stage_rates,
    ledger_cases,
    ledger_entries,
  };
}

export function createMockSupabaseClient() {
  const store = createInitialStore();
  const storageFiles = new Map<string, string>();
  let currentSession: typeof DEMO_SESSION | null = DEMO_SESSION;
  let receiptSeq = 4;
  let nextNumericId = 200;
  const authListeners = new Set<(event: string, session: typeof DEMO_SESSION | null) => void>();

  const notifyAuth = (event: string) => {
    authListeners.forEach((listener) => {
      try {
        listener(event, currentSession);
      } catch {
        // Ignore listener errors
      }
    });
  };

  const getTableRows = (table: string): Record<string, any>[] => {
    if (table === "agent_summary") {
      return store.agents.map((agent) => {
        const fees = store.agent_fees.filter((f) => f.agent_id === agent.id);
        const casesSet = new Set(fees.map((f) => f.trademark_id));
        const totalBilled = fees.reduce((s, f) => s + Number(f.amount_billed || 0), 0);
        const totalPaid = fees.reduce((s, f) => s + Number(f.amount_paid || 0), 0);
        const unpaidEntries = fees.filter((f) => !f.paid && Number(f.amount_billed || 0) > Number(f.amount_paid || 0)).length;
        return {
          id: agent.id,
          name: agent.name,
          city: agent.city,
          phone: agent.phone,
          email: agent.email,
          is_active: agent.is_active,
          cases_with_fees: casesSet.size,
          total_billed: totalBilled,
          total_paid: totalPaid,
          balance_due: Math.max(0, totalBilled - totalPaid),
          unpaid_entries: unpaidEntries,
        };
      });
    }
    return ((store as Record<string, any[]>)[table] ??= []);
  };

  const enrichRow = (table: string, row: Record<string, any>, selectStr: string): Record<string, any> => {
    const copy = { ...row };
    if (table === "agent_fees") {
      if (selectStr.includes("agents(")) {
        const ag = store.agents.find((a) => a.id === row.agent_id);
        copy.agents = ag ? { name: ag.name } : null;
      }
      if (selectStr.includes("trademarks(")) {
        const tm = store.trademarks.find((t) => t.id === row.trademark_id);
        copy.trademarks = tm ? { case_number: tm.case_number, application_name: tm.application_name } : null;
      }
    } else if (table === "trademark_workflow_history" && selectStr.includes("profiles")) {
      const p = store.profiles.find((pr) => pr.user_id === row.changed_by);
      copy.profiles = p ? { display_name: p.display_name } : { display_name: "Staff Admin (Demo)" };
    } else if (table === "ledger_clients" && selectStr.includes("ledger_series")) {
      const s = store.ledger_series.find((sr) => sr.id === row.series_id);
      copy.ledger_series = s ? { ...s } : null;
    } else if (table === "ledger_cases" && selectStr.includes("ledger_clients")) {
      const c = store.ledger_clients.find((cl) => cl.id === row.client_id);
      copy.ledger_clients = c ? { client_code: c.client_code, client_name: c.client_name } : null;
    } else if (table === "ledger_entries") {
      if (selectStr.includes("ledger_clients")) {
        const c = store.ledger_clients.find((cl) => cl.id === row.client_id);
        copy.ledger_clients = c
          ? { client_code: c.client_code, client_name: c.client_name, city: c.city, phone: c.phone, email: c.email }
          : null;
      }
      if (selectStr.includes("ledger_cases")) {
        const lc = store.ledger_cases.find((cs) => cs.id === row.case_id);
        copy.ledger_cases = lc
          ? { id: lc.id, tm_no: lc.tm_no, folder_no: lc.folder_no, application_name: lc.application_name }
          : null;
      }
    }
    return copy;
  };

  const ilikeMatch = (value: unknown, pattern: string): boolean => {
    if (value === null || value === undefined) return false;
    const str = String(value).toLowerCase();
    const escaped = pattern
      .toLowerCase()
      .replace(/[.*+?^${}()|[\]\\]/g, "\\$&")
      .replace(/%/g, ".*")
      .replace(/_/g, ".");
    return new RegExp(`^${escaped}$`, "i").test(str);
  };

  const parseOrClause = (clause: string): FilterFn => {
    const parts = clause.split(".");
    const col = parts[0];
    const op = parts[1];
    const val = parts.slice(2).join(".");
    return (row) => {
      if (op === "ilike") return ilikeMatch(row[col], val);
      if (op === "eq") return String(row[col] ?? "") === val;
      if (op === "is" && val === "null") return row[col] === null || row[col] === undefined;
      return true;
    };
  };

  const syncTrademarkPaymentFlags = (trademarkId: string) => {
    const tm = store.trademarks.find((t) => t.id === trademarkId);
    if (!tm) return;
    const linked = store.ledger_cases.filter(
      (c) => c.cms_trademark_id === trademarkId && c.reconciliation_status === "approved_link",
    );
    if (!linked.length) return;
    const caseIds = new Set(linked.map((l) => l.id));
    const entries = store.ledger_entries.filter((e) => e.case_id && caseIds.has(e.case_id) && !e.voided_at);

    for (const [stageKey, flagField, dateField] of [
      ["S1", "stage1_paid", "stage1_paid_date"],
      ["S2", "stage2_paid", "stage2_paid_date"],
      ["S3", "stage3_paid", "stage3_paid_date"],
      ["S4", "stage4_paid", "stage4_paid_date"],
    ] as const) {
      const stageRows = entries.filter((e) => e.stage === stageKey);
      const due = stageRows.filter((e) => e.entry_type === "charge").reduce((s, e) => s + Number(e.amount_due || 0), 0);
      const rec = stageRows.filter((e) => e.entry_type === "receiving").reduce((s, e) => s + Number(e.amount_received || 0), 0);
      const paid = due > 0 && rec >= due;
      (tm as any)[flagField] = paid;
      if (paid) {
        const last = stageRows.filter((e) => e.entry_type === "receiving").pop();
        (tm as any)[dateField] = last?.entry_date ?? new Date().toISOString().slice(0, 10);
      } else {
        (tm as any)[dateField] = null;
      }
    }
  };

  const createQueryBuilder = (table: string) => {
    let op: "select" | "insert" | "update" | "upsert" | "delete" = "select";
    let selectCols = "*";
    let countMode: string | undefined;
    let headOnly = false;
    let mutationPayload: any = null;
    let upsertOpts: { onConflict?: string; ignoreDuplicates?: boolean } = {};
    let filters: FilterFn[] = [];
    let orders: OrderSpec[] = [];
    let rangeSpec: [number, number] | null = null;
    let limitNum: number | null = null;
    let singleMode: "single" | "maybeSingle" | null = null;

    const execute = async (): Promise<{ data: any; error: any; count?: number | null }> => {
      try {
        const rows = getTableRows(table);

        if (op === "insert") {
          const items = Array.isArray(mutationPayload) ? mutationPayload : [mutationPayload];
          const inserted: Record<string, any>[] = [];
          for (const raw of items) {
            const now = new Date().toISOString();
            const record: Record<string, any> = {
              id: raw.id ?? (table === "audit_logs" || table === "trademark_workflow_history" ? ++nextNumericId : crypto.randomUUID()),
              created_at: raw.created_at ?? now,
              updated_at: raw.updated_at ?? now,
              ...raw,
            };
            if (table === "trademarks") {
              record.version = record.version ?? 1;
              record.tm_cpr_number_norm = digitsOnly(record.tm_cpr_number);
              record.tm_number = record.tm_cpr_number ?? null;
              record.trademark_name = record.application_name ?? null;
              record.client = record.client_name ?? null;
              record.file_number = record.case_number ?? null;
              record.class_number = record.nice_class ?? null;
              record.stage_status = `${record.status}${record.sub_status ? ` / ${record.sub_status}` : ""}`;
              store.audit_logs.unshift({
                id: ++nextNumericId,
                changed_at: now,
                changed_by: currentSession?.user?.email ?? DEMO_USER.email,
                action: "INSERT",
                trademark_id: record.id,
                old_record: null,
                new_record: { ...record },
              });
              store.trademark_workflow_history.unshift({
                id: ++nextNumericId,
                trademark_id: record.id,
                event_type: "CREATED",
                from_status: null,
                from_sub_status: null,
                to_status: record.status,
                to_sub_status: record.sub_status ?? null,
                event_at: now,
                changed_by: currentSession?.user?.id ?? DEMO_USER.id,
              });
            }
            if (table === "opposition_events") {
              record.extension_used = record.extension_used ?? false;
              record.tm56_submitted_date = record.tm56_submitted_date ?? null;
            }
            rows.push(record);
            inserted.push(enrichRow(table, record, selectCols));
          }
          if (singleMode === "single") return { data: inserted[0] ?? null, error: inserted[0] ? null : { message: "Insert failed" } };
          if (singleMode === "maybeSingle") return { data: inserted[0] ?? null, error: null };
          return { data: inserted, error: null };
        }

        if (op === "upsert") {
          const items = Array.isArray(mutationPayload) ? mutationPayload : [mutationPayload];
          const conflictCols = (upsertOpts.onConflict ?? "id").split(",").map((c) => c.trim());
          const affected: Record<string, any>[] = [];
          for (const raw of items) {
            const match = rows.find((existing) =>
              conflictCols.every((c) => String(existing[c] ?? "") === String(raw[c] ?? "")),
            );
            const now = new Date().toISOString();
            if (match) {
              if (!upsertOpts.ignoreDuplicates) {
                Object.assign(match, raw, { updated_at: raw.updated_at ?? now });
                affected.push(enrichRow(table, match, selectCols));
              }
            } else {
              const record = {
                id: raw.id ?? crypto.randomUUID(),
                created_at: raw.created_at ?? now,
                updated_at: raw.updated_at ?? now,
                ...raw,
              };
              rows.push(record);
              affected.push(enrichRow(table, record, selectCols));
            }
          }
          if (singleMode === "single") return { data: affected[0] ?? null, error: null };
          if (singleMode === "maybeSingle") return { data: affected[0] ?? null, error: null };
          return { data: affected, error: null };
        }

        if (op === "update") {
          const matching = rows.filter((row) => filters.every((fn) => fn(row)));
          const now = new Date().toISOString();
          const updated: Record<string, any>[] = [];
          for (const row of matching) {
            const prev = { ...row };
            Object.assign(row, mutationPayload, { updated_at: now });
            if (table === "trademarks") {
              row.version = (Number(prev.version) || 1) + 1;
              if (mutationPayload.tm_cpr_number !== undefined) {
                row.tm_cpr_number_norm = digitsOnly(row.tm_cpr_number);
                row.tm_number = row.tm_cpr_number;
              }
              if (mutationPayload.application_name !== undefined) row.trademark_name = row.application_name;
              if (mutationPayload.client_name !== undefined) row.client = row.client_name;
              if (mutationPayload.case_number !== undefined) row.file_number = row.case_number;
              if (mutationPayload.nice_class !== undefined) row.class_number = row.nice_class;
              row.stage_status = `${row.status}${row.sub_status ? ` / ${row.sub_status}` : ""}`;

              if (
                mutationPayload.sub_status === "D-Note Submitted" &&
                prev.sub_status !== "D-Note Submitted"
              ) {
                const subDate = new Date().toISOString().slice(0, 10);
                row.demand_note_submitted_date = subDate;
                row.certificate_due_date = daysFromNowDate(25);
              }
              if (prev.status !== row.status || prev.sub_status !== row.sub_status) {
                store.trademark_workflow_history.unshift({
                  id: ++nextNumericId,
                  trademark_id: row.id,
                  event_type: "STATUS_CHANGE",
                  from_status: prev.status,
                  from_sub_status: prev.sub_status,
                  to_status: row.status,
                  to_sub_status: row.sub_status ?? null,
                  event_at: now,
                  changed_by: currentSession?.user?.id ?? DEMO_USER.id,
                });
              }
              store.audit_logs.unshift({
                id: ++nextNumericId,
                changed_at: now,
                changed_by: currentSession?.user?.email ?? DEMO_USER.email,
                action: "UPDATE",
                trademark_id: row.id,
                old_record: prev,
                new_record: { ...row },
              });
            }
            updated.push(enrichRow(table, row, selectCols));
          }
          if (singleMode === "single") {
            return updated[0]
              ? { data: updated[0], error: null }
              : { data: null, error: { message: "Record not found" } };
          }
          if (singleMode === "maybeSingle") return { data: updated[0] ?? null, error: null };
          return { data: updated, error: null };
        }

        if (op === "delete") {
          const remaining: Record<string, any>[] = [];
          const deleted: Record<string, any>[] = [];
          for (const row of rows) {
            if (filters.every((fn) => fn(row))) {
              deleted.push(row);
            } else {
              remaining.push(row);
            }
          }
          (store as Record<string, any[]>)[table] = remaining;
          return { data: deleted, error: null };
        }

        // SELECT
        let result = rows.filter((row) => filters.every((fn) => fn(row)));
        const totalCount = result.length;

        if (orders.length > 0) {
          result = [...result].sort((a, b) => {
            for (const { column, ascending, nullsFirst } of orders) {
              const av = a[column];
              const bv = b[column];
              if (av === bv) continue;
              if (av === null || av === undefined) return nullsFirst ? -1 : 1;
              if (bv === null || bv === undefined) return nullsFirst ? 1 : -1;
              const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
              if (cmp !== 0) return ascending ? cmp : -cmp;
            }
            return 0;
          });
        }

        if (rangeSpec) {
          result = result.slice(rangeSpec[0], rangeSpec[1] + 1);
        } else if (limitNum !== null) {
          result = result.slice(0, limitNum);
        }

        const mapped = headOnly ? [] : result.map((row) => enrichRow(table, row, selectCols));
        if (singleMode === "single") {
          if (!mapped[0]) return { data: null, error: { message: "Row not found" }, count: totalCount };
          return { data: mapped[0], error: null, count: totalCount };
        }
        if (singleMode === "maybeSingle") {
          return { data: mapped[0] ?? null, error: null, count: totalCount };
        }
        return {
          data: mapped,
          error: null,
          count: countMode ? totalCount : undefined,
        };
      } catch (err: any) {
        return { data: null, error: { message: err?.message ?? "Mock query error" }, count: 0 };
      }
    };

    const builder: any = {
      select(cols = "*", opts?: { count?: string; head?: boolean }) {
        if (op === "select") {
          selectCols = cols;
          countMode = opts?.count;
          headOnly = Boolean(opts?.head);
        } else {
          selectCols = cols;
        }
        return builder;
      },
      insert(payload: any) {
        op = "insert";
        mutationPayload = payload;
        return builder;
      },
      update(payload: any) {
        op = "update";
        mutationPayload = payload;
        return builder;
      },
      upsert(payload: any, opts?: { onConflict?: string; ignoreDuplicates?: boolean }) {
        op = "upsert";
        mutationPayload = payload;
        upsertOpts = opts ?? {};
        return builder;
      },
      delete() {
        op = "delete";
        return builder;
      },
      eq(col: string, val: any) {
        filters.push((row) => row[col] === val);
        return builder;
      },
      neq(col: string, val: any) {
        filters.push((row) => row[col] !== val);
        return builder;
      },
      in(col: string, vals: any[]) {
        const set = new Set(vals);
        filters.push((row) => set.has(row[col]));
        return builder;
      },
      ilike(col: string, pattern: string) {
        filters.push((row) => ilikeMatch(row[col], pattern));
        return builder;
      },
      gte(col: string, val: any) {
        filters.push((row) => row[col] !== null && row[col] !== undefined && String(row[col]) >= String(val));
        return builder;
      },
      lte(col: string, val: any) {
        filters.push((row) => row[col] !== null && row[col] !== undefined && String(row[col]) <= String(val));
        return builder;
      },
      not(col: string, operator: string, val: any) {
        if (operator === "is" && val === null) {
          filters.push((row) => row[col] !== null && row[col] !== undefined);
        } else if (operator === "eq") {
          filters.push((row) => row[col] !== val);
        }
        return builder;
      },
      is(col: string, val: any) {
        filters.push((row) => (val === null ? row[col] === null || row[col] === undefined : row[col] === val));
        return builder;
      },
      or(expr: string) {
        const predicates = expr.split(",").map((p) => parseOrClause(p.trim()));
        filters.push((row) => predicates.some((fn) => fn(row)));
        return builder;
      },
      order(column: string, opts?: { ascending?: boolean; nullsFirst?: boolean }) {
        orders.push({ column, ascending: opts?.ascending ?? true, nullsFirst: opts?.nullsFirst });
        return builder;
      },
      range(from: number, to: number) {
        rangeSpec = [from, to];
        return builder;
      },
      limit(n: number) {
        limitNum = n;
        return builder;
      },
      single() {
        singleMode = "single";
        return builder;
      },
      maybeSingle() {
        singleMode = "maybeSingle";
        return builder;
      },
      then(resolve: (val: any) => any, reject?: (err: any) => any) {
        return execute().then(resolve, reject);
      },
    };

    return builder;
  };

  return {
    auth: {
      async getSession() {
        return { data: { session: currentSession }, error: null };
      },
      async getUser() {
        return { data: { user: currentSession?.user ?? null }, error: null };
      },
      onAuthStateChange(callback: (event: string, session: typeof DEMO_SESSION | null) => void) {
        authListeners.add(callback);
        return {
          data: {
            subscription: {
              unsubscribe: () => {
                authListeners.delete(callback);
              },
            },
          },
        };
      },
      async signInWithPassword({ email }: { email: string; password: string }) {
        currentSession = {
          ...DEMO_SESSION,
          user: { ...DEMO_USER, email: email || DEMO_USER.email },
        };
        notifyAuth("SIGNED_IN");
        return { data: { session: currentSession, user: currentSession.user }, error: null };
      },
      async signOut() {
        currentSession = null;
        notifyAuth("SIGNED_OUT");
        return { error: null };
      },
    },

    from(table: string) {
      return createQueryBuilder(table);
    },

    async rpc(fnName: string, args: Record<string, any> = {}) {
      if (fnName === "run_journal_match") {
        let matched = 0;
        for (const tm of store.trademarks) {
          const norm = digitsOnly(tm.tm_cpr_number);
          const jr = store.journal_registry.find((j) => j.application_no_norm === norm);
          if (jr) {
            tm.journal_number = jr.journal_no;
            tm.journal_date = jr.journal_date ?? "";
            tm.publication_date = jr.journal_date ?? tm.publication_date;
            matched += 1;
          }
        }
        return {
          data: {
            matched_trademarks: matched,
            message: `Matched ${matched} trademark(s) against journal registry (demo mode).`,
            ran_at: new Date().toISOString(),
            status: "ok",
          },
          error: null,
        };
      }

      if (fnName === "run_form_match") {
        const counts = { total: 0, tm5: 0, tm6: 0, tm11: 0, tm16: 0, tm56: 0 };
        for (const tm of store.trademarks) {
          const norm = digitsOnly(tm.tm_cpr_number);
          const forms = store.form_registry.filter((f) => f.tm_number_norm === norm);
          for (const f of forms) {
            if (f.form_type === "tm5") { tm.tm5 = true; counts.tm5++; counts.total++; }
            if (f.form_type === "tm6") { tm.tm6 = true; counts.tm6++; counts.total++; }
            if (f.form_type === "tm11") { tm.tm11 = true; counts.tm11++; counts.total++; }
            if (f.form_type === "tm16") { tm.tm16 = true; counts.tm16++; counts.total++; }
            if (f.form_type === "tm56") { tm.tm56 = true; counts.tm56++; counts.total++; }
          }
        }
        return { data: { ...counts, message: "Form match completed (demo mode)." }, error: null };
      }

      if (fnName === "record_agent_payment") {
        const fee = store.agent_fees.find((f) => f.id === args.p_fee_id);
        if (!fee) return { data: null, error: { message: "Agent fee entry not found." } };
        const amt = Number(args.p_amount || 0);
        const outstanding = Number(fee.amount_billed || 0) - Number(fee.amount_paid || 0);
        if (amt <= 0 || amt > outstanding) {
          return { data: null, error: { message: "Payment amount exceeds outstanding balance." } };
        }
        fee.amount_paid = Number(fee.amount_paid || 0) + amt;
        if (fee.amount_paid >= Number(fee.amount_billed || 0)) {
          fee.paid = true;
          fee.paid_date = new Date().toISOString().slice(0, 10);
        }
        return { data: fee, error: null };
      }

      if (fnName === "link_ledger_case_to_trademark") {
        const lc = store.ledger_cases.find((c) => c.id === args.p_ledger_case_id);
        if (!lc) return { data: null, error: { message: "Ledger case not found." } };
        lc.cms_trademark_id = args.p_trademark_id;
        lc.reconciliation_status = "approved_link";
        syncTrademarkPaymentFlags(args.p_trademark_id);
        return { data: lc, error: null };
      }

      if (fnName === "record_client_receipt") {
        const lc = store.ledger_cases.find(
          (c) => c.cms_trademark_id === args.p_trademark_id && c.reconciliation_status === "approved_link",
        );
        if (!lc) return { data: null, error: { message: "No approved Ledger case link for this trademark." } };
        const receiptNo = args.p_receipt_no || `BX-RCP-${String(++receiptSeq).padStart(4, "0")}`;
        const entry = {
          id: crypto.randomUUID(),
          client_id: lc.client_id,
          case_id: lc.id,
          entry_date: args.p_entry_date || new Date().toISOString().slice(0, 10),
          entry_type: "receiving" as const,
          stage: args.p_stage,
          amount_due: 0,
          amount_received: Number(args.p_amount || 0),
          payment_method: args.p_payment_method || "cash",
          bank_name: args.p_bank_name || null,
          cheque_no: args.p_cheque_no || null,
          receipt_no: receiptNo,
          details: args.p_details || `${args.p_stage} Receipt`,
          notes: args.p_notes || null,
          voided_at: null,
          void_reason: null,
          created_at: new Date().toISOString(),
          created_by: DEMO_USER.id,
        };
        store.ledger_entries.push(entry);
        syncTrademarkPaymentFlags(args.p_trademark_id);
        return { data: entry, error: null };
      }

      if (fnName === "record_ledger_receiving") {
        const receiptNo = `BX-RCP-${String(++receiptSeq).padStart(4, "0")}`;
        const entryDate = args.p_entry_date || new Date().toISOString().slice(0, 10);
        const entry = {
          id: crypto.randomUUID(),
          client_id: args.p_client_id,
          case_id: args.p_case_id || null,
          entry_date: entryDate,
          entry_type: "receiving" as const,
          stage: args.p_stage || null,
          amount_due: 0,
          amount_received: Number(args.p_amount || 0),
          payment_method: args.p_payment_method || "Cash",
          bank_name: null,
          cheque_no: null,
          receipt_no: receiptNo,
          details: args.p_details || null,
          notes: args.p_notes || null,
          voided_at: null,
          void_reason: null,
          created_at: new Date().toISOString(),
          created_by: DEMO_USER.id,
        };
        store.ledger_entries.push(entry);
        if (args.p_case_id) {
          const lc = store.ledger_cases.find((c) => c.id === args.p_case_id);
          if (lc?.cms_trademark_id) syncTrademarkPaymentFlags(lc.cms_trademark_id);
        }
        return {
          data: {
            id: entry.id,
            receipt_no: receiptNo,
            amount: entry.amount_received,
            stage: entry.stage,
            entry_date: entryDate,
          },
          error: null,
        };
      }

      if (fnName === "void_client_receipt") {
        const entry = store.ledger_entries.find((e) => e.id === args.p_entry_id);
        if (!entry) return { data: null, error: { message: "Entry not found." } };
        entry.voided_at = new Date().toISOString();
        entry.void_reason = args.p_reason || "Voided";
        if (entry.case_id) {
          const lc = store.ledger_cases.find((c) => c.id === entry.case_id);
          if (lc?.cms_trademark_id) syncTrademarkPaymentFlags(lc.cms_trademark_id);
        }
        return { data: entry, error: null };
      }

      return { data: null, error: null };
    },

    storage: {
      from(_bucket: string) {
        return {
          async upload(path: string, file: File) {
            const url = typeof URL !== "undefined" && typeof URL.createObjectURL === "function"
              ? URL.createObjectURL(file)
              : "";
            storageFiles.set(path, url);
            return { data: { path }, error: null };
          },
          async remove(paths: string[]) {
            paths.forEach((p) => storageFiles.delete(p));
            return { data: paths, error: null };
          },
          async createSignedUrl(path: string, _expiresIn: number) {
            return { data: { signedUrl: storageFiles.get(path) || "/branding/brandex-square-gold.png" }, error: null };
          },
          async createSignedUrls(paths: string[], _expiresIn: number) {
            return {
              data: paths.map((p) => ({
                path: p,
                signedUrl: storageFiles.get(p) || "/branding/brandex-square-gold.png",
              })),
              error: null,
            };
          },
        };
      },
    },

    functions: {
      async invoke(_fnName: string, _opts?: any) {
        return { data: { payments: {} }, error: null };
      },
    },
  };
}
