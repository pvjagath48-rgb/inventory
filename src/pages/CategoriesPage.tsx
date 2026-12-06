import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { motion } from 'framer-motion';
import { Edit3, Layers, Plus, Trash2 } from 'lucide-react';
import { useNexusStore } from '@/store/useNexusStore';
import { Category } from '@/types/inventory';
import { formatCurrency } from '@/utils/formatters';
import { MagneticButton } from '@/components/ui/MagneticButton';
import { Modal } from '@/components/ui/Modal';

const catSchema = z.object({
  name: z.string().min(2, 'Category name is required'),
  slug: z.string().min(2, 'Slug is required'),
  description: z.string().min(5, 'Description is required'),
  accentColor: z.string().min(4),
  targetMargin: z.coerce.number().min(1).max(90),
});

type CatFormValues = z.infer<typeof catSchema>;

export const CategoriesPage: React.FC = () => {
  const categories = useNexusStore((s) => s.categories);
  const products = useNexusStore((s) => s.products);
  const addCategory = useNexusStore((s) => s.addCategory);
  const updateCategory = useNexusStore((s) => s.updateCategory);
  const deleteCategory = useNexusStore((s) => s.deleteCategory);
  const pushToast = useNexusStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CatFormValues>({ resolver: zodResolver(catSchema) });

  const openNew = () => {
    setEditing(null);
    reset({ name: '', slug: '', description: '', accentColor: '#B6FF00', targetMargin: 35 });
    setModalOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    reset(cat);
    setModalOpen(true);
  };

  const onSubmit = (values: CatFormValues) => {
    if (editing) {
      updateCategory(editing.id, values);
      pushToast({ title: 'Category Updated', message: values.name, variant: 'success' });
    } else {
      addCategory(values);
      pushToast({ title: 'Category Created', message: values.name, variant: 'success' });
    }
    setModalOpen(false);
  };

  const handleDelete = (cat: Category) => {
    const ok = deleteCategory(cat.id);
    if (!ok) {
      pushToast({
        title: 'Cannot Delete Category',
        message: `${cat.name} still has active products assigned.`,
        variant: 'error',
      });
      return;
    }
    pushToast({ title: 'Category Deleted', message: cat.name, variant: 'warning' });
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/8 pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.24em] text-[#B6FF00]">
            TAXONOMY // {categories.length} DIVISIONS
          </span>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#F5F5F5]">
            Categories
          </h1>
        </div>
        <MagneticButton onClick={openNew}>
          <Plus className="h-4 w-4" />
          New Category
        </MagneticButton>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        {categories.map((cat) => {
          const catProds = products.filter((p) => p.categoryId === cat.id);
          const totalUnits = catProds.reduce((s, p) => s + p.stockQuantity, 0);
          const totalValue = catProds.reduce((s, p) => s + p.stockQuantity * p.sellingPrice, 0);

          return (
            <motion.div
              key={cat.id}
              whileHover={{ y: -4 }}
              className="nexus-glass nexus-glass-hover rounded-2xl p-5 flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#050505]"
                    style={{ color: cat.accentColor }}
                  >
                    <Layers className="h-5 w-5" />
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="rounded-lg p-1.5 text-[#858B85] hover:bg-white/10 hover:text-[#B6FF00]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="rounded-lg p-1.5 text-[#858B85] hover:bg-[#FF3B5C]/15 hover:text-[#FF3B5C]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <h2 className="mt-4 font-heading text-lg font-bold text-[#F5F5F5]">{cat.name}</h2>
                <p className="mt-1.5 text-xs text-[#858B85] leading-relaxed">{cat.description}</p>
              </div>

              <div className="grid grid-cols-3 gap-2 border-t border-white/8 pt-3 font-mono text-xs">
                <div>
                  <p className="text-[10px] text-[#858B85]">SKUS</p>
                  <p className="font-bold text-[#F5F5F5]">{catProds.length}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#858B85]">UNITS</p>
                  <p className="font-bold text-[#B6FF00]">{totalUnits}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#858B85]">VALUE</p>
                  <p className="font-bold text-[#00A86B]">{formatCurrency(totalValue, true)}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Create Category'}
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Name</label>
            <input {...register('name')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
            {errors.name && <p className="text-xs text-[#FF3B5C] mt-1">{errors.name.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Slug</label>
              <input {...register('slug')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
            </div>
            <div>
              <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Target Margin %</label>
              <input type="number" {...register('targetMargin')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
            </div>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Accent Color</label>
            <select {...register('accentColor')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white">
              <option value="#B6FF00">Electric Green (#B6FF00)</option>
              <option value="#00A86B">Emerald (#00A86B)</option>
              <option value="#C0C0C0">Metallic Silver (#C0C0C0)</option>
            </select>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase text-[#C0C0C0] mb-1">Description</label>
            <textarea rows={3} {...register('description')} className="w-full rounded-xl border border-white/12 bg-[#050505] px-3.5 py-2 text-sm text-white" />
          </div>
          <div className="flex justify-end gap-2">
            <MagneticButton variant="ghost" onClick={() => setModalOpen(false)}>Cancel</MagneticButton>
            <MagneticButton type="submit">{editing ? 'Save' : 'Create'}</MagneticButton>
          </div>
        </form>
      </Modal>
    </div>
  );
};
