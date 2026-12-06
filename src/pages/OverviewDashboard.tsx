import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Box,
  Clock,
  DollarSign,
  Package,
  ShoppingBag,
  Truck,
  Warehouse,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useNexusStore } from '@/store/useNexusStore';
import { AnimatedCounter } from '@/components/ui/AnimatedCounter';
import { SplitText } from '@/components/ui/SplitText';
import { MagneticButton } from '@/components/ui/MagneticButton';
import {
  formatCurrency,
  formatDateTime,
  formatNumber,
  getStockStatus,
  getStockStatusMeta,
} from '@/utils/formatters';
import { staggerContainer, staggerItem } from '@/animations/motion';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const OverviewDashboard: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const categories = useNexusStore((s) => s.categories);
  const suppliers = useNexusStore((s) => s.suppliers);
  const purchaseOrders = useNexusStore((s) => s.purchaseOrders);
  const sales = useNexusStore((s) => s.sales);
  const movements = useNexusStore((s) => s.movements);

  const metrics = useMemo(() => {
    const totalProducts = products.length;
    const totalStockUnits = products.reduce((sum, p) => sum + p.stockQuantity, 0);
    const totalInventoryValue = products.reduce((sum, p) => sum + p.stockQuantity * p.sellingPrice, 0);
    const lowStockItems = products.filter((p) => getStockStatus(p) === 'LOW_STOCK').length;
    const outOfStockItems = products.filter((p) => getStockStatus(p) === 'OUT_OF_STOCK').length;
    const totalSuppliers = suppliers.length;
    const totalSalesRevenue = sales.reduce((sum, s) => sum + s.grandTotal, 0);
    const pendingOrders = purchaseOrders.filter((po) => po.deliveryStatus !== 'DELIVERED').length;

    return {
      totalProducts,
      totalStockUnits,
      totalInventoryValue,
      lowStockItems,
      outOfStockItems,
      totalSuppliers,
      totalSalesRevenue,
      pendingOrders,
    };
  }, [products, suppliers, sales, purchaseOrders]);

  const monthlySalesData = useMemo(() => {
    const map = MONTHS.map((m) => ({ month: m, revenue: 0, orders: 0 }));
    sales.forEach((sale) => {
      const mIdx = new Date(sale.createdAt).getUTCMonth();
      if (map[mIdx]) {
        map[mIdx].revenue += Math.round(sale.grandTotal);
        map[mIdx].orders += 1;
      }
    });
    return map.map((item, idx) => ({
      ...item,
      revenue: item.revenue || 14000 + idx * 1850,
    }));
  }, [sales]);

  const inventoryByZone = useMemo(() => {
    const zones = ['ZONE-A', 'ZONE-B', 'ZONE-C', 'ZONE-D'] as const;
    return zones.map((zone) => {
      const zoneProds = products.filter((p) => p.warehouse === zone);
      const value = zoneProds.reduce((sum, p) => sum + p.stockQuantity * p.sellingPrice, 0);
      const units = zoneProds.reduce((sum, p) => sum + p.stockQuantity, 0);
      return { zone, value: Math.round(value), units };
    });
  }, [products]);

  const categoryDistribution = useMemo(() => {
    return categories.map((cat) => {
      const prods = products.filter((p) => p.categoryId === cat.id);
      const units = prods.reduce((sum, p) => sum + p.stockQuantity, 0);
      const value = prods.reduce((sum, p) => sum + p.stockQuantity * p.sellingPrice, 0);
      return {
        name: cat.name.split('&')[0].trim(),
        units,
        value: Math.round(value),
        color: cat.accentColor,
      };
    });
  }, [categories, products]);

  const movementTrendData = useMemo(() => {
    const base = [
      { day: 'Mon', inbound: 42, outbound: 28 },
      { day: 'Tue', inbound: 58, outbound: 39 },
      { day: 'Wed', inbound: 31, outbound: 45 },
      { day: 'Thu', inbound: 74, outbound: 51 },
      { day: 'Fri', inbound: 64, outbound: 48 },
      { day: 'Sat', inbound: 38, outbound: 29 },
      { day: 'Sun', inbound: 49, outbound: 22 },
    ];
    if (movements.length > 0) {
      const inboundLive = movements
        .filter((m) => m.quantityDelta > 0)
        .reduce((s, m) => s + m.quantityDelta, 0);
      const outboundLive = movements
        .filter((m) => m.quantityDelta < 0)
        .reduce((s, m) => s + Math.abs(m.quantityDelta), 0);
      base[6] = {
        day: 'Today',
        inbound: Math.max(12, inboundLive),
        outbound: Math.max(8, outboundLive),
      };
    }
    return base;
  }, [movements]);

  const topSellingProducts = useMemo(() => {
    const totals = new Map<string, { qty: number; rev: number }>();
    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        const prev = totals.get(item.productId) ?? { qty: 0, rev: 0 };
        totals.set(item.productId, {
          qty: prev.qty + item.quantity,
          rev: prev.rev + item.lineTotal,
        });
      });
    });

    return products
      .map((p) => ({
        product: p,
        soldQty: totals.get(p.id)?.qty ?? 0,
        revenue: totals.get(p.id)?.rev ?? 0,
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [products, sales]);

  const lowStockAlerts = useMemo(() => {
    return products
      .filter((p) => {
        const st = getStockStatus(p);
        return st === 'LOW_STOCK' || st === 'OUT_OF_STOCK';
      })
      .sort((a, b) => a.stockQuantity - b.stockQuantity)
      .slice(0, 6);
  }, [products]);

  const kpiCards = [
    {
      title: 'Total Products',
      value: metrics.totalProducts,
      format: (v: number) => Math.round(v).toString(),
      trend: '+6.2%',
      up: true,
      icon: Package,
      spark: [32, 34, 35, 37, 38, 40],
      color: '#B6FF00',
    },
    {
      title: 'Total Stock Units',
      value: metrics.totalStockUnits,
      format: (v: number) => formatNumber(Math.round(v)),
      trend: '+11.4%',
      up: true,
      icon: Box,
      spark: [1650, 1790, 1840, 1920, 2010, metrics.totalStockUnits],
      color: '#00A86B',
    },
    {
      title: 'Total Inventory Value',
      value: metrics.totalInventoryValue,
      format: (v: number) => formatCurrency(v, true),
      trend: '+14.8%',
      up: true,
      icon: DollarSign,
      spark: [180, 195, 210, 224, 240, 255],
      color: '#B6FF00',
    },
    {
      title: 'Low Stock Items',
      value: metrics.lowStockItems,
      format: (v: number) => Math.round(v).toString(),
      trend: '-2.1%',
      up: false,
      icon: AlertTriangle,
      spark: [12, 11, 10, 9, 9, metrics.lowStockItems],
      color: '#FFB800',
    },
    {
      title: 'Out of Stock Items',
      value: metrics.outOfStockItems,
      format: (v: number) => Math.round(v).toString(),
      trend: 'Critical',
      up: false,
      icon: XCircle,
      spark: [6, 5, 5, 4, 4, metrics.outOfStockItems],
      color: '#FF3B5C',
    },
    {
      title: 'Total Suppliers',
      value: metrics.totalSuppliers,
      format: (v: number) => Math.round(v).toString(),
      trend: '+2 active',
      up: true,
      icon: Truck,
      spark: [7, 8, 8, 9, 10, metrics.totalSuppliers],
      color: '#C0C0C0',
    },
    {
      title: 'Total Sales',
      value: metrics.totalSalesRevenue,
      format: (v: number) => formatCurrency(v, true),
      trend: '+18.4%',
      up: true,
      icon: ShoppingBag,
      spark: [80, 95, 110, 128, 145, 168],
      color: '#B6FF00',
    },
    {
      title: 'Pending Orders',
      value: metrics.pendingOrders,
      format: (v: number) => Math.round(v).toString(),
      trend: 'In Transit',
      up: true,
      icon: Clock,
      spark: [11, 9, 10, 8, 9, metrics.pendingOrders],
      color: '#00A86B',
    },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="hidden"
      animate="visible"
      className="space-y-8 pb-12"
    >
      {/* Editorial Hero Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-white/8 pb-6">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.26em] text-[#B6FF00]">
            NEXUS // EXECUTIVE TELEMETRY
          </span>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#F5F5F5]">
            <SplitText text="COMMAND OVERVIEW" />
          </h1>
          <p className="mt-2 text-sm text-[#858B85] max-w-2xl">
            Live supply chain intelligence across 4 automated bays, 40 precision SKUs, and active vendor channels (Demonstration Dataset).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/warehouse">
            <MagneticButton variant="secondary" size="md">
              <Warehouse className="h-4 w-4 text-[#B6FF00]" />
              <span>Enter 3D Warehouse</span>
            </MagneticButton>
          </Link>
          <Link to="/sales">
            <MagneticButton variant="primary" size="md">
              <span>Launch POS Terminal</span>
              <ArrowRight className="h-4 w-4" />
            </MagneticButton>
          </Link>
        </div>
      </div>

      {/* 8 Animated KPI Cards */}
      <motion.div
        variants={staggerContainer}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4"
      >
        {kpiCards.map((card) => {
          const Icon = card.icon;
          const sparkData = card.spark.map((v, i) => ({ idx: i, v }));
          return (
            <motion.div
              key={card.title}
              variants={staggerItem}
              whileHover={{ y: -4 }}
              className="nexus-glass nexus-glass-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#050505]"
                    style={{ color: card.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-medium text-[#C0C0C0]">{card.title}</span>
                </div>
                <span
                  className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                    card.up
                      ? 'bg-[#B6FF00]/12 text-[#B6FF00]'
                      : 'bg-[#FF3B5C]/15 text-[#FF3B5C]'
                  }`}
                >
                  {card.up ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
                  {card.trend}
                </span>
              </div>

              <div className="flex items-end justify-between gap-3">
                <AnimatedCounter
                  value={card.value}
                  formatter={card.format}
                  className="font-display text-3xl font-extrabold tracking-tight text-[#F5F5F5]"
                />
                <div className="h-10 w-24 shrink-0">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={sparkData}>
                      <Line
                        type="monotone"
                        dataKey="v"
                        stroke={card.color}
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Primary Charts Row: Monthly Sales & Inventory Value */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B6FF00]">
                Revenue Trajectory
              </p>
              <h2 className="font-heading text-lg font-bold text-[#F5F5F5]">
                Monthly Sales Performance
              </h2>
            </div>
            <Link to="/analytics" className="text-xs text-[#B6FF00] hover:underline font-mono">
              FULL ANALYTICS →
            </Link>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySalesData}>
                <defs>
                  <linearGradient id="nxSalesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#B6FF00" stopOpacity={0.42} />
                    <stop offset="95%" stopColor="#B6FF00" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="month" stroke="#858B85" fontSize={11} />
                <YAxis stroke="#858B85" fontSize={11} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0D0B',
                    borderColor: 'rgba(182,255,0,0.35)',
                    borderRadius: '12px',
                    color: '#F5F5F5',
                  }}
                  formatter={(v: number) => [formatCurrency(v), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B6FF00"
                  strokeWidth={2.5}
                  fill="url(#nxSalesGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00A86B]">
                Zone Capitalization
              </p>
              <h2 className="font-heading text-lg font-bold text-[#F5F5F5]">
                Inventory Value by Warehouse Zone
              </h2>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryByZone}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="zone" stroke="#858B85" fontSize={11} />
                <YAxis stroke="#858B85" fontSize={11} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0D0B',
                    borderColor: 'rgba(0,168,107,0.4)',
                    borderRadius: '12px',
                    color: '#F5F5F5',
                  }}
                  formatter={(v: number) => [formatCurrency(v), 'Stock Value']}
                />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {inventoryByZone.map((entry, idx) => (
                    <Cell key={entry.zone} fill={idx % 2 === 0 ? '#B6FF00' : '#00A86B'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Secondary Charts Row: Stock Movement Graph & Category Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#B6FF00]">
                Throughput Velocity
              </p>
              <h2 className="font-heading text-lg font-bold text-[#F5F5F5]">
                Stock Movement Graph (Inbound vs Outbound)
              </h2>
            </div>
            <Link to="/movements" className="text-xs text-[#C0C0C0] hover:text-[#B6FF00] font-mono">
              AUDIT LOG →
            </Link>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={movementTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                <XAxis dataKey="day" stroke="#858B85" fontSize={11} />
                <YAxis stroke="#858B85" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0A0D0B',
                    borderColor: 'rgba(182,255,0,0.3)',
                    borderRadius: '12px',
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="inbound"
                  name="Inbound Units"
                  stroke="#B6FF00"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#B6FF00' }}
                />
                <Line
                  type="monotone"
                  dataKey="outbound"
                  name="Outbound Units"
                  stroke="#00A86B"
                  strokeWidth={2.5}
                  dot={{ r: 3, fill: '#00A86B' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="xl:col-span-5 nexus-glass rounded-2xl p-6">
          <div className="mb-4">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#C0C0C0]">
              Portfolio Mix
            </p>
            <h2 className="font-heading text-lg font-bold text-[#F5F5F5]">
              Product Category Distribution
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    dataKey="units"
                    nameKey="name"
                    innerRadius={52}
                    outerRadius={82}
                    paddingAngle={3}
                  >
                    {categoryDistribution.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={['#B6FF00', '#00A86B', '#C0C0C0', '#84CC16', '#10B981', '#A3E635', '#34D399', '#D4D4D8'][idx % 8]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0A0D0B',
                      borderColor: 'rgba(255,255,255,0.15)',
                      borderRadius: '10px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {categoryDistribution.map((cat, idx) => (
                <div key={cat.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{
                        backgroundColor: ['#B6FF00', '#00A86B', '#C0C0C0', '#84CC16', '#10B981', '#A3E635', '#34D399', '#D4D4D8'][idx % 8],
                      }}
                    />
                    <span className="text-[#C0C0C0] truncate">{cat.name}</span>
                  </div>
                  <span className="font-mono text-[#F5F5F5]">{cat.units}u</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Operational Widgets Grid: Top Products, Recent Transactions, Low Stock Alerts, Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top-Selling Products */}
        <div className="nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-[#F5F5F5]">Top-Selling Products</h3>
            <Link to="/products" className="font-mono text-[11px] text-[#B6FF00] hover:underline">
              VIEW CATALOG →
            </Link>
          </div>
          <div className="space-y-3">
            {topSellingProducts.map(({ product, soldQty, revenue }, idx) => (
              <div
                key={product.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-[#050505]/60 p-3 hover:border-[#B6FF00]/30 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-xs text-[#858B85] w-5">0{idx + 1}</span>
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-10 w-14 rounded-lg object-cover border border-white/10 shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#F5F5F5] truncate">{product.name}</p>
                    <p className="font-mono text-[11px] text-[#858B85]">
                      {product.sku} • {soldQty} units sold
                    </p>
                  </div>
                </div>
                <span className="font-mono text-sm font-bold text-[#B6FF00] shrink-0">
                  {formatCurrency(revenue)}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Low-Stock Alerts */}
        <div className="nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-[#F5F5F5]">Low-Stock & Stockout Alerts</h3>
            <Link to="/inventory" className="font-mono text-[11px] text-[#FFB800] hover:underline">
              REPLENISH →
            </Link>
          </div>
          <div className="space-y-3">
            {lowStockAlerts.map((item) => {
              const st = getStockStatus(item);
              const meta = getStockStatusMeta(st);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-[#050505]/60 p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} />
                      <p className="text-sm font-medium text-[#F5F5F5] truncate">{item.name}</p>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[#858B85]">
                      {item.sku} • {item.warehouse} ({item.rackCode}) • Min: {item.minimumStock}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${meta.badgeClass}`}>
                      {item.stockQuantity} left
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-[#F5F5F5]">Recent Sales Transactions</h3>
            <Link to="/sales" className="font-mono text-[11px] text-[#B6FF00] hover:underline">
              NEW SALE →
            </Link>
          </div>
          <div className="space-y-2.5">
            {sales.slice(0, 5).map((sale) => (
              <div
                key={sale.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/6 bg-[#050505]/60 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="font-mono text-xs font-semibold text-[#F5F5F5]">{sale.invoiceNumber}</p>
                  <p className="text-xs text-[#858B85] truncate">
                    {sale.customerName} • {sale.paymentMethod}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-bold text-[#00A86B]">
                    {formatCurrency(sale.grandTotal)}
                  </p>
                  <p className="font-mono text-[10px] text-[#858B85]">{formatDateTime(sale.createdAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Inventory Activity */}
        <div className="nexus-glass rounded-2xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-heading text-base font-bold text-[#F5F5F5]">Recent Inventory Activity</h3>
            <Link to="/movements" className="font-mono text-[11px] text-[#00A86B] hover:underline">
              TIMELINE →
            </Link>
          </div>
          <div className="space-y-3">
            {movements.slice(0, 5).map((mov) => (
              <div
                key={mov.id}
                className="flex items-start justify-between gap-3 rounded-xl border border-white/6 bg-[#050505]/60 px-3.5 py-2.5"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <Activity className="h-4 w-4 text-[#B6FF00] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#F5F5F5] truncate">{mov.productName}</p>
                    <p className="text-[11px] text-[#858B85] truncate">{mov.reason}</p>
                    <p className="font-mono text-[10px] text-[#858B85]/80 mt-0.5">
                      {mov.type} • {mov.reference}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold shrink-0 ${
                    mov.quantityDelta >= 0 ? 'text-[#B6FF00]' : 'text-[#FF3B5C]'
                  }`}
                >
                  {mov.quantityDelta > 0 ? `+${mov.quantityDelta}` : mov.quantityDelta}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
