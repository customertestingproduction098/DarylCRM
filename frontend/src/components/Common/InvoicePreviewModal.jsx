import React from 'react';
import { Printer } from 'lucide-react';
import Modal from './Modal';
import Button from './Button';
import InvoiceDocument from './InvoiceDocument';

/**
 * Pop-up modal displaying the detailed digital copy preview of an invoice
 * along with print / Save PDF support.
 */
export default function InvoicePreviewModal({ invoice, onClose }) {
  const handlePrint = () => {
    const area = document.getElementById('invoice-print-area');
    if (!area) return;
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win) return;
    win.document.write(
      `<html><head><title>Invoice</title>
        <style>
          body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif; margin: 0; }
        </style>
      </head><body>${area.outerHTML}</body></html>`
    );
    win.document.close();
    win.focus();
    win.print();
  };

  return (
    <Modal
      isOpen={Boolean(invoice)}
      onClose={onClose}
      title={`Digital Copy — ${invoice?.invoiceId || 'Invoice'}`}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button variant="primary" icon={Printer} onClick={handlePrint}>Print / Save PDF</Button>
        </>
      }
    >
      <InvoiceDocument invoice={invoice} />
    </Modal>
  );
}
