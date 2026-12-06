import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Box, Layers, RotateCcw, SlidersHorizontal, Warehouse } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { RackNode, WarehouseScene3D } from '@/three/WarehouseScene3D';
import { Product, WarehouseZone } from '@/types/inventory';
import { formatCurrency, getStockStatus, getStockStatusMeta } from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

const ZONES: Array<{ id: WarehouseZone | 'ALL'; label: string; specialty: string }> = [
  { id: 'ALL', label: 'All Bays', specialty: 'Full Facility Overview' },
  { id: 'ZONE-A', label: 'Zone A', specialty: 'Compute & HUD' },
  { id: 'ZONE-B', label: 'Zone B', specialty: 'Optics & RF' },
  { id: 'ZONE-C', label: 'Zone C', specialty: 'Carbon & Mobility' },
  { id: 'ZONE-D', label: 'Zone D', specialty: 'Power & Cryo' },
];

export const WarehousePage: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const adjustStock = useNexusStore((s) => s.adjustStock);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [selectedZone, setSelectedZone] = useState<WarehouseZone | 'ALL'>('ALL');
  const [selectedRack, setSelectedRack] = useState<RackNode | null>(null);
  const [adjustTarget, setAdjustTarget] = useState<Product | null>(null);
  const [adjustDelta, setAdjustDelta] = useState(10);

  const zoneProducts = useMemo(() => {
    if (selectedRack) {
      // Live sync rack products from current store state
      return products.filter(
        (p) => p.warehouse === selectedRack.zone && selectedRack.products.some((rp) => rp.id === p.id)
      );
    }
    return selectedZone === 'ALL' ? products : products.filter((p) => p.warehouse === selectedZone);
  }, [products, selectedZone, selectedRack]);

  const zoneStats = useMemo(() => {
    const units = zoneProducts.reduce((s, p) => s + p.stockQuantity, 0);
    const low = zoneProducts.filter((p) => getStockStatus(p) === 'LOW_STOCK').length;
    const out = zoneProducts.filter((p) => getStockStatus(p) === 'OUT_OF_STOCK').length;
    const value = zoneProducts.reduce((s, p) => s + p.stockQuantity * p.sellingPrice, 0);
    return { units, low, out, value };
  }, [zoneProducts]);

  const handleQuickRestock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustTarget || adjustDelta <= 0) return;
    adjustStock({
      productId: adjustTarget.id,
      type: 'ADJUSTMENT_ADD',
      quantity: adjustDelta,
      reason: `3D Warehouse Console rapid restock in ${adjustTarget.warehouse}`,
    });
    pushToast({
      title: 'Rack Replenished',
      message: `Added +${adjustDelta} units to ${adjustTarget.name}`,
      variant: 'success',
    });
    setAdjustTarget(null);
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            SPATIAL TWIN // THREE.JS REACT THREE FIBER
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Interactive 3D Warehouse
          </h1>
          <p className="text-xs sm:text-sm text-[#858B85] mt-1">
            Orbit, zoom, click zones or individual storage racks to inspect live inventory and low-stock beacons.
          </p>
        </div>

        {/* Zone Camera Selectors */}
        <div className="flex flex-wrap items-center gap-2">
          {ZONES.map((z) => {
            const active = selectedZone === z.id && !selectedRack;
            return (
              <button
                key={z.id}
                type="button"
                onClick={() => {
                  setSelectedRack(null);
                  setSelectedZone(z.id);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-heading font-semibold border transition ${
                  active
                    ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] shadow-neon-sm'
                    : 'bg-[#101510]/85 text-[#C0C0C0] border-white/10 hover:border-[#B6FF00]/40 hover:text-[#B6FF00]'
                }`}
              >
                {z.label}
              </button>
            );
          })}
          {selectedRack && (
            <button
              type="button"
              onClick={() => setSelectedRack(null)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#B6FF00]/40 bg-[#B6FF00]/10 px-3 py-2 text-xs font-mono text-[#B6FF00]"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear Rack ({selectedRack.rackCode})
            </button>
          )}
        </div>
      </div>

      {/* Main 3D Viewport + Inspection Drawer */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-8 relative h-[460px] sm:h-[560px] xl:h-[640px] nexus-glass rounded-2xl overflow-hidden border border-[#B6FF00]/20">
          <WarehouseScene3D
            products={products}
            selectedZone={selectedZone}
            selectedRackCode={selectedRack?.rackCode ?? null}
            onSelectZone={(zone) => {
              setSelectedRack(null);
              setSelectedZone(zone);
            }}
            onSelectRack={(rack) => {
              setSelectedZone(rack.zone);
              setSelectedRack(rack);
            }}
          />

          {/* HUD Overlay Legend */}
          <div className="pointer-events-none absolute top-4 left-4 flex flex-wrap gap-2">
            <div className="rounded-xl border border-white/10 bg-[#050505]/80 px-3 py-1.5 backdrop-blur-md flex items-center gap-3 text-[11px] font-mono">
              <span className="inline-flex items-center gap-1.5 text-[#00A86B]">
                <span className="h-2 w-2 rounded-full bg-[#00A86B]" /> Healthy
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#FFB800]">
                <span className="h-2 w-2 rounded-full bg-[#FFB800]" /> Low
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#FF3B5C]">
                <span className="h-2 w-2 rounded-full bg-[#FF3B5C]" /> Out
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#B6FF00]">
                <span className="h-2 w-2 rounded-full bg-[#B6FF00]" /> Overstock
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-4 left-4 rounded-xl border border-white/10 bg-[#050505]/80 px-3 py-1.5 backdrop-blur-md font-mono text-[10px] text-[#858B85]">
            Drag to rotate • Scroll/Pinch to zoom • Click any rack for telemetry
          </div>
        </div>

        {/* Right Telemetry Inspector */}
        <motion.div
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="xl:col-span-4 nexus-glass rounded-2xl p-5 flex flex-col h-[540px] xl:h-[640px]"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B6FF00]/15 text-[#B6FF00] border border-[#B6FF00]/30">
                <Warehouse className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-heading text-sm font-bold text-[#F5F5F5]">
                  {selectedRack ? `Rack ${selectedRack.rackCode} (${selectedRack.zone})` : selectedZone === 'ALL' ? 'All Warehouse Zones' : selectedZone}
                </h2>
                <p className="font-mono text-[10px] text-[#858B85]">
                  {zoneProducts.length} SKUs assigned
                </p>
              </div>
            </div>
          </div>

          {/* Zone / Rack Stats */}
          <div className="grid grid-cols-3 gap-2.5 my-4">
            <div className="rounded-xl bg-[#050505]/70 border border-white/8 p-2.5">
              <p className="font-mono text-[10px] text-[#858B85]">UNITS</p>
              <p className="font-mono text-base font-bold text-[#F5F5F5]">{zoneStats.units}</p>
            </div>
            <div className="rounded-xl bg-[#050505]/70 border border-white/8 p-2.5">
              <p className="font-mono text-[10px] text-[#858B85]">ALERTS</p>
              <p className="font-mono text-base font-bold text-[#FFB800]">
                {zoneStats.low + zoneStats.out}
              </p>
            </div>
            <div className="rounded-xl bg-[#050505]/70 border border-white/8 p-2.5">
              <p className="font-mono text-[10px] text-[#858B85]">VALUE</p>
              <p className="font-mono text-base font-bold text-[#B6FF00]">
                {formatCurrency(zoneStats.value, true)}
              </p>
            </div>
          </div>

          {/* Product List inside selected zone/rack */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {zoneProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-center text-[#858B85]">
                <Layers className="h-8 w-8 mb-2 opacity-40" />
                <p className="text-sm">No SKUs currently mapped to this rack.</p>
              </div>
            ) : (
              zoneProducts.map((p) => {
                const st = getStockStatus(p);
                const meta = getStockStatusMeta(st);
                return (
                  <div
                    key={p.id}
                    className="rounded-xl border border-white/8 bg-[#050505]/75 p-3 hover:border-[#B6FF00]/35 transition"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={p.image}
                          alt={p.name}
                          className="h-10 w-12 rounded-lg object-cover border border-white/10 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#F5F5F5] truncate">{p.name}</p>
                          <p className="font-mono text-[10px] text-[#858B85]">
                            {p.sku} • Rack {p.rackCode}
                          </p>
                        </div>
                      </div>
                      <span className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9px] ${meta.badgeClass}`}>
                        {meta.short}
                      </span>
                    </div>

                    <div className="mt-2.5 flex items-center justify-between text-xs pt-2 border-t border-white/6">
                      <div className="flex items-center gap-3 font-mono text-[11px]">
                        <span className="text-[#C0C0C0] inline-flex items-center gap-1">
                          <Box className="h-3 w-3 text-[#B6FF00]" /> {p.stockQuantity} / min {p.minimumStock}
                        </span>
                        {(st === 'LOW_STOCK' || st === 'OUT_OF_STOCK') && (
                          <span className="text-[#FFB800] inline-flex items-center gap-1">
                            <AlertTriangle className="h-3 w-3" /> Restock
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAdjustTarget(p);
                          setAdjustDelta(15);
                        }}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#B6FF00]/12 px-2 py-1 font-mono text-[10px] text-[#B6FF00] hover:bg-[#B6FF00] hover:text-[#050505] transition"
                      >
                        <SlidersHorizontal className="h-3 w-3" /> + Stock
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      {/* Rapid Restock Modal */}
      <Modal
        open={Boolean(adjustTarget)}
        onClose={() => setAdjustTarget(null)}
        title="Rapid Rack Replenishment"
        subtitle={adjustTarget ? `${adjustTarget.sku} • ${adjustTarget.warehouse} (${adjustTarget.rackCode})` : ''}
        maxWidthClass="max-w-md"
      >
        {adjustTarget && (
          <form onSubmit={handleQuickRestock} className="space-y-4">
            <div className="rounded-xl bg-[#050505] border border-white/10 p-3 flex items-center justify-between">
              <span className="text-sm text-[#C0C0C0]">{adjustTarget.name}</span>
              <span className="font-mono text-sm font-bold text-[#B6FF00]">
                Current: {adjustTarget.stockQuantity} u
              </span>
            </div>
            <div>
              <label className="block font-mono text-[11px] uppercase tracking-[0.16em] text-[#C0C0C0] mb-1.5">
                Units to Add
              </label>
              <input
                type="number"
                min={1}
                max={1000}
                value={adjustDelta}
                onChange={(e) => setAdjustDelta(Number(e.target.value))}
                className="w-full rounded-xl border border-white/15 bg-[#050505] px-4 py-2.5 font-mono text-sm text-[#F5F5F5] focus:border-[#B6FF00] focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <MagneticButton variant="ghost" onClick={() => setAdjustTarget(null)}>
                Cancel
              </MagneticButton>
              <MagneticButton type="submit">Confirm Restock</MagneticButton>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
