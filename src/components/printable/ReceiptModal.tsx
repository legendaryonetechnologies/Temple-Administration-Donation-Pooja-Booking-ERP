import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Printer } from 'lucide-react';
import { Modal } from '@/components/common/Modal';
import { BrandLogo, CraftedByLegendaryOne } from '@/components/common/BrandLogo';
import { formatINR, formatDate, numberToWordsINR } from '@/utils/format';

export interface ReceiptData {
  title: string;
  receiptNo: string;
  templeName: string;
  partyName: string;
  date: string;
  purpose: string;
  amount: number;
  paymentMethod: string;
  reference?: string;
  signatory: string;
  qrValue: string;
  extraLines?: { label: string; value: string }[];
}

export function ReceiptModal({
  open,
  onClose,
  receipt,
}: {
  open: boolean;
  onClose: () => void;
  receipt: ReceiptData | null;
}) {
  const [qrUrl, setQrUrl] = useState<string>('');

  useEffect(() => {
    if (!open || !receipt?.qrValue) return;
    QRCode.toDataURL(receipt.qrValue, { width: 120, margin: 1 })
      .then(setQrUrl)
      .catch(() => setQrUrl(''));
  }, [open, receipt?.qrValue]);

  if (!receipt) return null;

  return (
    <Modal open={open} onClose={onClose} title={receipt.title} subtitle={`Ref: ${receipt.receiptNo}`} size="lg">
      <div className="relative overflow-hidden rounded-lg border-2 border-temple-maroon/30 bg-[#FAF7EF] p-6 text-[#30251D] print-card">
        {/* Demonstration Watermark */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.06]">
          <span className="-rotate-24 font-heading text-5xl font-extrabold tracking-widest text-temple-maroon">
            DEMONSTRATION
          </span>
        </div>

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-temple-gold/40 pb-4">
          <div className="flex items-center gap-3">
            <BrandLogo size={38} />
            <div>
              <h2 className="font-heading text-lg font-bold text-temple-maroon">{receipt.templeName}</h2>
              <p className="text-[11px] text-[#74675D]">
                LEO Temple ERP — Demonstration Receipt (Not a real tax or statutory receipt)
              </p>
            </div>
          </div>
          <div className="text-left sm:text-right text-xs">
            <div className="font-semibold text-temple-maroon">{receipt.receiptNo}</div>
            <div className="text-[#74675D]">Date: {formatDate(receipt.date)}</div>
          </div>
        </div>

        <div className="relative mt-4 grid gap-3 sm:grid-cols-2 text-xs">
          <div>
            <span className="text-[#74675D]">Devotee / Donor Name:</span>
            <p className="font-semibold text-sm">{receipt.partyName}</p>
          </div>
          <div>
            <span className="text-[#74675D]">Purpose / Service:</span>
            <p className="font-semibold text-sm">{receipt.purpose}</p>
          </div>
          <div>
            <span className="text-[#74675D]">Payment Method:</span>
            <p className="font-medium">{receipt.paymentMethod} {receipt.reference ? `(${receipt.reference})` : ''}</p>
          </div>
          <div>
            <span className="text-[#74675D]">Amount:</span>
            <p className="font-heading text-lg font-bold text-temple-maroon tabular-nums">{formatINR(receipt.amount)}</p>
          </div>
          <div className="sm:col-span-2">
            <span className="text-[#74675D]">Amount in Words:</span>
            <p className="font-medium italic">{numberToWordsINR(receipt.amount)}</p>
          </div>
          {receipt.extraLines?.map((l, i) => (
            <div key={i}>
              <span className="text-[#74675D]">{l.label}:</span>
              <p className="font-medium">{l.value}</p>
            </div>
          ))}
        </div>

        <div className="relative mt-6 flex items-end justify-between border-t border-temple-gold/40 pt-4">
          <div className="flex items-center gap-3">
            {qrUrl && <img src={qrUrl} alt="Internal reference QR" className="h-16 w-16 rounded border bg-white p-1" />}
            <div className="text-[10px] text-[#74675D]">
              <p className="font-semibold text-[#30251D]">Internal Reference QR</p>
              <p>{receipt.qrValue}</p>
              <p className="mt-1">Demo verification only</p>
            </div>
          </div>
          <div className="text-right text-xs">
            <p className="font-semibold text-[#30251D]">{receipt.signatory}</p>
            <p className="text-[10px] text-[#74675D]">Authorized Signatory (Demo)</p>
          </div>
        </div>

        <div className="relative mt-4 flex items-center justify-between text-[10px] text-[#74675D]">
          <span>Generated locally by LEO Temple ERP</span>
          <CraftedByLegendaryOne />
        </div>
      </div>

      <div className="mt-4 flex justify-end gap-2 no-print">
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-temple-maroon px-4 text-xs font-medium text-temple-ivory hover:bg-temple-maroon-dark"
        >
          <Printer className="h-3.5 w-3.5" /> Print Receipt
        </button>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-9 items-center rounded-md border px-4 text-xs font-medium hover:bg-muted"
        >
          Close
        </button>
      </div>
    </Modal>
  );
}
