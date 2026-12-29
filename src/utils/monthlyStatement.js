// FinTrack – monthly financial statement PDF generator.
// Builds a professional A4 statement for one calendar month from the real
// application data, then downloads it directly to the user's device.

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { parseDate, roundCurrency, formatCurrency, formatDate, formatMonthLabel } from './calculations.js';
import { compareChronologically } from './dateTracking.js';

// PDF-safe currency label: jsPDF's built-in fonts do not include the rupee
// glyph, so use "Rs." to keep every amount readable in any PDF viewer.
function pdfCurrency(value) {
  return formatCurrency(value).replace('\u20B9', 'Rs. ');
}

// Balance brought forward = opening balance + all income/expense before the month.
function balanceBroughtForward(transactions, openingBalance, year, month) {
  let balance = Number(openingBalance);
  if (!Number.isFinite(balance) || balance < 0) balance = 0;
  balance = roundCurrency(balance);

  transactions.forEach((transaction) => {
    const date = parseDate(transaction.date);
    if (!date) return;
    const beforeMonth =
      date.getFullYear() < year ||
      (date.getFullYear() === year && date.getMonth() + 1 < month);
    if (!beforeMonth) return;
    if (transaction.type === 'income') balance = roundCurrency(balance + transaction.amount);
    else balance = roundCurrency(balance - transaction.amount);
  });

  return balance;
}

// Transactions that actually belong to the selected month, oldest first.
function monthTransactions(transactions, year, month) {
  return transactions
    .filter((transaction) => {
      const date = parseDate(transaction.date);
      return date && date.getFullYear() === year && date.getMonth() + 1 === month;
    })
    .sort(compareChronologically);
}

export function downloadMonthlyStatement({ transactions = [], openingBalance = 0, monthKey = '' }) {
  const match = /^(\d{4})-(\d{2})$/.exec(String(monthKey || ''));
  if (!match) throw new Error('Invalid month selected.');

  const year = Number(match[1]);
  const month = Number(match[2]);
  const monthLabel = formatMonthLabel(monthKey) || `${match[2]} ${match[1]}`;

  const broughtForward = balanceBroughtForward(transactions, openingBalance, year, month);
  const monthTx = monthTransactions(transactions, year, month);

  // Running balance after each transaction, starting from the brought-forward value.
  let running = broughtForward;
  const rows = monthTx.map((transaction) => {
    if (transaction.type === 'income') running = roundCurrency(running + transaction.amount);
    else running = roundCurrency(running - transaction.amount);
    return { transaction, runningBalance: running };
  });

  const monthlyIncome = roundCurrency(
    monthTx.filter((t) => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  );
  const monthlyExpenses = roundCurrency(
    monthTx.filter((t) => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  );
  const monthlySavings = roundCurrency(monthlyIncome - monthlyExpenses);
  const closingBalance = roundCurrency(broughtForward + monthlyIncome - monthlyExpenses);

  // Category-wise expense breakdown, largest first.
  const categoryMap = new Map();
  monthTx.forEach((transaction) => {
    if (transaction.type !== 'expense') return;
    const current = categoryMap.get(transaction.category) || 0;
    categoryMap.set(transaction.category, roundCurrency(current + transaction.amount));
  });
  const categoryRows = Array.from(categoryMap, ([category, amount]) => ({ category, amount })).sort(
    (a, b) => b.amount - a.amount
  );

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
  doc.text('Monthly Financial Statement', margin, 18);

  doc.setTextColor(...charcoal);
  let y = 34;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Statement period: ${monthLabel}`, margin, y);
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

  // Summary block.
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Summary', margin, y);
  y += 5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);

  const summaryLines = [
    ['Balance Brought Forward', pdfCurrency(broughtForward)],
    ['Total Income (this month)', pdfCurrency(monthlyIncome)],
    ['Total Expenses (this month)', pdfCurrency(monthlyExpenses)],
    ['Net Monthly Savings', pdfCurrency(monthlySavings)],
    ['Closing Balance', pdfCurrency(closingBalance)],
  ];
  summaryLines.forEach(([label, value], index) => {
    if (index === 0 || index === summaryLines.length - 1) {
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setFont('helvetica', 'normal');
    }
    doc.text(label, margin, y);
    doc.text(value, pageWidth - margin, y, { align: 'right' });
    y += 6;
  });
  y += 4;

  // Category breakdown.
  if (categoryRows.length > 0) {
    if (y > pageHeight - 50) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text('Category-wise Expense Breakdown', margin, y);
    y += 3;
    autoTable(doc, {
      startY: y,
      head: [['Category', 'Amount (INR)']],
      body: categoryRows.map((row) => [row.category, pdfCurrency(row.amount)]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 9, cellPadding: 2, textColor: charcoal },
      headStyles: { fillColor: navy, textColor: [255, 255, 255], fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'right' } },
    });
    y = doc.lastAutoTable.finalY + 8;
  }

  // Transaction history.
  if (y > pageHeight - 40) {
    doc.addPage();
    y = 20;
  }
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Transaction History (date-wise)', margin, y);
  y += 3;

  const bodyRows =
    rows.length > 0
      ? rows.map(({ transaction, runningBalance }) => [
          formatDate(transaction.date),
          transaction.title,
          transaction.category,
          transaction.type === 'income' ? 'Income' : 'Expense',
          `${transaction.type === 'income' ? '+' : '\u2212'} ${pdfCurrency(transaction.amount)}`,
          pdfCurrency(runningBalance),
        ])
      : [['', 'No transactions in this month.', '', '', '', '']];

  autoTable(doc, {
    startY: y,
    head: [['Date', 'Title', 'Category', 'Type', 'Amount', 'Running Balance']],
    body: bodyRows,
    margin: { left: margin, right: margin },
    styles: { fontSize: 8.5, cellPadding: 2, textColor: charcoal },
    headStyles: { fillColor: navy, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 22 },
      3: { cellWidth: 18 },
      4: { halign: 'right', cellWidth: 26 },
      5: { halign: 'right', cellWidth: 28 },
    },
    didParseCell: (data) => {
      if (data.section !== 'body') return;
      if (data.column.index === 4 && rows.length > 0) {
        const isIncome = rows[data.row.index]?.transaction?.type === 'income';
        data.cell.styles.textColor = isIncome ? [36, 111, 165] : [165, 87, 67];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  // Page numbers in footer.
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120, 120, 120);
    doc.setFont('helvetica', 'normal');
    doc.text('FinTrack - Monthly Financial Statement', margin, pageHeight - 8);
    doc.text(`Page ${i} of ${totalPages}`, pageWidth - margin, pageHeight - 8, { align: 'right' });
  }

  doc.save(`FinTrack_Statement_${monthKey}.pdf`);
}