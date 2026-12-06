import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Command,
  FileSpreadsheet,
  LayoutDashboard,
  Package,
  Search,
  ShoppingCart,
  Truck,
  Users,
  Warehouse,
} from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { formatCurrency } from '@/utils/formatters';

const NAV_COMMANDS = [
  { label: 'Overview Command Center', path: '/dashboard', icon: LayoutDashboard, hint: 'KPIs & Live Telemetry' },
  { label: '3D Interactive Warehouse', path: '/warehouse', icon: Warehouse, hint: 'Spatial Racks & Zones' },
  { label: 'Products Catalog', path: '/products', icon: Package, hint: '40 SKUs • Grid & Table' },
  { label: 'Inventory & Stock Control', path: '/inventory', icon: Box, hint: 'Adjustments & Transfers' },
  { label: 'Suppliers Directory', path: '/suppliers', icon: Truck, hint: 'Vendor Performance' },
  { label: 'Purchase Orders', path: '/purchase-orders', icon: FileSpreadsheet, hint: 'PO Creation Wizard' },
  { label: 'Sales & Point of Sale', path: '/sales', icon: ShoppingCart, hint: 'Checkout & Invoices' },
  { label: 'Customers Directory', path: '/customers', icon: Users, hint: 'Client Profiles & Spend' },
  { label: 'Analytics & Reports', path: '/analytics', icon: Command, hint: 'CSV & PDF Export' },
];

export const CommandPalette: React.FC = () => {
  const open = useNexusStore((s) => s.commandPaletteOpen);
  const setOpen = useNexusStore((s) => s.setCommandPaletteOpen);
  const products = useNexusStore((s) => s.products);
  const suppliers = useNexusStore((s) => s.suppliers);
  const customers = useNexusStore((s) => s.customers);
  const purchaseOrders = useNexusStore((s) => s.purchaseOrders);

  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen(!open);
      } else if (e.key === 'Escape' && open) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, setOpen]);

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  const q = query.trim().toLowerCase();

  const results = useMemo(() => {
    const navMatches = NAV_COMMANDS.filter(
      (n) => !q || n.label.toLowerCase().includes(q) || n.hint.toLowerCase().includes(q)
    ).slice(0, 5);

    const productMatches = q
      ? products
          .filter(
            (p) =>
              p.name.toLowerCase().includes(q) ||
              p.sku.toLowerCase().includes(q) ||
              p.brand.toLowerCase().includes(q)
          )
          .slice(0, 5)
      : products.slice(0, 3);

    const supplierMatches = q
      ? suppliers.filter((s) => s.name.toLowerCase().includes(q) || s.company.toLowerCase().includes(q)).slice(0, 3)
      : [];

    const customerMatches = q
      ? customers.filter((c) => c.name.toLowerCase().includes(q) || (c.company ?? '').toLowerCase().includes(q)).slice(0, 3)
      : [];

    const orderMatches = q
      ? purchaseOrders.filter((po) => po.orderNumber.toLowerCase().includes(q) || po.supplierName.toLowerCase().includes(q)).slice(0, 3)
      : [];

    return { navMatches, productMatches, supplierMatches, customerMatches, orderMatches };
  }, [q, products, suppliers, customers, purchaseOrders]);

  const go = (path: string) => {
    setOpen(false);
    navigate(path);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[150] flex items-start justify-center pt-[12vh] px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="fixed inset-0 bg-black/75 backdrop-blur-md" onClick={() => setOpen(false)} />
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="relative z-10 w-full max-w-2xl nexus-glass rounded-2xl border border-[#B6FF00]/25 overflow-hidden shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 bg-[#0A0D0B]">
              <Search className="h-4 w-4 text-[#B6FF00]" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search modules, SKUs, suppliers, customers, PO numbers..."
                className="w-full bg-transparent text-sm text-[#F5F5F5] placeholder-[#858B85] focus:outline-none"
              />
              <kbd className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] text-[#C0C0C0]">
                ESC
              </kbd>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
              {results.navMatches.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#858B85]">
                    Navigation Modules
                  </p>
                  <div className="space-y-1">
                    {results.navMatches.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.path}
                          type="button"
                          onClick={() => go(item.path)}
                          className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-[#B6FF00]/10 hover:text-[#B6FF00] transition group"
                        >
                          <div className="flex items-center gap-3">
                            <Icon className="h-4 w-4 text-[#858B85] group-hover:text-[#B6FF00]" />
                            <div>
                              <p className="text-sm font-medium text-[#F5F5F5] group-hover:text-[#B6FF00]">
                                {item.label}
                              </p>
                              <p className="text-[11px] text-[#858B85]">{item.hint}</p>
                            </div>
                          </div>
                          <ArrowRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {results.productMatches.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#858B85]">
                    Products ({results.productMatches.length})
                  </p>
                  <div className="space-y-1">
                    {results.productMatches.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => go('/products')}
                        className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/5 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img src={p.image} alt={p.name} className="h-8 w-10 rounded object-cover border border-white/10" />
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-[#F5F5F5] truncate">{p.name}</p>
                            <p className="font-mono text-[11px] text-[#858B85]">
                              {p.sku} • {p.warehouse} ({p.rackCode})
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-3">
                          <p className="font-mono text-xs text-[#B6FF00]">{formatCurrency(p.sellingPrice)}</p>
                          <p className="text-[11px] text-[#858B85]">{p.stockQuantity} units</p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {results.supplierMatches.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#858B85]">
                    Suppliers
                  </p>
                  {results.supplierMatches.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => go('/suppliers')}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/5 transition"
                    >
                      <div>
                        <p className="text-sm text-[#F5F5F5]">{s.name}</p>
                        <p className="text-[11px] text-[#858B85]">{s.company}</p>
                      </div>
                      <span className="font-mono text-xs text-[#00A86B]">{s.status}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.customerMatches.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#858B85]">
                    Customers
                  </p>
                  {results.customerMatches.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => go('/customers')}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/5 transition"
                    >
                      <div>
                        <p className="text-sm text-[#F5F5F5]">{c.name}</p>
                        <p className="text-[11px] text-[#858B85]">{c.company}</p>
                      </div>
                      <span className="font-mono text-xs text-[#B6FF00]">{c.tier}</span>
                    </button>
                  ))}
                </div>
              )}

              {results.orderMatches.length > 0 && (
                <div>
                  <p className="px-2 pb-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#858B85]">
                    Purchase Orders
                  </p>
                  {results.orderMatches.map((po) => (
                    <button
                      key={po.id}
                      type="button"
                      onClick={() => go('/purchase-orders')}
                      className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-left hover:bg-white/5 transition"
                    >
                      <div>
                        <p className="font-mono text-sm text-[#F5F5F5]">{po.orderNumber}</p>
                        <p className="text-[11px] text-[#858B85]">{po.supplierName}</p>
                      </div>
                      <span className="font-mono text-xs text-[#C0C0C0]">{formatCurrency(po.grandTotal)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
