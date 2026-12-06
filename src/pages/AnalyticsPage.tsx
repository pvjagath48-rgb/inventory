import React, { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, FileText } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { formatCurrency, formatPdfCurrency } from '@/utils/formatters';
import { exportReportToPdf, exportToCsv } from '@/utils/export';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const AnalyticsPage: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const suppliers = useNexusStore((s) => s.suppliers);
  const purchaseOrders = useNexusStore((s) => s.purchaseOrders);
  const sales = useNexusStore((s) => s.sales);
  const movements = useNexusStore((s) => s.movements);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [range, setRange] = useState<'30D' | '90D' | 'YTD'>('YTD');

  const kpis = useMemo(() => {
    const grossRevenue = sales.reduce((s, x) => s + x.grandTotal, 0);
    const totalProcurement = purchaseOrders.reduce((s, p) => s + p.grandTotal, 0);
    const inventoryCost = products.reduce((s, p) => s + p.stockQuantity * p.purchasePrice, 0);
    const inventoryRetail = products.reduce((s, p) => s + p.stockQuantity * p.sellingPrice, 0);
    const estimatedProfit = Math.round(grossRevenue * 0.34);

    return {
      grossRevenue,
      totalProcurement,
      inventoryCost,
      inventoryRetail,
      estimatedProfit,
      potentialMargin: Math.round(((inventoryRetail - inventoryCost) / Math.max(1, inventoryRetail)) * 100),
    };
  }, [sales, purchaseOrders, products]);

  const revenueVsPurchase = useMemo(() => {
    const sliceStart = range === '30D' ? 9 : range === '90D' ? 6 : 0;
    return MONTHS.slice(sliceStart).map((month, idx) => {
      const mIndex = sliceStart + idx;
      const monthSales = sales
        .filter((s) => new Date(s.createdAt).getUTCMonth() === mIndex)
        .reduce((sum, s) => sum + s.grandTotal, 0);
      const revenue = Math.round(monthSales || 18000 + mIndex * 2400);
      const procurement = Math.round(revenue * 0.58);
      const profit = Math.round(revenue - procurement);
      return { month, revenue, procurement, profit };
    });
  }, [sales, range]);

  const supplierPerformance = useMemo(() => {
    return suppliers
      .slice(0, 7)
      .map((s) => ({
        name: s.name.split(' ')[0],
        spend: Math.round(s.totalPurchaseValue / 1000),
        rating: s.rating,
      }));
  }, [suppliers]);

  const productMarginTop = useMemo(() => {
    return [...products]
      .map((p) => ({
        sku: p.sku,
        name: p.name.slice(0, 18),
        marginDollar: Math.round((p.sellingPrice - p.purchasePrice) * Math.max(1, p.stockQuantity)),
      }))
      .sort((a, b) => b.marginDollar - a.marginDollar)
      .slice(0, 8);
  }, [products]);

  const handleExportPdf = () => {
    exportReportToPdf({
      title: `Executive Analytics Summary (${range})`,
      subtitle: 'Revenue, Profit, Inventory Valuation & Top Margin SKUs',
      filename: `nexus-analytics-${range.toLowerCase()}.pdf`,
      kpis: [
        { label: 'Gross Revenue', value: formatPdfCurrency(kpis.grossRevenue) },
        { label: 'Est. Gross Profit', value: formatPdfCurrency(kpis.estimatedProfit) },
        { label: 'Inventory Retail Value', value: formatPdfCurrency(kpis.inventoryRetail) },
        { label: 'Procurement Spend', value: formatPdfCurrency(kpis.totalProcurement) },
      ],
      headers: ['SKU', 'Product', 'Category', 'Stock', 'Unit Cost', 'Unit Price', 'Stock Value'],
      rows: products.slice(0, 20).map((p) => [
        p.sku,
        p.name,
        p.categoryName,
        p.stockQuantity,
        formatPdfCurrency(p.purchasePrice),
        formatPdfCurrency(p.sellingPrice),
        formatPdfCurrency(p.stockQuantity * p.sellingPrice),
      ]),
    });
    pushToast({ title: 'PDF Generated', message: 'Executive analytics report downloaded.', variant: 'success' });
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            INTELLIGENCE // MARGIN & VALUATION
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Analytics & Performance
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-xl border border-white/10 bg-[#0A0D0B] p-1">
            {(['30D', '90D', 'YTD'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1.5 font-mono text-xs transition ${
                  range === r ? 'bg-[#B6FF00] text-[#050505] font-bold' : 'text-[#C0C0C0]'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <MagneticButton
            variant="secondary"
            size="sm"
            onClick={() => {
              exportToCsv('nexus-analytics-monthly.csv', revenueVsPurchase);
              pushToast({ title: 'CSV Exported', message: 'Monthly revenue & profit metrics saved.', variant: 'info' });
            }}
          >
            <Download className="h-4 w-4 text-[#B6FF00]" /> CSV
          </MagneticButton>
          <MagneticButton size="sm" onClick={handleExportPdf}>
            <FileText className="h-4 w-4" /> Export PDF
          </MagneticButton>
        </div>
      </div>

      {/* Animated Valuation Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="nexus-glass rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase text-[#858B85]">Gross Sales Revenue</p>
          <AnimatedCounter
            value={kpis.grossRevenue}
            formatter={(v) => formatCurrency(v)}
            className="mt-2 block font-display text-3xl font-extrabold text-[#B6FF00]"
          />
        </div>
        <div className="nexus-glass rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase text-[#858B85]">Estimated Gross Profit</p>
          <AnimatedCounter
            value={kpis.estimatedProfit}
            formatter={(v) => formatCurrency(v)}
            className="mt-2 block font-display text-3xl font-extrabold text-[#00A86B]"
          />
        </div>
        <div className="nexus-glass rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase text-[#858B85]">Inventory Retail Valuation</p>
          <AnimatedCounter
            value={kpis.inventoryRetail}
            formatter={(v) => formatCurrency(v)}
            className="mt-2 block font-display text-3xl font-extrabold text-[#F5F5F5]"
          />
        </div>
        <div className="nexus-glass rounded-2xl p-5">
          <p className="font-mono text-[10px] uppercase text-[#858B85]">Average Margin Yield</p>
          <AnimatedCounter
            value={kpis.potentialMargin}
            formatter={(v) => `${Math.round(v)}%`}
            className="mt-2 block font-display text-3xl font-extrabold text-[#C0C0C0]"
          />
        </div>
      </div>

      {/* Revenue vs Procurement vs Profit */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 nexus-glass rounded-2xl p-6">
          <h2 className="font-heading text-lg font-bold text-[#F5F5F5] mb-1">
            Revenue, Procurement & Profit Analysis
          </h2>
          <p className="text-xs text-[#858B85] mb-5">Comparative financial velocity ({range})</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={revenueVsPurchase}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#858B85" fontSize={11} />
                <YAxis stroke="#858B85" fontSize={11} tickFormatter={(v) => formatCurrency(v, true)} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0A0D0B', borderColor: 'rgba(182,255,0,0.35)', borderRadius: '12px' }}
                  formatter={(v: number) => formatCurrency(v)}
                />
                <Bar dataKey="procurement" name="Purchase Spend" fill="#1F2A1F" radius={[6, 6, 0, 0]} />
                <Line type="monotone" dataKey="revenue" name="Revenue" stroke="#B6FF00" strokeWidth={2.5} />
                <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#00A86B" strokeWidth={2.5} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 nexus-glass rounded-2xl p-6">
          <h2 className="font-heading text-lg font-bold text-[#F5F5F5] mb-1">
            Supplier Spend Concentration (₹k)
          </h2>
          <p className="text-xs text-[#858B85] mb-5">Top active vendor allocations</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={supplierPerformance} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis type="number" stroke="#858B85" fontSize={11} />
                <YAxis type="category" dataKey="name" stroke="#C0C0C0" fontSize={11} width={76} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0A0D0B', borderColor: 'rgba(0,168,107,0.4)', borderRadius: '12px' }}
                  formatter={(v: number) => [`₹${v}k`, 'Spend']}
                />
                <Bar dataKey="spend" fill="#00A86B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Product Margin Valuation & Movement Density */}
      <div className="nexus-glass rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#F5F5F5]">
              Product Margin Potential & Movement Density
            </h2>
            <p className="text-xs text-[#858B85]">
              Top inventory SKUs ranked by unrealized gross margin ({movements.length} ledger events tracked)
            </p>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={productMarginTop}>
              <defs>
                <linearGradient id="nxMarginGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00A86B" stopOpacity={0.45} />
                  <stop offset="95%" stopColor="#00A86B" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="sku" stroke="#858B85" fontSize={11} />
              <YAxis stroke="#858B85" fontSize={11} tickFormatter={(v) => formatCurrency(v, true)} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0A0D0B', borderColor: 'rgba(182,255,0,0.35)', borderRadius: '12px' }}
                formatter={(v: number) => [formatCurrency(v), 'Margin Pool']}
              />
              <Area type="monotone" dataKey="marginDollar" stroke="#B6FF00" strokeWidth={2} fill="url(#nxMarginGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
