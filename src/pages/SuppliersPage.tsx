import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Building2, Edit3, Eye, Mail, Phone, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { Supplier } from '@/types/inventory';
import { formatCurrency, formatDate } from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

const supplierSchema = z.object({
  name: z.string().min(2, 'Supplier name is required'),
  company: z.string().min(2, 'Company name is required'),
  contactPerson: z.string().min(2, 'Contact person is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(6, 'Phone required'),
  address: z.string().min(4, 'Address required'),
  gstNumber: z.string().min(4, 'Tax/GST ID required'),
  status: z.enum(['ACTIVE', 'PREFERRED', 'ON_HOLD']),
  rating: z.coerce.number().min(1).max(5),
  leadTimeDays: z.coerce.number().min(1).max(90),
});

type SupplierFormValues = z.infer<typeof supplierSchema>;

export const SuppliersPage: React.FC = () => {
  const suppliers = useNexusStore((s) => s.suppliers);
  const products = useNexusStore((s) => s.products);
  const purchaseOrders = useNexusStore((s) => s.purchaseOrders);
  const addSupplier = useNexusStore((s) => s.addSupplier);
  const updateSupplier = useNexusStore((s) => s.updateSupplier);
  const deleteSupplier = useNexusStore((s) => s.deleteSupplier);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | Supplier['status']>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [viewing, setViewing] = useState<Supplier | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<SupplierFormValues>({ resolver: zodResolver(supplierSchema) });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return suppliers.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (
        q &&
        !s.name.toLowerCase().includes(q) &&
        !s.company.toLowerCase().includes(q) &&
        !s.contactPerson.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [suppliers, search, statusFilter]);

  const openNew = () => {
    setEditing(null);
    reset({
      name: '',
      company: '',
      contactPerson: '',
      email: '',
      phone: '',
      address: '',
      gstNumber: '',
      status: 'ACTIVE',
      rating: 4.8,
      leadTimeDays: 7,
    });
    setModalOpen(true);
  };

  const openEdit = (sup: Supplier) => {
    setEditing(sup);
    reset(sup);
    setModalOpen(true);
  };

  const onSubmit = (values: SupplierFormValues) => {
    if (editing) {
      updateSupplier(editing.id, values);
      pushToast({ title: 'Supplier Updated', message: values.name, variant: 'success' });
    } else {
      addSupplier(values);
      pushToast({ title: 'Supplier Registered', message: values.name, variant: 'success' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            VENDOR NETWORK // {suppliers.length} PARTNERS
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Suppliers Directory
          </h1>
        </div>
        <MagneticButton onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Supplier
        </MagneticButton>
      </div>

      {/* Filters */}
      <div className="nexus-glass rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'PREFERRED', 'ACTIVE', 'ON_HOLD'] as const).map((st) => (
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
            placeholder="Search supplier, company, contact..."
            className="w-full rounded-xl border border-white/10 bg-[#050505] pl-9 pr-3 py-2 text-xs text-white focus:border-[#B6FF00] focus:outline-none"
          />
        </div>
      </div>

      {/* Directory Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {filtered.map((sup) => {
          const suppliedCount = products.filter((p) => p.supplierId === sup.id).length;
          return (
            <motion.div
              key={sup.id}
              whileHover={{ y: -4 }}
              className="nexus-glass nexus-glass-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                        sup.status === 'PREFERRED'
                          ? 'bg-[#B6FF00]/15 text-[#B6FF00] border-[#B6FF00]/35'
                          : sup.status === 'ACTIVE'
                          ? 'bg-[#00A86B]/15 text-[#00A86B] border-[#00A86B]/35'
                          : 'bg-[#FF3B5C]/15 text-[#FF3B5C] border-[#FF3B5C]/35'
                      }`}
                    >
                      {sup.status}
                    </span>
                    <h2 className="mt-2 font-heading text-lg font-bold text-[#F5F5F5]">{sup.name}</h2>
                    <p className="text-xs text-[#858B85] flex items-center gap-1.5 mt-0.5">
                      <Building2 className="h-3.5 w-3.5 text-[#C0C0C0]" /> {sup.company}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 font-mono text-xs text-[#B6FF00]">
                    <Star className="h-3.5 w-3.5 fill-[#B6FF00]" />
                    {sup.rating.toFixed(1)}
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-[#C0C0C0] border-t border-white/8 pt-3">
                  <p>
                    <span className="text-[#858B85]">Contact:</span> {sup.contactPerson}
                  </p>
                  <p className="flex items-center gap-1.5 truncate">
                    <Mail className="h-3.5 w-3.5 text-[#858B85] shrink-0" /> {sup.email}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Phone className="h-3.5 w-3.5 text-[#858B85] shrink-0" /> {sup.phone}
                  </p>
                </div>
              </div>

              <div className="border-t border-white/8 pt-3 flex items-center justify-between gap-3">
                <div className="flex gap-4 font-mono text-xs">
                  <div>
                    <p className="text-[10px] text-[#858B85]">SKUS</p>
                    <p className="font-bold text-[#F5F5F5]">{suppliedCount}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-[#858B85]">TOTAL SPEND</p>
                    <p className="font-bold text-[#B6FF00]">{formatCurrency(sup.totalPurchaseValue, true)}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setViewing(sup)}
                    className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                    title="Supplier details"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(sup)}
                    className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                    title="Edit supplier"
                  >
                    <Edit3 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteSupplier(sup.id);
                      pushToast({ title: 'Supplier Deleted', message: sup.name, variant: 'warning' });
                    }}
                    className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-[#FF3B5C]/15 hover:text-[#FF3B5C]"
                    title="Delete supplier"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Onboard New Supplier'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Supplier Name</label>
            <input {...register('name')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
            {errors.name && <p className="text-xs text-[#FF3B5C] mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Company Legal Name</label>
            <input {...register('company')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Contact Person</label>
            <input {...register('contactPerson')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Email</label>
            <input {...register('email')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
            {errors.email && <p className="text-xs text-[#FF3B5C] mt-1">{errors.email.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Phone</label>
            <input {...register('phone')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Tax / GST ID</label>
            <input {...register('gstNumber')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Address</label>
            <input {...register('address')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Status</label>
            <select {...register('status')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white">
              <option value="PREFERRED">PREFERRED</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="ON_HOLD">ON_HOLD</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Rating</label>
              <input type="number" step="0.1" {...register('rating')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Lead (Days)</label>
              <input type="number" {...register('leadTimeDays')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
            </div>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <MagneticButton variant="ghost" onClick={() => setModalOpen(false)}>Cancel</MagneticButton>
            <MagneticButton type="submit">{editing ? 'Save Supplier' : 'Register Supplier'}</MagneticButton>
          </div>
        </form>
      </Modal>

      {/* Supplier Detail View */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? 'Supplier Profile'}
        subtitle={viewing ? `${viewing.company} • Tax ID ${viewing.gstNumber}` : ''}
        maxWidthClass="max-w-3xl"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">TOTAL PURCHASED</p>
                <p className="font-mono text-lg font-bold text-[#B6FF00]">
                  {formatCurrency(viewing.totalPurchaseValue)}
                </p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">AVG LEAD TIME</p>
                <p className="font-mono text-lg font-bold text-[#F5F5F5]">{viewing.leadTimeDays} days</p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">ADDRESS</p>
                <p className="text-xs text-[#C0C0C0] mt-1">{viewing.address}</p>
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#B6FF00] mb-2.5">
                Supplied Products ({products.filter((p) => p.supplierId === viewing.id).length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto">
                {products
                  .filter((p) => p.supplierId === viewing.id)
                  .map((p) => (
                    <div key={p.id} className="rounded-xl border border-white/8 bg-[#050505] p-2.5 flex justify-between items-center text-xs">
                      <span className="text-[#F5F5F5] truncate">{p.name}</span>
                      <span className="font-mono text-[#B6FF00] ml-2 shrink-0">{formatCurrency(p.purchasePrice)}</span>
                    </div>
                  ))}
              </div>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#00A86B] mb-2.5">
                Purchase Order History
              </h3>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {purchaseOrders
                  .filter((po) => po.supplierId === viewing.id)
                  .map((po) => (
                    <div key={po.id} className="rounded-xl border border-white/8 bg-[#050505] px-3.5 py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-mono font-semibold text-[#F5F5F5]">{po.orderNumber}</p>
                        <p className="text-[11px] text-[#858B85]">{formatDate(po.orderDate)} • {po.deliveryStatus}</p>
                      </div>
                      <span className="font-mono font-bold text-[#B6FF00]">{formatCurrency(po.grandTotal)}</span>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
