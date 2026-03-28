import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { MenuItem } from '@/types/menu';
import { MenuPricingConfig } from './MenuInventoryView';

interface AddItemModalProps {
  menuPricing: MenuPricingConfig;
  onSave: (item: Omit<MenuItem, 'id'>) => void;
  onClose: () => void;
}

const defaultImage =
  'https://d2xsxph8kpxj0f.cloudfront.net/310519663477650080/5NZdWgwVAXMgLMwJHtGVDn/gastroflow-menu-illustration-DVVsYjtKZcwTqD2jCJgQKF.webp';

export default function AddItemModal({ menuPricing, onSave, onClose }: AddItemModalProps) {
  const [formData, setFormData] = useState<Omit<MenuItem, 'id'>>({
    name: '',
    category: 'Appetizer',
    price: 0,
    inStock: true,
    prepTime: 10,
    image: defaultImage,
    showInQr: true,
    availableToday: true,
    showInCarta: true,
  });

  useEffect(() => {
    if (formData.category === 'Appetizer') {
      setFormData((prev) => ({ ...prev, price: menuPricing.entradaSolo }));
      return;
    }

    if (formData.category === 'Main') {
      setFormData((prev) => ({ ...prev, price: menuPricing.fondoSolo }));
    }
  }, [formData.category, menuPricing.entradaSolo, menuPricing.fondoSolo]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData((prev) => ({ ...prev, [name]: checked }));
      return;
    }

    if (type === 'number') {
      setFormData((prev) => ({ ...prev, [name]: Number(value) }));
      return;
    }

    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      return;
    }

    onSave({
      ...formData,
      name: formData.name.trim(),
      price: Math.max(0, formData.price),
      prepTime: Math.max(1, formData.prepTime),
      image: formData.image.trim() || defaultImage,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slideInUp">
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-white rounded-t-lg">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Agregar Plato</h2>
            <p className="text-sm text-muted-foreground mt-1">Completa los datos para crear un nuevo item.</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors duration-200"
          >
            <X size={24} className="text-foreground" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Nombre</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Ej: Tallarin Saltado"
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Categoria</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input"
              >
                <option value="Appetizer">Entrada</option>
                <option value="Main">Fondo</option>
                <option value="Drink">Bebida</option>
                <option value="Dessert">Postre</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Precio (S/.)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                min={0}
                step="0.1"
                disabled={formData.category === 'Appetizer' || formData.category === 'Main'}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input"
              />
              {(formData.category === 'Appetizer' || formData.category === 'Main') && (
                <p className="text-xs text-muted-foreground mt-1">
                  Precio fijo por configuracion de menu.
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Tiempo de preparacion (min)</label>
              <input
                type="number"
                name="prepTime"
                value={formData.prepTime}
                onChange={handleChange}
                min={1}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">URL de imagen</label>
            <input
              type="text"
              name="image"
              value={formData.image}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 rounded-lg border border-border p-4 bg-secondary/40">
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="inStock" checked={formData.inStock} onChange={handleChange} />
              En stock
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="showInCarta" checked={formData.showInCarta} onChange={handleChange} />
              Mostrar en carta
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="showInQr" checked={formData.showInQr} onChange={handleChange} />
              Publicar en QR
            </label>
            <label className="flex items-center gap-2 text-sm text-foreground">
              <input type="checkbox" name="availableToday" checked={formData.availableToday} onChange={handleChange} />
              Disponible hoy
            </label>
          </div>

          <div className="rounded-lg border border-border bg-secondary/40 p-4 text-sm text-foreground">
            <p className="font-semibold mb-1">Regla actual de precios fijos</p>
            <p>Menu completo (Entrada + Fondo): S/. {menuPricing.menuCompleto.toFixed(2)}</p>
            <p>Entrada solo: S/. {menuPricing.entradaSolo.toFixed(2)}</p>
            <p>Fondo solo: S/. {menuPricing.fondoSolo.toFixed(2)}</p>
          </div>

          <div className="flex gap-3 justify-end pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-secondary transition-colors duration-200 font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity duration-200 font-medium shadow-sm-soft"
            >
              Guardar Plato
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}