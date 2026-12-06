import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileSpreadsheet, Plus, Search, Trash2 } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { PurchaseOrder, PurchaseOrderItem } from '@/types/inventory';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

export const PurchaseOrdersPage: React.FC = () => {
  const purchaseOrders = useNexusStore((s) => s.purchaseOrders);
  const suppliers = useNexusStore((s) => s.suppliers);
  const products = useNexusStore((s) => s.products);
  const createPurchaseOrder = useNexusStore((s) => s.createPurchaseOrder);
  const updatePurchaseOrderStatus = useNexusStore((s) => s.updatePurchaseOrderStatus);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | PurchaseOrder['deliveryStatus']>('ALL');

  // Creation Wizard State
  const [wizardOpen, setWizardOpen] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? '');
  const [expectedDelivery, setExpectedDelivery] = useState('2026-12-18');
  const [taxRate, setTaxRate] = useState(8);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState<PurchaseOrderItem[]>([]);
  const [pickedProductId, setPickedProductId] = useState(products[0]?.id ?? '');
  const [pickedQty, setPickedQty] = useState(10);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return purchaseOrders.filter((po) => {
      if (statusFilter !== 'ALL' && po.deliveryStatus !== statusFilter) return false;
      if (q && !po.orderNumber.toLowerCase().includes(q) && !po.supplierName.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [purchaseOrders, search, statusFilter]);

  const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
  const taxAmount = Math.round(subtotal * (taxRate / 100) * 100) / 100;
  const grandTotal = Math.round((subtotal + taxAmount) * 100) / 100;

  const openWizard = () => {
    setStep(1);
    setSupplierId(suppliers[0]?.id ?? '');
    setPickedProductId(products[0]?.id ?? '');
    setPickedQty(10);
    setItems([]);
    setNotes('');
    setWizardOpen(true);
  };

  const addLineItem = () => {
    const prod = products.find((p) => p.id === pickedProductId);
    if (!prod || pickedQty <= 0) return;
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === prod.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === prod.id
            ? {
                ...i,
                quantity: i.quantity + pickedQty,
                subtotal: (i.quantity + pickedQty) * i.unitPrice,
              }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: prod.id,
          productName: prod.name,
          sku: prod.sku,
          quantity: pickedQty,
          unitPrice: prod.purchasePrice,
          subtotal: pickedQty * prod.purchasePrice,
        },
      ];
    });
  };

  const submitWizard = () => {
    if (!items.length) return;
    const po = createPurchaseOrder({
      supplierId,
      items,
      subtotal,
      taxRate,
      taxAmount,
      grandTotal,
      expectedDelivery: new Date(expectedDelivery).toISOString(),
      paymentStatus: 'PENDING',
      deliveryStatus: 'PROCESSING',
      notes,
    });
    pushToast({
      title: 'Purchase Order Issued',
      message: `${po.orderNumber} created for ${formatCurrency(po.grandTotal)}`,
      variant: 'success',
    });
    setWizardOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            PROCUREMENT // {purchaseOrders.length} ORDERS
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Purchase Orders
          </h1>
        </div>
        <MagneticButton onClick={openWizard}>
          <Plus className="h-4 w-4" />
          New Purchase Order
        </MagneticButton>
      </div>

      {/* Filters */}
      <div className="nexus-glass rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'PROCESSING', 'IN_TRANSIT', 'DELIVERED', 'DELAYED'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3 py-1.5 font-mono text-[11px] border transition ${
                statusFilter === st
                  ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] font-bold'
                  : 'bg-[#050505] text-[#C0C0C0] border-white/10 hover:border-[#B6FF00]/40'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search PO number or supplier..."
            className="w-full rounded-xl border border-white/10 bg-[#050505] pl-9 pr-3 py-2 text-xs text-white focus:border-[#B6FF00] focus:outline-none"
          />
        </div>
      </div>

      {/* PO Table */}
      <div className="nexus-glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0A0D0B] font-mono text-[10px] uppercase tracking-[0.16em] text-[#858B85]">
              <tr>
                <th className="p-3.5">Order ID</th>
                <th className="p-3.5">Supplier</th>
                <th className="p-3.5">Line Items</th>
                <th className="p-3.5">Order / ETA</th>
                <th className="p-3.5">Subtotal / Tax</th>
                <th className="p-3.5">Grand Total</th>
                <th className="p-3.5">Payment</th>
                <th className="p-3.5">Delivery</th>
                <th className="p-3.5 text-right">Receive</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {filtered.map((po) => (
                <tr key={po.id} className="hover:bg-white/[0.03] transition">
                  <td className="p-3.5 font-mono font-bold text-[#B6FF00]">{po.orderNumber}</td>
                  <td className="p-3.5 font-semibold text-[#F5F5F5]">{po.supplierName}</td>
                  <td className="p-3.5 text-[#C0C0C0]">
                    {po.items.map((i) => `${i.sku} (×${i.quantity})`).join(', ')}
                  </td>
                  <td className="p-3.5 font-mono text-[#858B85]">
                    <div>{formatDate(po.orderDate)}</div>
                    <div className="text-[10px] text-[#C0C0C0]">ETA {formatDate(po.expectedDelivery)}</div>
                  </td>
                  <td className="p-3.5 font-mono text-[#C0C0C0]">
                    <div>{formatCurrency(po.subtotal)}</div>
                    <div className="text-[10px] text-[#858B85]">Tax {formatCurrency(po.taxAmount)}</div>
                  </td>
                  <td className="p-3.5 font-mono font-bold text-[#F5F5F5]">
                    {formatCurrency(po.grandTotal)}
                  </td>
                  <td className="p-3.5">
                    <select
                      value={po.paymentStatus}
                      onChange={(e) =>
                        updatePurchaseOrderStatus(po.id, {
                          paymentStatus: e.target.value as PurchaseOrder['paymentStatus'],
                        })
                      }
                      className="rounded-lg border border-white/12 bg-[#050505] px-2 py-1 font-mono text-[10px] text-[#F5F5F5]"
                    >
                      <option value="PAID">PAID</option>
                      <option value="PARTIAL">PARTIAL</option>
                      <option value="PENDING">PENDING</option>
                    </select>
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                        po.deliveryStatus === 'DELIVERED'
                          ? 'bg-[#00A86B]/15 text-[#00A86B] border-[#00A86B]/30'
                          : po.deliveryStatus === 'DELAYED'
                          ? 'bg-[#FF3B5C]/15 text-[#FF3B5C] border-[#FF3B5C]/30'
                          : 'bg-[#B6FF00]/12 text-[#B6FF00] border-[#B6FF00]/30'
                      }`}
                    >
                      {po.deliveryStatus}
                    </span>
                  </td>
                  <td className="p-3.5 text-right">
                    {po.deliveryStatus !== 'DELIVERED' ? (
                      <button
                        type="button"
                        onClick={() => {
                          updatePurchaseOrderStatus(po.id, { deliveryStatus: 'DELIVERED' });
                          pushToast({
                            title: 'Shipment Received',
                            message: `${po.orderNumber} delivered — warehouse stock incremented.`,
                            variant: 'success',
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B6FF00]/15 px-2.5 py-1 font-mono text-[10px] text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505] transition"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Mark Delivered
                      </button>
                    ) : (
                      <span className="font-mono text-[10px] text-[#858B85]">Stocked</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* PO Creation Wizard Modal */}
      <Modal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title="Purchase Order Creation Wizard"
        subtitle={`Step ${step} of 3 — Automated Procurement Intake`}
        maxWidthClass="max-w-2xl"
      >
        <div className="space-y-5">
          {/* Wizard Stepper */}
          <div className="grid grid-cols-3 gap-2">
            {[
              [1, 'Supplier & ETA'],
              [2, 'Line Items'],
              [3, 'Review & Issue'],
            ].map(([n, label]) => (
              <div
                key={n}
                className={`rounded-xl border px-3 py-2 font-mono text-[11px] flex items-center gap-2 ${
                  step === n
                    ? 'border-[#B6FF00] bg-[#B6FF00]/12 text-[#B6FF00]'
                    : step > Number(n)
                    ? 'border-[#00A86B]/40 bg-[#00A86B]/10 text-[#00A86B]'
                    : 'border-white/10 bg-[#050505] text-[#858B85]'
                }`}
              >
                <span className="font-bold">0{n}</span>
                <span>{label}</span>
              </div>
            ))}
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
                  Select Supplier
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2.5 text-sm text-white"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} — {s.company} (Lead: {s.leadTimeDays}d)
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
                    Expected Delivery
                  </label>
                  <input
                    type="date"
                    value={expectedDelivery}
                    onChange={(e) => setExpectedDelivery(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
                    Tax Rate (%)
                  </label>
                  <input
                    type="number"
                    value={taxRate}
                    onChange={(e) => setTaxRate(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
                  Shipping Instructions
                </label>
                <input
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Climate-controlled dock bay C..."
                  className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white"
                />
              </div>
              <div className="flex justify-end">
                <MagneticButton onClick={() => setStep(2)}>Next: Add Products →</MagneticButton>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={pickedProductId}
                  onChange={(e) => setPickedProductId(e.target.value)}
                  className="flex-1 rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-xs text-white"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.sku} — {p.name} ({formatCurrency(p.purchasePrice)})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={pickedQty}
                  onChange={(e) => setPickedQty(Number(e.target.value))}
                  className="w-24 rounded-xl border border-white/12 bg-[#050505] px-3 py-2 font-mono text-xs text-white"
                />
                <MagneticButton size="sm" onClick={addLineItem}>
                  Add Line
                </MagneticButton>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#050505] divide-y divide-white/8 max-h-52 overflow-y-auto">
                {items.length === 0 ? (
                  <p className="p-4 text-center text-xs text-[#858B85]">No line items added yet.</p>
                ) : (
                  items.map((item) => (
                    <div key={item.productId} className="flex items-center justify-between px-3.5 py-2.5 text-xs">
                      <div>
                        <p className="font-semibold text-[#F5F5F5]">{item.productName}</p>
                        <p className="font-mono text-[10px] text-[#858B85]">
                          {item.sku} • {item.quantity} × {formatCurrency(item.unitPrice)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold text-[#B6FF00]">{formatCurrency(item.subtotal)}</span>
                        <button
                          type="button"
                          onClick={() => setItems((prev) => prev.filter((i) => i.productId !== item.productId))}
                          className="text-[#FF3B5C]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="flex justify-between">
                <MagneticButton variant="ghost" onClick={() => setStep(1)}>← Back</MagneticButton>
                <MagneticButton disabled={!items.length} onClick={() => setStep(3)}>
                  Next: Review Totals →
                </MagneticButton>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-xl border border-white/10 bg-[#050505] p-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Supplier</span>
                  <span className="font-semibold text-[#F5F5F5]">
                    {suppliers.find((s) => s.id === supplierId)?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Line Items</span>
                  <span className="font-mono text-[#F5F5F5]">{items.length} SKUs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Subtotal</span>
                  <span className="font-mono text-[#F5F5F5]">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#858B85]">Tax ({taxRate}%)</span>
                  <span className="font-mono text-[#F5F5F5]">{formatCurrency(taxAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                  <span className="text-[#F5F5F5]">Grand Total</span>
                  <span className="font-mono text-[#B6FF00]">{formatCurrency(grandTotal)}</span>
                </div>
              </div>

              <div className="flex justify-between">
                <MagneticButton variant="ghost" onClick={() => setStep(2)}>← Back</MagneticButton>
                <MagneticButton onClick={submitWizard}>
                  <FileSpreadsheet className="h-4 w-4" /> Issue Purchase Order
                </MagneticButton>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
};
