import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import {
  ArrowUpDown,
  Download,
  Edit3,
  Eye,
  LayoutGrid,
  List,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { Product, StockStatus, WarehouseZone } from '@/types/inventory';
import { createProductArtwork } from '@/assets/productArtwork';
import { formatCurrency, getStockStatus, getStockStatusMeta } from '@/utils/formatters';
import { exportToCsv } from '@/utils/export';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

const productSchema = z.object({
  sku: z.string().min(3, 'SKU is required'),
  name: z.string().min(2, 'Product name is required'),
  brand: z.string().min(2, 'Brand is required'),
  barcode: z.string().min(5, 'Barcode is required'),
  categoryId: z.string().min(1, 'Category is required'),
  supplierId: z.string().min(1, 'Supplier is required'),
  purchasePrice: z.coerce.number().min(1, 'Must be > 0'),
  sellingPrice: z.coerce.number().min(1, 'Must be > 0'),
  stockQuantity: z.coerce.number().min(0, 'Cannot be negative'),
  reservedQuantity: z.coerce.number().min(0, 'Cannot be negative'),
  minimumStock: z.coerce.number().min(0, 'Cannot be negative'),
  maximumStock: z.coerce.number().min(1, 'Must be >= 1'),
  warehouse: z.enum(['ZONE-A', 'ZONE-B', 'ZONE-C', 'ZONE-D']),
  rackCode: z.string().min(2, 'Rack code required'),
  status: z.enum(['ACTIVE', 'DISCONTINUED', 'DRAFT']),
  image: z.string().optional(),
  description: z.string().min(4, 'Description required'),
});

type ProductFormValues = z.infer<typeof productSchema>;

export const ProductsPage: React.FC = () => {
  const products = useNexusStore((s) => s.products);
  const categories = useNexusStore((s) => s.categories);
  const suppliers = useNexusStore((s) => s.suppliers);
  const addProduct = useNexusStore((s) => s.addProduct);
  const updateProduct = useNexusStore((s) => s.updateProduct);
  const deleteProduct = useNexusStore((s) => s.deleteProduct);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState<StockStatus | 'ALL'>('ALL');
  const [warehouseFilter, setWarehouseFilter] = useState<WarehouseZone | 'ALL'>('ALL');
  const [sortBy, setSortBy] = useState<'name' | 'sellingPrice' | 'stockQuantity' | 'sku'>('name');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const pageSize = viewMode === 'grid' ? 12 : 10;

  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products
      .filter((p) => {
        if (
          q &&
          !p.name.toLowerCase().includes(q) &&
          !p.sku.toLowerCase().includes(q) &&
          !p.brand.toLowerCase().includes(q) &&
          !p.barcode.includes(q)
        ) {
          return false;
        }
        if (categoryFilter !== 'ALL' && p.categoryId !== categoryFilter) return false;
        if (warehouseFilter !== 'ALL' && p.warehouse !== warehouseFilter) return false;
        if (stockFilter !== 'ALL' && getStockStatus(p) !== stockFilter) return false;
        return true;
      })
      .sort((a, b) => {
        const av = a[sortBy];
        const bv = b[sortBy];
        const cmp =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv));
        return sortDir === 'asc' ? cmp : -cmp;
      });
  }, [products, search, categoryFilter, stockFilter, warehouseFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);

  const openCreateModal = () => {
    setEditingProduct(null);
    reset({
      sku: `NX-A${String(products.length + 1).padStart(3, '0')}`,
      name: '',
      brand: 'NEXUS LABS',
      barcode: `8904521${String(10000 + products.length)}`,
      categoryId: categories[0]?.id ?? 'cat-1',
      supplierId: suppliers[0]?.id ?? 'sup-1',
      purchasePrice: 500,
      sellingPrice: 790,
      stockQuantity: 25,
      reservedQuantity: 2,
      minimumStock: 10,
      maximumStock: 80,
      warehouse: 'ZONE-A',
      rackCode: 'A1-04',
      status: 'ACTIVE',
      image: '',
      description: 'Precision aerospace inventory component.',
    });
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    reset({
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      barcode: product.barcode,
      categoryId: product.categoryId,
      supplierId: product.supplierId,
      purchasePrice: product.purchasePrice,
      sellingPrice: product.sellingPrice,
      stockQuantity: product.stockQuantity,
      reservedQuantity: product.reservedQuantity,
      minimumStock: product.minimumStock,
      maximumStock: product.maximumStock,
      warehouse: product.warehouse,
      rackCode: product.rackCode,
      status: product.status,
      image: product.image.startsWith('data:image') ? '' : product.image,
      description: product.description,
    });
    setFormOpen(true);
  };

  const onSubmit = (values: ProductFormValues) => {
    const cat = categories.find((c) => c.id === values.categoryId);
    const artwork =
      values.image && values.image.trim().length > 4
        ? values.image.trim()
        : createProductArtwork(values.categoryId, values.sku, cat?.accentColor ?? '#B6FF00');

    if (editingProduct) {
      updateProduct(editingProduct.id, {
        ...values,
        image: editingProduct.image.startsWith('data:image') && !values.image ? createProductArtwork(values.categoryId, values.sku, cat?.accentColor ?? '#B6FF00') : artwork,
      });
      pushToast({ title: 'Product Updated', message: `${values.name} saved.`, variant: 'success' });
    } else {
      addProduct({
        ...values,
        image: artwork,
      });
      pushToast({ title: 'Product Created', message: `${values.name} added to catalog.`, variant: 'success' });
    }
    setFormOpen(false);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAllPage = () => {
    const pageIds = paginated.map((p) => p.id);
    const allSelected = pageIds.every((id) => selectedIds.includes(id));
    if (allSelected) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleBulkDelete = () => {
    selectedIds.forEach((id) => deleteProduct(id));
    pushToast({
      title: 'Bulk Delete Completed',
      message: `${selectedIds.length} products removed.`,
      variant: 'warning',
    });
    setSelectedIds([]);
  };

  const handleExportCsv = () => {
    const rows = filtered.map((p) => ({
      id: p.id,
      sku: p.sku,
      name: p.name,
      brand: p.brand,
      category: p.categoryName,
      supplier: p.supplierName,
      warehouse: p.warehouse,
      rackCode: p.rackCode,
      purchasePrice: p.purchasePrice,
      sellingPrice: p.sellingPrice,
      stockQuantity: p.stockQuantity,
      minimumStock: p.minimumStock,
      stockStatus: getStockStatus(p),
      status: p.status,
    }));
    exportToCsv('nexus-products-catalog.csv', rows);
    pushToast({ title: 'CSV Exported', message: `${rows.length} product records exported.`, variant: 'info' });
  };

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortDir('asc');
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            CATALOG ARCHITECTURE // {products.length} TOTAL SKUS
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Product Management
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {selectedIds.length > 0 && (
            <MagneticButton variant="danger" size="sm" onClick={handleBulkDelete}>
              <Trash2 className="h-3.5 w-3.5" />
              Delete Selected ({selectedIds.length})
            </MagneticButton>
          )}
          <MagneticButton variant="secondary" size="md" onClick={handleExportCsv}>
            <Download className="h-4 w-4 text-[#B6FF00]" />
            Export CSV
          </MagneticButton>
          <MagneticButton variant="primary" size="md" onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add Product
          </MagneticButton>
        </div>
      </div>

      {/* Filters & View Toggle */}
      <div className="nexus-glass rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, SKU, brand, barcode..."
              className="w-full rounded-xl border border-white/10 bg-[#050505] pl-10 pr-4 py-2 text-sm text-[#F5F5F5] placeholder-[#858B85] focus:border-[#B6FF00] focus:outline-none"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#050505] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#B6FF00] focus:outline-none"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => {
              setStockFilter(e.target.value as StockStatus | 'ALL');
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#050505] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#B6FF00] focus:outline-none"
          >
            <option value="ALL">All Stock States</option>
            <option value="HEALTHY">Healthy Stock</option>
            <option value="LOW_STOCK">Low Stock</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
            <option value="OVERSTOCKED">Overstocked</option>
          </select>

          <select
            value={warehouseFilter}
            onChange={(e) => {
              setWarehouseFilter(e.target.value as WarehouseZone | 'ALL');
              setPage(1);
            }}
            className="rounded-xl border border-white/10 bg-[#050505] px-3 py-2 text-xs text-[#F5F5F5] focus:border-[#B6FF00] focus:outline-none"
          >
            <option value="ALL">All Zones</option>
            <option value="ZONE-A">ZONE-A</option>
            <option value="ZONE-B">ZONE-B</option>
            <option value="ZONE-C">ZONE-C</option>
            <option value="ZONE-D">ZONE-D</option>
          </select>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-2">
          <button
            type="button"
            onClick={() => toggleSort('sellingPrice')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#050505] px-3 py-2 text-xs text-[#C0C0C0] hover:border-[#B6FF00]/40"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-[#B6FF00]" />
            Sort: {sortBy} ({sortDir})
          </button>

          <div className="inline-flex rounded-xl border border-white/10 bg-[#050505] p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`rounded-lg p-1.5 transition ${
                viewMode === 'grid' ? 'bg-[#B6FF00] text-[#050505]' : 'text-[#858B85] hover:text-white'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-lg p-1.5 transition ${
                viewMode === 'table' ? 'bg-[#B6FF00] text-[#050505]' : 'text-[#858B85] hover:text-white'
              }`}
              aria-label="Table view"
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* GRID VIEW */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {paginated.map((product) => {
            const st = getStockStatus(product);
            const meta = getStockStatusMeta(st);
            const isSelected = selectedIds.includes(product.id);
            return (
              <motion.div
                key={product.id}
                whileHover={{ y: -5 }}
                className={`group nexus-glass nexus-glass-hover rounded-2xl overflow-hidden flex flex-col ${
                  isSelected ? 'border-[#B6FF00] ring-1 ring-[#B6FF00]/50' : ''
                }`}
              >
                <div className="relative h-44 overflow-hidden bg-[#050505]">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-transparent opacity-80" />
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSelect(product.id)}
                    aria-label={`Select ${product.name}`}
                    className="absolute top-3 left-3 h-4 w-4 accent-[#B6FF00] cursor-pointer"
                  />
                  <span
                    className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 font-mono text-[10px] backdrop-blur-md ${meta.badgeClass}`}
                  >
                    {meta.short}
                  </span>
                  <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[10px] text-[#C0C0C0]">
                    <span>{product.sku}</span>
                    <span>
                      {product.warehouse} • {product.rackCode}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00A86B]">
                      {product.brand} • {product.categoryName}
                    </p>
                    <h3 className="mt-1 font-heading text-base font-bold text-[#F5F5F5] line-clamp-1">
                      {product.name}
                    </h3>
                  </div>

                  <div className="flex items-end justify-between border-t border-white/8 pt-3">
                    <div>
                      <p className="font-mono text-lg font-bold text-[#B6FF00]">
                        {formatCurrency(product.sellingPrice)}
                      </p>
                      <p className="font-mono text-[10px] text-[#858B85]">
                        Cost {formatCurrency(product.purchasePrice)} • Stock {product.stockQuantity}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setViewingProduct(product)}
                        className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                        title="View details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(product)}
                        className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                        title="Edit product"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteProduct(product.id);
                          pushToast({ title: 'Product Deleted', message: product.name, variant: 'warning' });
                        }}
                        className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-[#FF3B5C]/15 hover:text-[#FF3B5C]"
                        title="Delete product"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="nexus-glass rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-[#0A0D0B] font-mono text-[10px] uppercase tracking-[0.16em] text-[#858B85]">
                <tr>
                  <th className="p-3.5">
                    <input
                      type="checkbox"
                      checked={paginated.length > 0 && paginated.every((p) => selectedIds.includes(p.id))}
                      onChange={toggleSelectAllPage}
                      className="accent-[#B6FF00]"
                    />
                  </th>
                  <th className="p-3.5 cursor-pointer hover:text-[#B6FF00]" onClick={() => toggleSort('sku')}>
                    SKU
                  </th>
                  <th className="p-3.5 cursor-pointer hover:text-[#B6FF00]" onClick={() => toggleSort('name')}>
                    Product
                  </th>
                  <th className="p-3.5">Category / Brand</th>
                  <th className="p-3.5">Warehouse</th>
                  <th className="p-3.5 cursor-pointer hover:text-[#B6FF00]" onClick={() => toggleSort('sellingPrice')}>
                    Price
                  </th>
                  <th className="p-3.5 cursor-pointer hover:text-[#B6FF00]" onClick={() => toggleSort('stockQuantity')}>
                    Stock
                  </th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {paginated.map((p) => {
                  const meta = getStockStatusMeta(getStockStatus(p));
                  return (
                    <tr key={p.id} className="hover:bg-white/[0.03] transition">
                      <td className="p-3.5">
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(p.id)}
                          onChange={() => toggleSelect(p.id)}
                          className="accent-[#B6FF00]"
                        />
                      </td>
                      <td className="p-3.5 font-mono text-[#B6FF00]">{p.sku}</td>
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img src={p.image} alt={p.name} className="h-9 w-12 rounded object-cover border border-white/10" />
                          <div>
                            <p className="font-semibold text-[#F5F5F5]">{p.name}</p>
                            <p className="font-mono text-[10px] text-[#858B85]">{p.barcode}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5">
                        <p className="text-[#F5F5F5]">{p.categoryName}</p>
                        <p className="font-mono text-[10px] text-[#858B85]">{p.brand}</p>
                      </td>
                      <td className="p-3.5 font-mono text-[#C0C0C0]">
                        {p.warehouse} ({p.rackCode})
                      </td>
                      <td className="p-3.5">
                        <p className="font-mono font-semibold text-[#F5F5F5]">{formatCurrency(p.sellingPrice)}</p>
                        <p className="font-mono text-[10px] text-[#858B85]">Cost {formatCurrency(p.purchasePrice)}</p>
                      </td>
                      <td className="p-3.5 font-mono">
                        <span className="text-[#F5F5F5] font-semibold">{p.stockQuantity}</span>
                        <span className="text-[#858B85]"> / min {p.minimumStock}</span>
                      </td>
                      <td className="p-3.5">
                        <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${meta.badgeClass}`}>
                          {meta.short}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingProduct(p)}
                            className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEditModal(p)}
                            className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              deleteProduct(p.id);
                              pushToast({ title: 'Product Deleted', message: p.name, variant: 'warning' });
                            }}
                            className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-[#FF3B5C]/15 hover:text-[#FF3B5C]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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
      )}

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#858B85]">
        <span>
          Showing {(safePage - 1) * pageSize + (paginated.length ? 1 : 0)}–{(safePage - 1) * pageSize + paginated.length} of{' '}
          {filtered.length} products
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-white/10 bg-[#101510] px-3 py-1.5 disabled:opacity-40 hover:border-[#B6FF00]/40"
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setPage(n)}
              className={`rounded-lg px-3 py-1.5 font-mono transition ${
                n === safePage
                  ? 'bg-[#B6FF00] text-[#050505] font-bold'
                  : 'border border-white/10 bg-[#101510] hover:border-white/30'
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-white/10 bg-[#101510] px-3 py-1.5 disabled:opacity-40 hover:border-[#B6FF00]/40"
          >
            Next
          </button>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingProduct ? `Edit ${editingProduct.sku}` : 'Register New Product SKU'}
        subtitle="Validated inventory schema ready for Spring Boot DTO mapping"
        maxWidthClass="max-w-3xl"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">SKU</label>
            <input {...register('sku')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
            {errors.sku && <p className="text-xs text-[#FF3B5C] mt-1">{errors.sku.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Barcode</label>
            <input {...register('barcode')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Product Name</label>
            <input {...register('name')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
            {errors.name && <p className="text-xs text-[#FF3B5C] mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Brand</label>
            <input {...register('brand')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Category</label>
            <select {...register('categoryId')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white">
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Supplier</label>
            <select {...register('supplierId')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white">
              {suppliers.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Warehouse & Rack</label>
            <div className="grid grid-cols-2 gap-2">
              <select {...register('warehouse')} className="rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white">
                <option value="ZONE-A">ZONE-A</option>
                <option value="ZONE-B">ZONE-B</option>
                <option value="ZONE-C">ZONE-C</option>
                <option value="ZONE-D">ZONE-D</option>
              </select>
              <input {...register('rackCode')} placeholder="A1-01" className="rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Purchase Price (₹)</label>
            <input type="number" step="0.01" {...register('purchasePrice')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Selling Price (₹)</label>
            <input type="number" step="0.01" {...register('sellingPrice')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Stock Quantity</label>
            <input type="number" {...register('stockQuantity')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Reserved / Min / Max</label>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" {...register('reservedQuantity')} title="Reserved" className="rounded-xl border border-white/12 bg-[#050505] px-2.5 py-2 text-sm text-white" />
              <input type="number" {...register('minimumStock')} title="Min Stock" className="rounded-xl border border-white/12 bg-[#050505] px-2.5 py-2 text-sm text-white" />
              <input type="number" {...register('maximumStock')} title="Max Stock" className="rounded-xl border border-white/12 bg-[#050505] px-2.5 py-2 text-sm text-white" />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Lifecycle Status</label>
            <select {...register('status')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white">
              <option value="ACTIVE">ACTIVE</option>
              <option value="DRAFT">DRAFT</option>
              <option value="DISCONTINUED">DISCONTINUED</option>
            </select>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Custom Image URL (Optional)</label>
            <input {...register('image')} placeholder="Leave blank for NEXUS studio render" className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Technical Description</label>
            <textarea rows={2} {...register('description')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>

          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <MagneticButton variant="ghost" onClick={() => setFormOpen(false)}>
              Cancel
            </MagneticButton>
            <MagneticButton type="submit">
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </MagneticButton>
          </div>
        </form>
      </Modal>

      {/* Product Detail View Modal */}
      <Modal
        open={Boolean(viewingProduct)}
        onClose={() => setViewingProduct(null)}
        title={viewingProduct?.name ?? 'Product Specification'}
        subtitle={viewingProduct ? `${viewingProduct.id} • SKU ${viewingProduct.sku}` : ''}
      >
        {viewingProduct && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 items-center">
              <img
                src={viewingProduct.image}
                alt={viewingProduct.name}
                className="w-full h-48 rounded-2xl object-cover border border-white/10"
              />
              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between border-b border-white/8 pb-1.5">
                  <span className="text-[#858B85]">Brand</span>
                  <span className="font-semibold text-[#F5F5F5]">{viewingProduct.brand}</span>
                </div>
                <div className="flex justify-between border-b border-white/8 pb-1.5">
                  <span className="text-[#858B85]">Category</span>
                  <span className="text-[#F5F5F5]">{viewingProduct.categoryName}</span>
                </div>
                <div className="flex justify-between border-b border-white/8 pb-1.5">
                  <span className="text-[#858B85]">Barcode</span>
                  <span className="font-mono text-[#F5F5F5]">{viewingProduct.barcode}</span>
                </div>
                <div className="flex justify-between border-b border-white/8 pb-1.5">
                  <span className="text-[#858B85]">Location</span>
                  <span className="font-mono text-[#B6FF00]">
                    {viewingProduct.warehouse} / {viewingProduct.rackCode}
                  </span>
                </div>
                <div className="flex justify-between border-b border-white/8 pb-1.5">
                  <span className="text-[#858B85]">Supplier</span>
                  <span className="text-[#00A86B]">{viewingProduct.supplierName}</span>
                </div>
              </div>
            </div>
            <p className="text-sm text-[#C0C0C0]">{viewingProduct.description}</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">PURCHASE</p>
                <p className="font-mono text-base font-bold text-[#F5F5F5]">
                  {formatCurrency(viewingProduct.purchasePrice)}
                </p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">SELLING</p>
                <p className="font-mono text-base font-bold text-[#B6FF00]">
                  {formatCurrency(viewingProduct.sellingPrice)}
                </p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">IN STOCK</p>
                <p className="font-mono text-base font-bold text-[#F5F5F5]">{viewingProduct.stockQuantity}</p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">MIN THRESHOLD</p>
                <p className="font-mono text-base font-bold text-[#FFB800]">{viewingProduct.minimumStock}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
