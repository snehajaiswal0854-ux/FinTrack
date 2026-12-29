// FinTrack – expense statement PDF generator for a user-selected date range.
// Only expense transactions within the range are included.

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { parseDate, roundCurrency, formatCurrency, formatDate } from './calculations.js';
import { isWithinDateRange } from './dateTracking.js';

function pdfCurrency(value) {
  return formatCurrency(value).replace('\u20B9', 'Rs. ');
}

export function downloadExpenseStatement({ transactions = [], fromDate = '', toDate = '' }) {
  const from = String(fromDate || '');
  const to = String(toDate || '');
  if (!from || !to) throw new Error('Invalid date range.');

  const expenses = (transactions || [])
    .filter((t) => t.type === 'expense' && isWithinDateRange(t.date, { from, to }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));

  const totalExpenses = roundCurrency(expenses.reduce((s, t) => s + (Number(t.amount) || 0), 0));

  const fromD = parseDate(from);
  const toD = parseDate(to);
  const days = fromD && toD && fromD <= toD
    ? Math.round((toD - fromD) / (1000 * 60 * 60 * 24)) + 1
    : 0;
  const avgDaily = days > 0 ? roundCurrency(totalExpenses / days) : 0;

  // Category breakdown.
  const catMap = new Map();
  expenses.forEach((t) => {
    const cur = catMap.get(t.category) || { category: t.category, total: 0, count: 0 };
    cur.total = roundCurrency(cur.total + (Number(t.amount) || 0));
    cur.count += 1;
    catMap.set(t.category, cur);
  });
  const categoryRows = Array.from(catMap.values())
    .map((c) => ({ ...c, percentage: totalExpenses > 0 ? roundCurrency((c.total / totalExpenses) * 100) : 0 }))
    .sort((a, b) => b.total - a.total);

  // Daily totals.
  const dayMap = new Map();
  expenses.forEach((t) => {
    const cur = dayMap.get(t.date) || 0;
    dayMap.set(t.date, roundCurrency(cur + (Number(t.amount) || 0)));
  });
  const dailyRows = Array.from(dayMap.entries())
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([date, total]) => ({ date, total }));

  const highestCategory = categoryRows.length > 0 ? categoryRows[0] : null;
  const highestExpense = expenses.length > 0
    ? expenses.reduce((max, t) => (Number(t.amount) > Number(max.amount) ? t : max), expenses[0])
    : null;

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const navy = [36, 59, 100];
  const charcoal = [30, 36, 48];

  // Header band.
  doc.setFillColor(...navy);
  doc.rect(0, 0, pageWidth, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('FinTrack', margin, 11);
  doc.setFontSize(10.5);
  doc.setFont('helvetica', 'normal');
  doc.text('Expense Statement', margin, 18);

  doc.setTextColor(...charcoal);
  let y = 34;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Period: ${formatDate(from)} to ${formatDate(to)}`, margin, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(100, 100, 100);
  doc.text(
    `Generated on ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`,
    margin,
    y
  );
  y += 10;
  doc.setTextColor(...charcoal);

  // Summary.
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Expense Summary', margin, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const summaryLines = [
    ['Total Expenses', pdfCurrency(totalExpenses)],
    ['Number of Transactions', String(expenses.length)],
    ['Average Daily Spending', pdfCurrency(avgDaily)],
    ['Days in Period', String(days)],
    ['Highest Spending Category', highestCategory ? `${highestCategory.category} (${pdfCurrency(highestCategory.total)})` : '—'],
    ['Highest Individual Expense', highestExpense ? pdfCurrency(highestExpense.amount) : '—'],
  ];
  summaryLines.forEach(([label, value]) => {
    doc.text(label, margin, y);
    doc.text(value, pageWidth - margin, y, { align: 'right' });
    y += 6;
  });
  y += 4;

  // Category breakdown.
  if (categoryRows.length > 0) {
    if (y > pageHeight - 50) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Category-wise Spending Breakdown', margin, y);
    y += 3;
    autoTable(doc, {
      startY: y,
      head: [['Category', 'Transactions', 'Total (INR)', 'Percentage']],
      body: categoryRows.map((c) => [c.category, String(c.count), pdfCurrency(c.total), `${c.percentage}%`]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 2, textColor: charcoal },
      headStyles: { fillColor: navy, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'center' }, 2: { halign: 'right' }, 3: { halign: 'right' } },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // Daily spending summary.
  if (dailyRows.length > 0) {
    if (y > pageHeight - 50) { doc.addPage(); y = 20; }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Daily Spending Summary', margin, y);
    y += 3;
    autoTable(doc, {
      startY: y,
      head: [['Date', 'Total Spent (INR)']],
      body: dailyRows.map((d) => [formatDate(d.date), pdfCurrency(d.total)]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 2, textColor: charcoal },
      headStyles: { fillColor: navy, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'right' } },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // Transaction history.
  if (y > pageHeight - 40) { doc.addPage(); y = 20; }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Expense Transaction History', margin, y);
  y += 3;

  const bodyRows = expenses.length > 0
    ? expenses.map((t) => [
        formatDate(t.date),
        t.title,
        t.category,
        t.description || '—',
        pdfCurrency(t.amount),
      ])
    : [['', 'No expense transactions in this period.', '', '', '']];

  autoTable(doc, {
    startY: y,
    head: [['Date', 'Title', 'Category', 'Description', 'Amount (INR)']],
    body: bodyRows,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8.5, cellPadding: 2, textColor: charcoal },
    headStyles: { fillColor: navy, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 24 },
      3: { cellWidth: 40 },
      4: { halign: 'right', cellWidth: 26 },
    },
  });

  // Footer page numbers.
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.setFont('helvetica', 'normal');
    doc.text('FinTrack - Expense Statement', margin, pageHeight - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  doc.save(`FinTrack_Expense_Statement_${from}_to_${to}.pdf`);
}
