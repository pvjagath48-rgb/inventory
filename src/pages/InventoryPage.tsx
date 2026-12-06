import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Box,
  MinusCircle,
  PlusCircle,
  Search,
  ShieldAlert,
} from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { MovementType, Product, StockStatus, WarehouseZone } from '@/types/inventory';
import {
  formatDateTime,
  getAvailableStock,
  getStockStatus,
  getStockStatusMeta,
} from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

type ActionMode = 'ADD' | 'REDUCE' | 'TRANSFER' | 'DAMAGED' | null;

export const InventoryPage: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const movements = useNexusStore((s) => s.movements);
  const adjustStock = useNexusStore((s) => s.adjustStock);
  const transferStock = useNexusStore((s) => s.transferStock);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [tab, setTab] = useState<'ALL' | StockStatus>('ALL');
  const [search, setSearch] = useState('');
  const [actionMode, setActionMode] = useState<ActionMode>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>(products[0]?.id ?? '');
  const [quantity, setQuantity] = useState(5);
  const [reason, setReason] = useState('');
  const [toWarehouse, setToWarehouse] = useState<WarehouseZone>('ZONE-B');
  const [toRackCode, setToRackCode] = useState('B1-04');

  const summary = useMemo(() => {
    let current = 0;
    let available = 0;
    let reserved = 0;
    let low = 0;
    let out = 0;
    let over = 0;

    products.forEach((p) => {
      current += p.stockQuantity;
      reserved += p.reservedQuantity;
      available += getAvailableStock(p);
      const st = getStockStatus(p);
      if (st === 'LOW_STOCK') low += 1;
      if (st === 'OUT_OF_STOCK') out += 1;
      if (st === 'OVERSTOCKED') over += 1;
    });

    return { current, available, reserved, low, out, over };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (tab !== 'ALL' && getStockStatus(p) !== tab) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [products, tab, search]);

  const openAction = (mode: ActionMode, product?: Product) => {
    setActionMode(mode);
    if (product) setSelectedProductId(product.id);
    else if (!selectedProductId && products[0]) setSelectedProductId(products[0].id);
    setQuantity(5);
    setReason('');
  };

  const handleActionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const target = products.find((p) => p.id === selectedProductId);
    if (!target || quantity <= 0) return;

    if (actionMode === 'TRANSFER') {
      transferStock({
        productId: target.id,
        toWarehouse,
        toRackCode,
        quantity,
        reason: reason || 'Inter-zone rack rebalancing',
      });
      pushToast({
        title: 'Stock Transferred',
        message: `${target.sku} moved to ${toWarehouse} (${toRackCode})`,
        variant: 'info',
      });
    } else if (actionMode) {
      const typeMap: Record<'ADD' | 'REDUCE' | 'DAMAGED', Extract<MovementType, 'ADJUSTMENT_ADD' | 'ADJUSTMENT_REDUCE' | 'DAMAGED'>> = {
        ADD: 'ADJUSTMENT_ADD',
        REDUCE: 'ADJUSTMENT_REDUCE',
        DAMAGED: 'DAMAGED',
      };
      adjustStock({
        productId: target.id,
        type: typeMap[actionMode],
        quantity,
        reason: reason || `Manual ${actionMode.toLowerCase()} operation`,
      });
      pushToast({
        title: actionMode === 'ADD' ? 'Stock Added' : actionMode === 'DAMAGED' ? 'Damaged Goods Logged' : 'Stock Reduced',
        message: `${target.name} updated by ${actionMode === 'ADD' ? '+' : '-'}${quantity} units.`,
        variant: actionMode === 'ADD' ? 'success' : 'warning',
      });
    }
    setActionMode(null);
  };

  const metricsStrip = [
    { label: 'Current Stock', value: summary.current, accent: 'text-[#F5F5F5]' },
    { label: 'Available Stock', value: summary.available, accent: 'text-[#B6FF00]' },
    { label: 'Reserved Stock', value: summary.reserved, accent: 'text-[#C0C0C0]' },
    { label: 'Low Stock SKUs', value: summary.low, accent: 'text-[#FFB800]' },
    { label: 'Out of Stock SKUs', value: summary.out, accent: 'text-[#FF3B5C]' },
    { label: 'Overstocked SKUs', value: summary.over, accent: 'text-[#00A86B]' },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            STOCK CONTROL // LIVE ALLOCATION
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Inventory Operations
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <MagneticButton variant="primary" size="sm" onClick={() => openAction('ADD')}>
            <PlusCircle className="h-4 w-4" /> Add Stock
          </MagneticButton>
          <MagneticButton variant="secondary" size="sm" onClick={() => openAction('REDUCE')}>
            <MinusCircle className="h-4 w-4 text-[#FFB800]" /> Reduce Stock
          </MagneticButton>
          <MagneticButton variant="secondary" size="sm" onClick={() => openAction('TRANSFER')}>
            <ArrowLeftRight className="h-4 w-4 text-[#00A86B]" /> Transfer Zone
          </MagneticButton>
          <MagneticButton variant="danger" size="sm" onClick={() => openAction('DAMAGED')}>
            <ShieldAlert className="h-4 w-4" /> Log Damaged
          </MagneticButton>
        </div>
      </div>

      {/* 6 Stock Condition Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {metricsStrip.map((m) => (
          <div key={m.label} className="nexus-glass rounded-2xl p-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#858B85]">{m.label}</p>
            <p className={`mt-1.5 font-display text-2xl font-extrabold ${m.accent}`}>{m.value.toLocaleString()}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="nexus-glass rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              ['ALL', 'All Inventory'],
              ['HEALTHY', 'Healthy'],
              ['LOW_STOCK', 'Low Stock'],
              ['OUT_OF_STOCK', 'Out of Stock'],
              ['OVERSTOCKED', 'Overstocked'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-xl px-3 py-1.5 text-xs font-heading font-semibold transition ${
                tab === key
                  ? 'bg-[#B6FF00] text-[#050505]'
                  : 'bg-[#050505] text-[#C0C0C0] border border-white/10 hover:border-[#B6FF00]/40'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter SKU or product..."
            className="w-full rounded-xl border border-white/10 bg-[#050505] pl-9 pr-3 py-2 text-xs text-white focus:border-[#B6FF00] focus:outline-none"
          />
        </div>
      </div>

      {/* Main Grid: Stock Ledger + Movement Timeline */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 nexus-glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-[#0A0D0B] font-mono text-[10px] uppercase tracking-[0.16em] text-[#858B85]">
                <tr>
                  <th className="p-3.5">Product</th>
                  <th className="p-3.5">Zone / Rack</th>
                  <th className="p-3.5">Current</th>
                  <th className="p-3.5">Reserved</th>
                  <th className="p-3.5">Available</th>
                  <th className="p-3.5">Condition</th>
                  <th className="p-3.5 text-right">Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {filteredProducts.map((p) => {
                  const st = getStockStatus(p);
                  const meta = getStockStatusMeta(st);
                  const avail = getAvailableStock(p);
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.03] transition">
                      <td className="p-3.5">
                        <p className="font-semibold text-[#F5F5F5]">{p.name}</p>
                        <p className="font-mono text-[10px] text-[#858B85]">{p.sku}</p>
                      </td>
                      <td className="p-3.5 font-mono text-[#C0C0C0]">
                        {p.warehouse} • {p.rackCode}
                      </td>
                      <td className="p-3.5 font-mono font-bold text-[#F5F5F5]">{p.stockQuantity}</td>
                      <td className="p-3.5 font-mono text-[#858B85]">{p.reservedQuantity}</td>
                      <td className="p-3.5 font-mono font-bold text-[#B6FF00]">{avail}</td>
                      <td className="p-3.5">
                        <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${meta.badgeClass}`}>
                          {meta.short}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openAction('ADD', p)}
                            className="rounded-lg border border-white/10 px-2 py-1 font-mono text-[10px] text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505]"
                          >
                            + In
                          </button>
                          <button
                            type="button"
                            onClick={() => openAction('REDUCE', p)}
                            className="rounded-lg border border-white/10 px-2 py-1 font-mono text-[10px] text-[#FFB800] hover:bg-[#FFB800] hover:text-[#050505]"
                          >
                            - Out
                          </button>
                          <button
                            type="button"
                            onClick={() => openAction('TRANSFER', p)}
                            className="rounded-lg border border-white/10 px-2 py-1 font-mono text-[10px] text-[#C0C0C0] hover:border-[#B6FF00]"
                          >
                            Move
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Live Movement Timeline */}
        <div className="xl:col-span-4 nexus-glass rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4 border-b border-white/8 pb-3">
            <h2 className="font-heading text-base font-bold text-[#F5F5F5]">Movement Timeline</h2>
            <span className="font-mono text-[10px] text-[#B6FF00]">{movements.length} LOGS</span>
          </div>
          <div className="space-y-4 max-h-[640px] overflow-y-auto pr-1">
            {movements.slice(0, 14).map((m) => (
              <div key={m.id} className="relative pl-5 border-l border-white/12">
                <span
                  className={`absolute -left-[5px] top-1.5 h-2.5 w-2.5 rounded-full ${
                    m.type === 'DAMAGED'
                      ? 'bg-[#FF3B5C]'
                      : m.quantityDelta > 0
                      ? 'bg-[#B6FF00]'
                      : 'bg-[#FFB800]'
                  }`}
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[#B6FF00]">
                    {m.type.replace('_', ' ')}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#F5F5F5]">
                    {m.type === 'TRANSFER'
                      ? `${m.fromWarehouse}→${m.toWarehouse}`
                      : m.quantityDelta > 0
                      ? `+${m.quantityDelta}`
                      : m.quantityDelta}
                  </span>
                </div>
                <p className="text-xs font-semibold text-[#F5F5F5] mt-0.5">{m.productName}</p>
                <p className="text-[11px] text-[#858B85]">{m.reason}</p>
                <p className="font-mono text-[10px] text-[#858B85]/70 mt-1">
                  {m.reference} • {formatDateTime(m.timestamp)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Adjustment / Transfer / Damaged Modal */}
      <Modal
        open={Boolean(actionMode)}
        onClose={() => setActionMode(null)}
        title={
          actionMode === 'ADD'
            ? 'Stock Addition'
            : actionMode === 'REDUCE'
            ? 'Stock Reduction'
            : actionMode === 'TRANSFER'
            ? 'Inter-Zone Stock Transfer'
            : 'Report Damaged Goods'
        }
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleActionSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
              Target SKU
            </label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2.5 text-sm text-white"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.sku} — {p.name} (Stock: {p.stockQuantity})
                </option>
              ))}
            </select>
          </div>

          {actionMode === 'TRANSFER' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
                  Destination Zone
                </label>
                <select
                  value={toWarehouse}
                  onChange={(e) => setToWarehouse(e.target.value as WarehouseZone)}
                  className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white"
                >
                  <option value="ZONE-A">ZONE-A</option>
                  <option value="ZONE-B">ZONE-B</option>
                  <option value="ZONE-C">ZONE-C</option>
                  <option value="ZONE-D">ZONE-D</option>
                </select>
              </div>
              <div>
                <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
                  Destination Rack
                </label>
                <input
                  value={toRackCode}
                  onChange={(e) => setToRackCode(e.target.value)}
                  required
                  className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
              Quantity
            </label>
            <input
              type="number"
              min={1}
              required
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white font-mono"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">
              Audit Reason / Notes
            </label>
            <textarea
              rows={2}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Cycle count reconciliation, QA quarantine, bay rebalancing..."
              className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div className="flex justify-end gap-2">
            <MagneticButton variant="ghost" onClick={() => setActionMode(null)}>
              Cancel
            </MagneticButton>
            <MagneticButton type="submit" variant={actionMode === 'DAMAGED' ? 'danger' : 'primary'}>
              Execute Operation
            </MagneticButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
