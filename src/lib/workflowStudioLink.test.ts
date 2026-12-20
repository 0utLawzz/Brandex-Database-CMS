import { describe, expect, it } from "vitest";
import type { TrademarkRecord } from "./api";
import { workflowStudioUrl, type WorkflowStudioLink } from "./workflowStudioLink";
const record = {id:"case-A",type:"X",clientCode:"042",caseNumber:"001",appClass:"30",caseType:"Trademark",stage:"STAGE 1",tmCprNo:"TM 001-234"} as TrademarkRecord;
const link: WorkflowStudioLink = {trademark_id:"case-A",workflow_record_id:928,series:"X",client_code:"042",case_number:"001",nice_class:"30",tm_number_norm:"001234",approved_at:"2026-12-21"};
describe("verified real Doc Studio link",()=>{
  it("opens the saved Workflow ID using the existing Studio route without autofiling or case details in the URL",()=>{
    expect(workflowStudioUrl(record,link)).toBe("https://br-workflow.vercel.app/doc-studio?caseId=928&doc=both");
  });
  it("will not open another case, mismatched folder codes, wrong TM or stopped record",()=>{
    for(const variation of [{id:"case-B"},{clientCode:"42"},{caseNumber:"002"},{tmCprNo:"001235"},{stage:"STOPPED"}]){
      expect(workflowStudioUrl({...record,...variation},link)).toBeNull();
    }
    expect(workflowStudioUrl(record,null)).toBeNull();
  });
  it("can use an approved pre-TM link when the original case identifiers stay intact",()=>{
    expect(workflowStudioUrl({...record,tmCprNo:""},{...link,tm_number_norm:""})).toContain("caseId=928");
  });
});
