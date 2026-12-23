import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { sanitizeCsvCell, formatDateTime } from './format';

export interface ExportColumn {
  header: string;
  key: string;
}

export function exportToCSV(filename: string, columns: ExportColumn[], rows: Record<string, any>[]) {
  const headers = columns.map((c) => `"${sanitizeCsvCell(c.header).replace(/"/g, '""')}"`).join(',');
  const lines = rows.map((row) =>
    columns
      .map((c) => `"${sanitizeCsvCell(row[c.key]).replace(/"/g, '""')}"`)
      .join(','),
  );
  const csv = [headers, ...lines].join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  downloadBlob(blob, filename.endsWith('.csv') ? filename : `${filename}.csv`);
}

export function exportToExcel(filename: string, sheetName: string, columns: ExportColumn[], rows: Record<string, any>[]) {
  const data = rows.map((row) => {
    const out: Record<string, any> = {};
    for (const col of columns) {
      const val = row[col.key];
      out[col.header] = typeof val === 'string' ? sanitizeCsvCell(val) : (val ?? '');
    }
    return out;
  });
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`);
}

export function exportToPDF(
  filename: string,
  title: string,
  subtitle: string,
  columns: ExportColumn[],
  rows: Record<string, any>[],
) {
  const doc = new jsPDF({ orientation: columns.length > 6 ? 'landscape' : 'portrait' });

  // Brand header
  doc.setFillColor(112, 35, 44);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 22, 'F');

  doc.setTextColor(250, 247, 239);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('LEO Temple ERP', 14, 10);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(title, 14, 16);

  doc.setTextColor(48, 37, 29);
  doc.setFontSize(8.5);
  doc.text(`${subtitle} | Generated: ${formatDateTime(new Date().toISOString())} | DEMONSTRATION RECORD`, 14, 29);

  autoTable(doc, {
    startY: 33,
    head: [columns.map((c) => c.header)],
    body: rows.map((r) => columns.map((c) => String(r[c.key] ?? ''))),
    styles: {
      fontSize: 8,
      cellPadding: 2.5,
      textColor: [48, 37, 29],
    },
    headStyles: {
      fillColor: [112, 35, 44],
      textColor: [250, 247, 239],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 246, 241],
    },
    didDrawPage: (data) => {
      const pageHeight = doc.internal.pageSize.getHeight();
      doc.setFontSize(7.5);
      doc.setTextColor(116, 103, 93);
      doc.text(
        `Crafted By Legendary One (https://www.legendaryone.in/) • Demo Mode • Page ${data.pageNumber}`,
        14,
        pageHeight - 8,
      );
    },
  });

  doc.save(filename.endsWith('.pdf') ? filename : `${filename}.pdf`);
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
