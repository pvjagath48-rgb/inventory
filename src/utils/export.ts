import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function exportToCsv<T extends Record<string, unknown>>(
  filename: string,
  rows: T[],
  columns?: { key: keyof T; label: string }[]
) {
  if (!rows.length) return;
  const cols =
    columns ??
    Object.keys(rows[0]).map((key) => ({
      key: key as keyof T,
      label: String(key),
    }));

  const escapeCell = (val: unknown) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const header = cols.map((c) => escapeCell(c.label)).join(',');
  const body = rows.map((row) => cols.map((c) => escapeCell(row[c.key])).join(',')).join('\n');
  const csv = `${header}\n${body}`;

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.csv') ? filename : `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function exportReportToPdf(options: {
  title: string;
  subtitle: string;
  filename: string;
  kpis?: { label: string; value: string }[];
  headers: string[];
  rows: (string | number)[][];
}) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });

  doc.setFillColor(5, 5, 5);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 88, 'F');

  doc.setTextColor(182, 255, 0);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('NEXUS // INVENTORY COMMAND', 40, 38);

  doc.setTextColor(245, 245, 245);
  doc.setFontSize(12);
  doc.text(options.title, 40, 58);

  doc.setTextColor(133, 139, 133);
  doc.setFontSize(9);
  doc.text(
    `${options.subtitle} • Generated ${new Date().toLocaleString()} (Demonstration Data)`,
    40,
    74
  );

  let startY = 110;
  if (options.kpis?.length) {
    doc.setFontSize(9);
    options.kpis.forEach((kpi, idx) => {
      const x = 40 + idx * 185;
      doc.setFillColor(16, 21, 16);
      doc.roundedRect(x, 102, 172, 46, 6, 6, 'F');
      doc.setTextColor(133, 139, 133);
      doc.text(kpi.label.toUpperCase(), x + 12, 118);
      doc.setTextColor(182, 255, 0);
      doc.setFontSize(13);
      doc.text(kpi.value, x + 12, 137);
      doc.setFontSize(9);
    });
    startY = 166;
  }

  autoTable(doc, {
    startY,
    head: [options.headers],
    body: options.rows,
    styles: {
      fontSize: 8.5,
      cellPadding: 6,
      textColor: [25, 25, 25],
    },
    headStyles: {
      fillColor: [16, 21, 16],
      textColor: [182, 255, 0],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [245, 247, 245],
    },
    margin: { left: 40, right: 40 },
  });

  doc.save(options.filename.endsWith('.pdf') ? options.filename : `${options.filename}.pdf`);
}
