import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Crown, Edit3, Eye, Mail, MapPin, Phone, Plus, Search, Trash2 } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { Customer } from '@/types/inventory';
import { formatCurrency, formatDate, formatDateTime } from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

const customerSchema = z.object({
  name: z.string().min(2, 'Name required'),
  company: z.string().optional(),
  email: z.string().email('Valid email required'),
  phone: z.string().min(6, 'Phone required'),
  address: z.string().min(4, 'Address required'),
  tier: z.enum(['APEX', 'PRIME', 'STANDARD']),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

export const CustomersPage: React.FC = () => {
  const customers = useNexusStore((s) => s.customers);
  const sales = useNexusStore((s) => s.sales);
  const addCustomer = useNexusStore((s) => s.addCustomer);
  const updateCustomer = useNexusStore((s) => s.updateCustomer);
  const deleteCustomer = useNexusStore((s) => s.deleteCustomer);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState<'ALL' | Customer['tier']>('ALL');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [viewing, setViewing] = useState<Customer | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomerFormValues>({ resolver: zodResolver(customerSchema) });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (tierFilter !== 'ALL' && c.tier !== tierFilter) return false;
      if (
        q &&
        !c.name.toLowerCase().includes(q) &&
        !(c.company ?? '').toLowerCase().includes(q) &&
        !c.email.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [customers, search, tierFilter]);

  const openNew = () => {
    setEditing(null);
    reset({ name: '', company: '', email: '', phone: '', address: '', tier: 'PRIME' });
    setModalOpen(true);
  };

  const openEdit = (cust: Customer) => {
    setEditing(cust);
    reset(cust);
    setModalOpen(true);
  };

  const onSubmit = (values: CustomerFormValues) => {
    if (editing) {
      updateCustomer(editing.id, values);
      pushToast({ title: 'Customer Updated', message: values.name, variant: 'success' });
    } else {
      addCustomer(values);
      pushToast({ title: 'Customer Added', message: values.name, variant: 'success' });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            CLIENTELE // {customers.length} ACCOUNTS
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Customers Directory
          </h1>
        </div>
        <MagneticButton onClick={openNew}>
          <Plus className="h-4 w-4" />
          Add Customer
        </MagneticButton>
      </div>

      <div className="nexus-glass rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          {(['ALL', 'APEX', 'PRIME', 'STANDARD'] as const).map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setTierFilter(tier)}
              className={`rounded-xl px-3 py-1.5 font-mono text-[11px] border transition ${
                tierFilter === tier
                  ? 'bg-[#B6FF00] text-[#050505] border-[#B6FF00] font-bold'
                  : 'bg-[#050505] text-[#C0C0C0] border-white/10 hover:border-[#B6FF00]/40'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#858B85]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, company, email..."
            className="w-full rounded-xl border border-white/10 bg-[#050505] pl-9 pr-3 py-2 text-xs text-white focus:border-[#B6FF00] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {filtered.map((cust) => (
          <motion.div
            key={cust.id}
            whileHover={{ y: -4 }}
            className="nexus-glass nexus-glass-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#B6FF00]/25 to-[#00A86B]/20 border border-[#B6FF00]/30 font-mono text-xs font-bold text-[#B6FF00]">
                  {cust.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] ${
                    cust.tier === 'APEX'
                      ? 'bg-[#B6FF00]/15 text-[#B6FF00] border-[#B6FF00]/40'
                      : cust.tier === 'PRIME'
                      ? 'bg-[#00A86B]/15 text-[#00A86B] border-[#00A86B]/35'
                      : 'bg-white/5 text-[#C0C0C0] border-white/15'
                  }`}
                >
                  {cust.tier === 'APEX' && <Crown className="h-3 w-3" />}
                  {cust.tier}
                </span>
              </div>

              <h2 className="mt-3 font-heading text-base font-bold text-[#F5F5F5]">{cust.name}</h2>
              <p className="text-xs text-[#858B85]">{cust.company || 'Private Account'}</p>

              <div className="mt-3 space-y-1 text-[11px] text-[#C0C0C0]">
                <p className="flex items-center gap-1.5 truncate">
                  <Mail className="h-3 w-3 text-[#858B85] shrink-0" /> {cust.email}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3 text-[#858B85] shrink-0" /> {cust.phone}
                </p>
              </div>
            </div>

            <div className="border-t border-white/8 pt-3 flex items-center justify-between">
              <div className="font-mono text-xs">
                <p className="text-[10px] text-[#858B85]">LIFETIME SPEND</p>
                <p className="font-bold text-[#B6FF00]">{formatCurrency(cust.totalSpent, true)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setViewing(cust)}
                  className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(cust)}
                  className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-white/10 hover:text-[#B6FF00]"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteCustomer(cust.id);
                    pushToast({ title: 'Customer Removed', message: cust.name, variant: 'warning' });
                  }}
                  className="rounded-lg p-1.5 text-[#C0C0C0] hover:bg-[#FF3B5C]/15 hover:text-[#FF3B5C]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Register Customer'}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Full Name</label>
            <input {...register('name')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
            {errors.name && <p className="text-xs text-[#FF3B5C] mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Company</label>
            <input {...register('company')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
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
          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Address</label>
            <input {...register('address')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white" />
          </div>
          <div className="sm:col-span-2">
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Loyalty Tier</label>
            <select {...register('tier')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3 py-2 text-sm text-white">
              <option value="APEX">APEX (Executive)</option>
              <option value="PRIME">PRIME</option>
              <option value="STANDARD">STANDARD</option>
            </select>
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
            <MagneticButton variant="ghost" onClick={() => setModalOpen(false)}>Cancel</MagneticButton>
            <MagneticButton type="submit">{editing ? 'Save Customer' : 'Create Customer'}</MagneticButton>
          </div>
        </form>
      </Modal>

      {/* Customer Profile Modal */}
      <Modal
        open={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing?.name ?? 'Customer Profile'}
        subtitle={viewing ? `${viewing.company ?? 'Client'} • ${viewing.tier} TIER` : ''}
        maxWidthClass="max-w-2xl"
      >
        {viewing && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">SPENDING OVERVIEW</p>
                <p className="font-mono text-lg font-bold text-[#B6FF00]">
                  {formatCurrency(viewing.totalSpent)}
                </p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">ORDERS COMPLETED</p>
                <p className="font-mono text-lg font-bold text-[#F5F5F5]">{viewing.ordersCount}</p>
              </div>
              <div className="rounded-xl bg-[#050505] border border-white/8 p-3">
                <p className="font-mono text-[10px] text-[#858B85]">MEMBER SINCE</p>
                <p className="font-mono text-sm font-semibold text-[#C0C0C0] mt-1">
                  {formatDate(viewing.joinedAt)}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#050505] border border-white/8 p-3.5 text-xs space-y-1.5">
              <p className="flex items-center gap-2 text-[#C0C0C0]">
                <MapPin className="h-3.5 w-3.5 text-[#B6FF00]" /> {viewing.address}
              </p>
              <p className="text-[#858B85]">Last activity: {formatDateTime(viewing.lastOrderDate)}</p>
            </div>

            <div>
              <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#B6FF00] mb-2">
                Purchase History
              </h3>
              <div className="space-y-2 max-h-52 overflow-y-auto">
                {sales.filter((s) => s.customerId === viewing.id).length === 0 ? (
                  <p className="text-xs text-[#858B85]">No recent POS invoices linked yet.</p>
                ) : (
                  sales
                    .filter((s) => s.customerId === viewing.id)
                    .map((s) => (
                      <div key={s.id} className="rounded-xl border border-white/8 bg-[#050505] px-3.5 py-2.5 flex justify-between items-center text-xs">
                        <div>
                          <p className="font-mono font-bold text-[#F5F5F5]">{s.invoiceNumber}</p>
                          <p className="text-[11px] text-[#858B85]">
                            {s.items.length} items • {s.paymentMethod} • {formatDateTime(s.createdAt)}
                          </p>
                        </div>
                        <span className="font-mono font-bold text-[#B6FF00]">{formatCurrency(s.grandTotal)}</span>
                      </div>
                    ))
                )}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
