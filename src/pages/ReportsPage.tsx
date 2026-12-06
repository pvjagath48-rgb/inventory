import React from 'react';
import { Download, FileBarChart2, FileText } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { formatDate, formatPdfCurrency, getStockStatus } from '@/utils/formatters';
import { exportReportToPdf, exportToCsv } from '@/utils/export';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const ReportsPage: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const sales = useNexusStore((s) => s.sales);
  const suppliers = useNexusStore((s) => s.suppliers);
  const purchaseOrders = useNexusStore((s) => s.purchaseOrders);
  const pushToast = useNexusStore((s) => s.pushToast);

  const reportCards = [
    {
      id: 'inventory-valuation',
      title: 'Inventory Valuation & Stock Audit',
      description: 'Complete SKU-level breakdown of cost basis, retail valuation, and stock health thresholds.',
      count: `${products.length} SKUs`,
      onCsv: () => {
        exportToCsv(
          'nexus-inventory-valuation.csv',
          products.map((p) => ({
            sku: p.sku,
            name: p.name,
            zone: p.warehouse,
            stock: p.stockQuantity,
            cost: p.purchasePrice,
            price: p.sellingPrice,
            valuation: p.stockQuantity * p.sellingPrice,
            status: getStockStatus(p),
          }))
        );
        pushToast({ title: 'Report Downloaded', message: 'Inventory valuation CSV exported.', variant: 'success' });
      },
      onPdf: () => {
        exportReportToPdf({
          title: 'Inventory Valuation & Stock Audit',
          subtitle: 'NEXUS Warehouse Asset Ledger',
          filename: 'nexus-inventory-valuation.pdf',
          headers: ['SKU', 'Product', 'Zone', 'Qty', 'Cost', 'Retail', 'Total Value', 'Status'],
          rows: products.map((p) => [
            p.sku,
            p.name,
            p.warehouse,
            p.stockQuantity,
            formatPdfCurrency(p.purchasePrice),
            formatPdfCurrency(p.sellingPrice),
            formatPdfCurrency(p.stockQuantity * p.sellingPrice),
            getStockStatus(p),
          ]),
        });
        pushToast({ title: 'PDF Generated', message: 'Inventory valuation PDF downloaded.', variant: 'success' });
      },
    },
    {
      id: 'sales-ledger',
      title: 'Sales & Revenue Ledger',
      description: 'All POS transactions with discounts, tax amounts, payment channels, and customer tiers.',
      count: `${sales.length} Invoices`,
      onCsv: () => {
        exportToCsv(
          'nexus-sales-ledger.csv',
          sales.map((s) => ({
            invoice: s.invoiceNumber,
            customer: s.customerName,
            method: s.paymentMethod,
            subtotal: s.subtotal,
            discount: s.discountAmount,
            tax: s.taxAmount,
            grandTotal: s.grandTotal,
            date: formatDate(s.createdAt),
          }))
        );
        pushToast({ title: 'Report Downloaded', message: 'Sales ledger CSV exported.', variant: 'success' });
      },
      onPdf: () => {
        exportReportToPdf({
          title: 'Sales & Revenue Ledger',
          subtitle: 'Point of Sale Settlement History',
          filename: 'nexus-sales-ledger.pdf',
          headers: ['Invoice', 'Customer', 'Method', 'Subtotal', 'Tax', 'Grand Total', 'Date'],
          rows: sales.map((s) => [
            s.invoiceNumber,
            s.customerName,
            s.paymentMethod,
            formatPdfCurrency(s.subtotal),
            formatPdfCurrency(s.taxAmount),
            formatPdfCurrency(s.grandTotal),
            formatDate(s.createdAt),
          ]),
        });
        pushToast({ title: 'PDF Generated', message: 'Sales ledger PDF downloaded.', variant: 'success' });
      },
    },
    {
      id: 'supplier-procurement',
      title: 'Supplier & Procurement Spend',
      description: 'Vendor directory ratings, lead times, and purchase order fulfillment expenditure.',
      count: `${suppliers.length} Suppliers • ${purchaseOrders.length} POs`,
      onCsv: () => {
        exportToCsv(
          'nexus-supplier-procurement.csv',
          suppliers.map((sp) => ({
            name: sp.name,
            company: sp.company,
            status: sp.status,
            rating: sp.rating,
            leadTimeDays: sp.leadTimeDays,
            totalPurchaseValue: sp.totalPurchaseValue,
          }))
        );
        pushToast({ title: 'Report Downloaded', message: 'Supplier report CSV exported.', variant: 'success' });
      },
      onPdf: () => {
        exportReportToPdf({
          title: 'Supplier & Procurement Performance',
          subtitle: 'Vendor Spend & Lead Time Telemetry',
          filename: 'nexus-supplier-procurement.pdf',
          headers: ['Supplier', 'Company', 'Status', 'Rating', 'Lead Time', 'Total Spend'],
          rows: suppliers.map((sp) => [
            sp.name,
            sp.company,
            sp.status,
            sp.rating,
            `${sp.leadTimeDays} days`,
            formatPdfCurrency(sp.totalPurchaseValue),
          ]),
        });
        pushToast({ title: 'PDF Generated', message: 'Supplier procurement PDF downloaded.', variant: 'success' });
      },
    },
    {
      id: 'low-stock-replenishment',
      title: 'Low-Stock & Critical Replenishment',
      description: 'Immediate action manifest of SKUs below safety stock or currently out of stock.',
      count: `${products.filter((p) => getStockStatus(p) === 'LOW_STOCK' || getStockStatus(p) === 'OUT_OF_STOCK').length} Alerts`,
      onCsv: () => {
        const alerts = products.filter((p) => {
          const st = getStockStatus(p);
          return st === 'LOW_STOCK' || st === 'OUT_OF_STOCK';
        });
        exportToCsv(
          'nexus-replenishment-alerts.csv',
          alerts.map((p) => ({
            sku: p.sku,
            name: p.name,
            warehouse: p.warehouse,
            currentStock: p.stockQuantity,
            minimumStock: p.minimumStock,
            supplier: p.supplierName,
            status: getStockStatus(p),
          }))
        );
        pushToast({ title: 'Report Downloaded', message: 'Low-stock manifest CSV exported.', variant: 'success' });
      },
      onPdf: () => {
        const alerts = products.filter((p) => {
          const st = getStockStatus(p);
          return st === 'LOW_STOCK' || st === 'OUT_OF_STOCK';
        });
        exportReportToPdf({
          title: 'Critical Replenishment Manifest',
          subtitle: 'Low Stock & Stockout Priority Restock List',
          filename: 'nexus-replenishment-alerts.pdf',
          headers: ['SKU', 'Product', 'Zone', 'Stock', 'Min', 'Supplier', 'Status'],
          rows: alerts.map((p) => [
            p.sku,
            p.name,
            p.warehouse,
            p.stockQuantity,
            p.minimumStock,
            p.supplierName,
            getStockStatus(p),
          ]),
        });
        pushToast({ title: 'PDF Generated', message: 'Replenishment manifest PDF downloaded.', variant: 'success' });
      },
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="border-b border-white/8 pb-5">
        <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
          EXPORT CENTER // CLIENT-SIDE CSV & PDF
        </span>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
          Executive Reports
        </h1>
        <p className="mt-1.5 text-sm text-[#858B85]">
          Generate instant spreadsheets and branded PDF executive briefs directly from live frontend state.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportCards.map((rep) => (
          <div key={rep.id} className="nexus-glass nexus-glass-hover rounded-2xl p-6 flex flex-col justify-between gap-5">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B6FF00]/12 border border-[#B6FF00]/30 text-[#B6FF00]">
                  <FileBarChart2 className="h-5 w-5" />
                </div>
                <span className="font-mono text-xs text-[#00A86B]">{rep.count}</span>
              </div>
              <h2 className="mt-4 font-heading text-lg font-bold text-[#F5F5F5]">{rep.title}</h2>
              <p className="mt-1.5 text-xs text-[#858B85] leading-relaxed">{rep.description}</p>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/8 pt-4">
              <MagneticButton variant="secondary" size="sm" onClick={rep.onCsv}>
                <Download className="h-3.5 w-3.5 text-[#B6FF00]" />
                Export CSV
              </MagneticButton>
              <MagneticButton variant="primary" size="sm" onClick={rep.onPdf}>
                <FileText className="h-3.5 w-3.5" />
                Generate PDF
              </MagneticButton>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
