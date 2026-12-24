import { X, Printer, CheckCircle } from "lucide-react";

interface ReceiptPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  receipt: {
    receipt_no?: string;
    receiptNo?: string;
    caseTitle?: string;
    appName?: string;
    tmNumber?: string | null;
    clientCode?: string | null;
    amount?: number | string;
    stage?: string;
    entry_date?: string;
    entryDate?: string;
    payment_method?: string;
    paymentMethod?: string;
    bank_name?: string;
    bankName?: string;
    cheque_no?: string;
    chequeNo?: string;
    notes?: string;
  } | null;
}

export function ReceiptPrintModal({ isOpen, onClose, receipt }: ReceiptPrintModalProps) {
  if (!isOpen || !receipt) return null;

  const receiptNumber = receipt.receipt_no || receipt.receiptNo || "BX-REC-ORIGINAL";
  const caseName = receipt.caseTitle || receipt.appName || "TRADEMARK CASE";
  const amount = Number(receipt.amount || 0);
  const date = receipt.entry_date || receipt.entryDate || new Date().toISOString().slice(0, 10);
  const stage = receipt.stage || "S1";
  const method = receipt.payment_method || receipt.paymentMethod || "Bank Transfer";
  const bank = receipt.bank_name || receipt.bankName || "Brandex Bank Account";
  const ref = receipt.cheque_no || receipt.chequeNo || "";

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-[#FFFFFF] border-[3px] border-[#293A50] shadow-[0_2px_10px_rgba(41,58,80,0.07)] flex flex-col max-h-[92vh] overflow-hidden">
        {/* Modal Controls (Hidden in Print) */}
        <div className="bg-[#293A50] text-[#FFFFFF] px-5 py-3 flex items-center justify-between border-b border-[#C7D2DF] print:hidden">
          <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#805D33]">
            <CheckCircle className="w-4 h-4 text-[#0F766E]" />
            <span>OFFICIAL RECEIPT VOUCHER &middot; {receiptNumber}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="bg-[#0F766E] text-white border-2 border-white px-3 py-1 font-mono text-xs font-bold uppercase flex items-center gap-1.5 shadow-[0_2px_10px_rgba(41,58,80,0.07)] hover:brightness-110"
            >
              <Printer className="w-3.5 h-3.5" />
              PRINT RECEIPT
            </button>
            <button onClick={onClose} className="text-[#6F8095] hover:text-white p-1">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Receipt Paper */}
        <div className="p-6 sm:p-8 overflow-y-auto bg-white font-sans text-[#293A50] space-y-6 print:p-0 print:m-0">
          {/* Header */}
          <div className="border-b-[3px] border-[#293A50] pb-4 flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-[#C63D33] border border-[#C7D2DF] rounded-[4px] flex items-center justify-center font-sans font-bold text-3xl text-white">
                B
              </div>
              <div>
                <h1 className="font-sans font-bold text-2xl sm:text-3xl tracking-wide leading-none text-[#293A50]">
                  BRANDEX LAW ASSOCIATES
                </h1>
                <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#C63D33] mt-0.5">
                  Advocates &bull; Trademark Attorneys &bull; IP Consultants
                </p>
                <p className="font-mono text-[10px] text-[#53657A] mt-0.5">
                  info@brandex.pk &bull; brandex.pk &bull; +92 336 0015009
                </p>
              </div>
            </div>

            <div className="text-right font-mono">
              <div className="text-[10px] font-bold uppercase text-[#53657A]">RECEIPT NO.</div>
              <div className="text-base font-bold text-[#293A50]">{receiptNumber}</div>
              <div className="text-[11px] text-[#53657A] mt-1">DATE: {date}</div>
            </div>
          </div>

          {/* Acknowledgement Statement */}
          <div className="bg-[#FFFFFF] border border-[#C7D2DF] p-4 font-mono text-xs space-y-2">
            <div className="flex items-center justify-between border-b border-[#C7D2DF] pb-2">
              <span className="text-[#53657A] uppercase">Received With Thanks From:</span>
              <span className="font-bold text-[#293A50] text-sm uppercase">
                {receipt.clientCode || "CLIENT ACCOUNT"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-[#C7D2DF] pb-2">
              <span className="text-[#53657A] uppercase">Trademark Application / Case:</span>
              <span className="font-bold text-[#293A50] text-sm uppercase">
                {caseName}
              </span>
            </div>
            {receipt.tmNumber && (
              <div className="flex items-center justify-between border-b border-[#C7D2DF] pb-2">
                <span className="text-[#53657A] uppercase">IPO TM CPR Number:</span>
                <span className="font-bold text-[#293A50]">{receipt.tmNumber}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-[#53657A] uppercase">Stage Allocation:</span>
              <span className="font-bold text-[#0F766E] uppercase bg-[#0F766E]/10 border border-[#0F766E] px-2 py-0.5">
                {stage === "S1"
                  ? "Stage 1 (Filing & Examination)"
                  : stage === "S2"
                  ? "Stage 2 (Assignment & Hearing)"
                  : stage === "S3"
                  ? "Stage 3 (Publication & Opposition)"
                  : "Stage 4 (Certificate Dispatch)"}
              </span>
            </div>
          </div>

          {/* Payment Amount Card */}
          <div className="border-[3px] border-[#293A50] bg-[#FFFFFF] p-5 flex items-center justify-between shadow-[0_2px_10px_rgba(41,58,80,0.07)]">
            <div>
              <div className="font-mono text-xs uppercase font-bold text-[#53657A]">
                Amount Received (Net Cleared)
              </div>
              <div className="font-mono text-xs text-[#53657A] mt-1">
                Via: <span className="font-bold uppercase text-[#293A50]">{method}</span> &bull; {bank}
                {ref ? ` (Ref: ${ref})` : ""}
              </div>
            </div>
            <div className="text-right">
              <div className="font-sans font-bold text-3xl sm:text-4xl text-[#0F766E] leading-none">
                PKR {amount.toLocaleString()}
              </div>
              <div className="font-mono text-[10px] font-bold uppercase text-[#0F766E] mt-1">
                STATUS: FULLY CLEARED / VERIFIED
              </div>
            </div>
          </div>

          {receipt.notes && (
            <div className="border border-[#C7D2DF] p-3 font-mono text-xs text-[#344C68] bg-[#F5F7FA]">
              <span className="font-bold text-[#293A50]">Notes: </span>
              {receipt.notes}
            </div>
          )}

          {/* Bank Accounts Footer for Client Verification */}
          <div className="pt-4 border-t border-[#C7D2DF] text-[10px] font-mono text-[#53657A] space-y-1">
            <div className="font-bold uppercase text-[#293A50]">Brandex Official Accounts:</div>
            <div>&bull; United Bank Limited (UBL) - Title: Brandex Pk - A/C: 0209301813886 (IBAN: PK85UNIL0109000301813886)</div>
            <div>&bull; Meezan Bank Limited - Title: Brandex.pk - A/C: 9814-0104862477 (IBAN: PK12MEZN0098140104862477)</div>
            <div>&bull; EasyPaisa (Till 214114) / JazzCash (Raast): 0336-0015009</div>
          </div>

          {/* Signatures */}
          <div className="pt-8 flex justify-between items-end font-mono text-xs border-t border-dashed border-[#C7D2DF]">
            <div>
              <div className="w-36 border-b border-[#293A50] mb-1" />
              <div className="text-[10px] uppercase text-[#53657A]">Prepared By (Staff)</div>
            </div>
            <div className="text-right">
              <div className="w-48 border-b border-[#293A50] mb-1 ml-auto" />
              <div className="text-[10px] uppercase text-[#53657A]">Authorized Signatory / Seal</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
