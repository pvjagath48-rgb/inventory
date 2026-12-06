import React, { useMemo, useState } from 'react';
import { Activity, Download, Search } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { MovementType } from '@/types/inventory';
import { formatDateTime } from '@/utils/formatters';
import { exportToCsv } from '@/utils/export';
import { MagneticButton } from '@/components/ui/MagneticButton';

export const StockMovementsPage: React.FC = () => {
  const movements = useNexusStore((s) => s.movements);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [typeFilter, setTypeFilter] = useState<MovementType | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return movements.filter((m) => {
      if (typeFilter !== 'ALL' && m.type !== typeFilter) return false;
      if (
        q &&
        !m.productName.toLowerCase().includes(q) &&
        !m.sku.toLowerCase().includes(q) &&
        !m.reference.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [movements, typeFilter, search]);

  const handleExport = () => {
    exportToCsv('nexus-stock-movements.csv', filtered.map((m) => ({ ...m })));
    pushToast({ title: 'Audit Log Exported', message: `${filtered.length} movements exported.`, variant: 'info' });
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            LEDGER AUDIT // {movements.length} EVENTS
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Stock Movements
          </h1>
        </div>
        <MagneticButton variant="secondary" onClick={handleExport}>
          <Download className="h-4 w-4 text-[#B6FF00]" />
          Export CSV
        </MagneticButton>
      </div>

      <div className="nexus-glass rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              'ALL',
              'PURCHASE_IN',
              'SALE_OUT',
              'ADJUSTMENT_ADD',
              'ADJUSTMENT_REDUCE',
              'TRANSFER',
              'DAMAGED',
            ] as const
          ).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-xl px-3 py-1.5 font-mono text-[11px] border transition ${
                typeFilter === t
                  ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] font-bold'
                  : 'bg-[#050505] text-[#C0C0C0] border-white/10 hover:border-[#B6FF00]/40'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search SKU, ref, product..."
            className="w-full rounded-xl border border-white/10 bg-[#050505] pl-9 pr-3 py-2 text-xs text-white focus:border-[#B6FF00] focus:outline-none"
          />
        </div>
      </div>

      <div className="nexus-glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-white/10 bg-[#0A0D0B] font-mono text-[10px] uppercase tracking-[0.16em] text-[#858B85]">
              <tr>
                <th className="p-3.5">Timestamp</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Product / SKU</th>
                <th className="p-3.5">Delta</th>
                <th className="p-3.5">Balance</th>
                <th className="p-3.5">Reference</th>
                <th className="p-3.5">Reason / Operator</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-white/[0.03] transition">
                  <td className="p-3.5 font-mono text-[#858B85] whitespace-nowrap">
                    {formatDateTime(m.timestamp)}
                  </td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#050505] px-2.5 py-0.5 font-mono text-[10px] text-[#F5F5F5]">
                      <Activity className="h-3 w-3 text-[#B6FF00]" />
                      {m.type}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <p className="font-semibold text-[#F5F5F5]">{m.productName}</p>
                    <p className="font-mono text-[10px] text-[#858B85]">{m.sku}</p>
                  </td>
                  <td className="p-3.5 font-mono font-bold">
                    <span className={m.quantityDelta >= 0 ? 'text-[#B6FF00]' : 'text-[#FF3B5C]'}>
                      {m.type === 'TRANSFER'
                        ? `${m.fromWarehouse} → ${m.toWarehouse}`
                        : m.quantityDelta > 0
                        ? `+${m.quantityDelta}`
                        : m.quantityDelta}
                    </span>
                  </td>
                  <td className="p-3.5 font-mono text-[#C0C0C0]">
                    {m.previousStock} → <span className="text-[#F5F5F5] font-semibold">{m.newStock}</span>
                  </td>
                  <td className="p-3.5 font-mono text-[#00A86B]">{m.reference}</td>
                  <td className="p-3.5">
                    <p className="text-[#C0C0C0]">{m.reason}</p>
                    <p className="font-mono text-[10px] text-[#858B85]">{m.performedBy}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
