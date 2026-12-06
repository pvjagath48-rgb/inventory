import React, { useMemo, useState } from 'react';
import {
  Banknote,
  CreditCard,
  Download,
  Landmark,
  Minus,
  Plus,
  Printer,
  QrCode,
  Receipt,
  Search,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { useNexusStore } from '@/store/useNexusStore';
import { PaymentMethod, Product, SaleLineItem, SaleTransaction } from '@/types/inventory';
import { formatCurrency, formatDateTime, formatPdfCurrency } from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

export const SalesPosPage: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const customers = useNexusStore((s) => s.customers);
  const sales = useNexusStore((s) => s.sales);
  const createSale = useNexusStore((s) => s.createSale);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [viewTab, setViewTab] = useState<'POS' | 'HISTORY'>('POS');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<SaleLineItem[]>([]);
  const [customerId, setCustomerId] = useState(customers[0]?.id ?? '');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [taxRate] = useState(8.5);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('CARD');
  const [invoiceSale, setInvoiceSale] = useState<SaleTransaction | null>(null);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter(
      (p) =>
        p.stockQuantity > 0 &&
        (!q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
    );
  }, [products, search]);

  const addToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        if (existing.quantity >= product.stockQuantity) {
          pushToast({
            title: 'Stock Ceiling Reached',
            message: `Only ${product.stockQuantity} units available for ${product.sku}.`,
            variant: 'warning',
          });
          return prev;
        }
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: i.quantity + 1, lineTotal: (i.quantity + 1) * i.unitPrice }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          sku: product.sku,
          quantity: 1,
          unitPrice: product.sellingPrice,
          lineTotal: product.sellingPrice,
        },
      ];
    });
  };

  const updateCartQty = (productId: string, delta: number) => {
    const prod = products.find((p) => p.id === productId);
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId !== productId) return item;
          const next = item.quantity + delta;
          if (next <= 0) return null;
          if (prod && next > prod.stockQuantity) return item;
          return { ...item, quantity: next, lineTotal: next * item.unitPrice };
        })
        .filter((x): x is SaleLineItem => Boolean(x))
    );
  };

  const subtotal = cart.reduce((s, i) => s + i.lineTotal, 0);
  const discountAmount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;
  const taxable = Math.max(0, subtotal - discountAmount);
  const taxAmount = Math.round(taxable * (taxRate / 100) * 100) / 100;
  const grandTotal = Math.round((taxable + taxAmount) * 100) / 100;

  const handleCheckout = () => {
    if (!cart.length) return;
    const sale = createSale({
      customerId,
      items: cart,
      subtotal,
      discountPercent,
      discountAmount,
      taxRate,
      taxAmount,
      grandTotal,
      paymentMethod,
    });
    pushToast({
      title: 'Transaction Completed',
      message: `${sale.invoiceNumber} settled via ${paymentMethod}`,
      variant: 'success',
    });
    setCart([]);
    setDiscountPercent(0);
    setInvoiceSale(sale);
  };

  const downloadInvoicePdf = (sale: SaleTransaction) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    doc.setFillColor(5, 5, 5);
    doc.rect(0, 0, doc.internal.pageSize.getWidth(), 90, 'F');
    doc.setTextColor(182, 255, 0);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('NEXUS // INVOICE', 40, 44);
    doc.setTextColor(245, 245, 245);
    doc.setFontSize(10);
    doc.text(`${sale.invoiceNumber} • ${formatDateTime(sale.createdAt)}`, 40, 66);

    doc.setTextColor(30, 30, 30);
    doc.setFontSize(11);
    doc.text(`Billed To: ${sale.customerName}`, 40, 120);
    doc.text(`Payment Method: ${sale.paymentMethod}`, 40, 138);

    autoTable(doc, {
      startY: 160,
      head: [['SKU', 'Product', 'Qty', 'Unit Price', 'Line Total']],
      body: sale.items.map((i) => [
        i.sku,
        i.productName,
        i.quantity,
        formatPdfCurrency(i.unitPrice),
        formatPdfCurrency(i.lineTotal),
      ]),
      headStyles: { fillColor: [16, 21, 16], textColor: [182, 255, 0] },
    });

    const y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 28;
    doc.text(`Subtotal: ${formatPdfCurrency(sale.subtotal)}`, 390, y);
    doc.text(`Discount (${sale.discountPercent}%): -${formatPdfCurrency(sale.discountAmount)}`, 390, y + 18);
    doc.text(`Tax (${sale.taxRate}%): ${formatPdfCurrency(sale.taxAmount)}`, 390, y + 36);
    doc.setFont('helvetica', 'bold');
    doc.text(`Grand Total: ${formatPdfCurrency(sale.grandTotal)}`, 390, y + 58);

    doc.save(`${sale.invoiceNumber}.pdf`);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            POINT OF SALE // INSTANT STOCK DEDUCTION
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Sales & Terminal
          </h1>
        </div>
        <div className="inline-flex rounded-xl border border-white/10 bg-[#0A0D0B] p-1">
          <button
            type="button"
            onClick={() => setViewTab('POS')}
            className={`rounded-lg px-4 py-1.5 text-xs font-heading font-semibold transition ${
              viewTab === 'POS' ? 'bg-[#B6FF00] text-[#050505]' : 'text-[#C0C0C0]'
            }`}
          >
            POS Terminal
          </button>
          <button
            type="button"
            onClick={() => setViewTab('HISTORY')}
            className={`rounded-lg px-4 py-1.5 text-xs font-heading font-semibold transition ${
              viewTab === 'HISTORY' ? 'bg-[#B6FF00] text-[#050505]' : 'text-[#C0C0C0]'
            }`}
          >
            Invoices ({sales.length})
          </button>
        </div>
      </div>

      {viewTab === 'POS' ? (
        <div className="no-print grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Product Selection */}
          <div className="xl:col-span-7 space-y-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search in-stock SKUs to add to cart..."
                className="w-full rounded-xl border border-white/12 bg-[#0A0D0B] pl-10 pr-4 py-3 text-sm text-white focus:border-[#B6FF00] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[640px] overflow-y-auto pr-1">
              {filteredProducts.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addToCart(p)}
                  className="text-left nexus-glass nexus-glass-hover rounded-2xl p-3 flex flex-col justify-between gap-2.5 group"
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-12 w-14 rounded-lg object-cover border border-white/10 shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-mono text-[10px] text-[#B6FF00]">{p.sku}</p>
                      <p className="text-xs font-semibold text-[#F5F5F5] line-clamp-2 group-hover:text-[#B6FF00] transition">
                        {p.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/8 pt-2">
                    <span className="font-mono text-sm font-bold text-[#F5F5F5]">
                      {formatCurrency(p.sellingPrice)}
                    </span>
                    <span className="font-mono text-[10px] text-[#858B85]">
                      {p.stockQuantity} avail
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Cart & Checkout */}
          <div className="xl:col-span-5 nexus-glass rounded-2xl p-5 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-4 w-4 text-[#B6FF00]" />
                  <h2 className="font-heading text-base font-bold text-[#F5F5F5]">Active Cart</h2>
                </div>
                <span className="font-mono text-xs text-[#B6FF00]">{cart.length} SKUs</span>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-1">
                  Customer Account
                </label>
                <select
                  value={customerId}
                  onChange={(e) => setCustomerId(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-xs text-white"
                >
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.tier}) — {c.company}
                    </option>
                  ))}
                </select>
              </div>

              {/* Cart Items */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {cart.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-white/10 p-6 text-center text-xs text-[#858B85]">
                    Select products from the left grid to initialize checkout.
                  </div>
                ) : (
                  cart.map((item) => (
                    <div
                      key={item.productId}
                      className="rounded-xl border border-white/8 bg-[#050505]/80 p-3 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#F5F5F5] truncate">{item.productName}</p>
                        <p className="font-mono text-[10px] text-[#858B85]">
                          {formatCurrency(item.unitPrice)} each
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, -1)}
                          className="rounded-lg border border-white/10 p-1 text-[#C0C0C0] hover:text-white"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs w-6 text-center">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, 1)}
                          className="rounded-lg border border-white/10 p-1 text-[#C0C0C0] hover:text-white"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                        <span className="font-mono text-xs font-bold text-[#B6FF00] w-20 text-right">
                          {formatCurrency(item.lineTotal)}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.productId, -item.quantity)}
                          className="text-[#FF3B5C] p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Payment & Totals */}
            <div className="space-y-4 border-t border-white/10 pt-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-1">
                    Discount (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(Math.min(50, Math.max(0, Number(e.target.value))))}
                    className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 font-mono text-xs text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-1">
                    Tax Rate
                  </label>
                  <div className="rounded-xl border border-white/8 bg-[#050505]/60 px-3 py-2 font-mono text-xs text-[#C0C0C0]">
                    {taxRate}% GST (INR)
                  </div>
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] uppercase text-[#858B85] mb-1.5">
                  Payment Method (Mock)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {(
                    [
                      ['CASH', 'Cash', Banknote],
                      ['UPI', 'UPI', QrCode],
                      ['CARD', 'Card', CreditCard],
                      ['BANK_TRANSFER', 'Bank', Landmark],
                    ] as const
                  ).map(([code, label, Icon]) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setPaymentMethod(code)}
                      className={`rounded-xl border py-2 px-1 flex flex-col items-center gap-1 text-[10px] font-mono transition ${
                        paymentMethod === code
                          ? 'border-[#B6FF00] bg-[#B6FF00]/15 text-[#B6FF00]'
                          : 'border-white/10 bg-[#050505] text-[#C0C0C0]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#050505] border border-white/8 p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between text-[#C0C0C0]">
                  <span>Subtotal</span>
                  <span className="font-mono">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-[#00A86B]">
                  <span>Discount ({discountPercent}%)</span>
                  <span className="font-mono">-{formatCurrency(discountAmount)}</span>
                </div>
                <div className="flex justify-between text-[#C0C0C0]">
                  <span>Tax ({taxRate}%)</span>
                  <span className="font-mono">{formatCurrency(taxAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 text-base font-bold">
                  <span className="text-[#F5F5F5]">Grand Total</span>
                  <span className="font-mono text-[#B6FF00]">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <MagneticButton
                size="lg"
                disabled={!cart.length}
                onClick={handleCheckout}
                className="w-full"
              >
                <Receipt className="h-4 w-4" />
                Complete Sale & Generate Invoice
              </MagneticButton>
            </div>
          </div>
        </div>
      ) : (
        /* Sales History Table */
        <div className="no-print nexus-glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-[#0A0D0B] font-mono text-[10px] uppercase tracking-[0.16em] text-[#858B85]">
                <tr>
                  <th className="p-3.5">Invoice</th>
                  <th className="p-3.5">Customer</th>
                  <th className="p-3.5">Items</th>
                  <th className="p-3.5">Method</th>
                  <th className="p-3.5">Grand Total</th>
                  <th className="p-3.5">Date</th>
                  <th className="p-3.5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-white/[0.03] transition">
                    <td className="p-3.5 font-mono font-bold text-[#B6FF00]">{sale.invoiceNumber}</td>
                    <td className="p-3.5 font-semibold text-[#F5F5F5]">{sale.customerName}</td>
                    <td className="p-3.5 text-[#C0C0C0]">{sale.items.length} line(s)</td>
                    <td className="p-3.5 font-mono text-[#00A86B]">{sale.paymentMethod}</td>
                    <td className="p-3.5 font-mono font-bold text-[#F5F5F5]">
                      {formatCurrency(sale.grandTotal)}
                    </td>
                    <td className="p-3.5 font-mono text-[#858B85]">{formatDateTime(sale.createdAt)}</td>
                    <td className="p-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setInvoiceSale(sale)}
                        className="rounded-lg border border-white/12 px-2.5 py-1 font-mono text-[10px] text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505] transition"
                      >
                        Invoice
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Invoice Preview + Print Modal */}
      <Modal
        open={Boolean(invoiceSale)}
        onClose={() => setInvoiceSale(null)}
        title={`Invoice ${invoiceSale?.invoiceNumber ?? ''}`}
        subtitle="Frontend Print & PDF Export Ready"
      >
        {invoiceSale && (
          <div className="space-y-5">
            <div className="print-only-invoice rounded-xl border border-white/12 bg-[#050505] p-6 space-y-4">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <h3 className="font-display text-2xl font-extrabold tracking-widest text-[#B6FF00]">
                    NEXUS
                  </h3>
                  <p className="font-mono text-[10px] text-[#858B85]">
                    AUTONOMOUS INVENTORY COMMAND • DEMO INVOICE
                  </p>
                </div>
                <div className="text-right font-mono text-xs">
                  <p className="font-bold text-[#F5F5F5]">{invoiceSale.invoiceNumber}</p>
                  <p className="text-[#858B85]">{formatDateTime(invoiceSale.createdAt)}</p>
                </div>
              </div>

              <div className="flex justify-between text-xs">
                <div>
                  <p className="text-[#858B85]">Billed To</p>
                  <p className="font-semibold text-[#F5F5F5]">{invoiceSale.customerName}</p>
                </div>
                <div className="text-right">
                  <p className="text-[#858B85]">Payment Channel</p>
                  <p className="font-mono text-[#B6FF00]">{invoiceSale.paymentMethod}</p>
                </div>
              </div>

              <table className="w-full text-left text-xs border-t border-b border-white/10">
                <thead className="font-mono text-[10px] text-[#858B85]">
                  <tr>
                    <th className="py-2">SKU</th>
                    <th className="py-2">Item</th>
                    <th className="py-2 text-right">Qty</th>
                    <th className="py-2 text-right">Price</th>
                    <th className="py-2 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/8">
                  {invoiceSale.items.map((item) => (
                    <tr key={item.productId}>
                      <td className="py-2 font-mono text-[#B6FF00]">{item.sku}</td>
                      <td className="py-2 text-[#F5F5F5]">{item.productName}</td>
                      <td className="py-2 text-right font-mono">{item.quantity}</td>
                      <td className="py-2 text-right font-mono">{formatCurrency(item.unitPrice)}</td>
                      <td className="py-2 text-right font-mono font-semibold">{formatCurrency(item.lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="ml-auto max-w-xs space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Subtotal</span>
                  <span className="font-mono">{formatCurrency(invoiceSale.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Discount ({invoiceSale.discountPercent}%)</span>
                  <span className="font-mono">-{formatCurrency(invoiceSale.discountAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Tax ({invoiceSale.taxRate}%)</span>
                  <span className="font-mono">{formatCurrency(invoiceSale.taxAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-white/15 pt-2 text-sm font-bold">
                  <span>Grand Total</span>
                  <span className="font-mono text-[#B6FF00]">{formatCurrency(invoiceSale.grandTotal)}</span>
                </div>
              </div>
            </div>

            <div className="no-print flex justify-end gap-2">
              <MagneticButton variant="secondary" onClick={() => downloadInvoicePdf(invoiceSale)}>
                <Download className="h-4 w-4 text-[#B6FF00]" /> Download PDF
              </MagneticButton>
              <MagneticButton onClick={() => window.print()}>
                <Printer className="h-4 w-4" /> Print Invoice
              </MagneticButton>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
