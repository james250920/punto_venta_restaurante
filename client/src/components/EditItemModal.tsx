import { X, Upload } from 'lucide-react';
import { useState } from 'react';
import { MenuItem } from '@/types/menu';

interface EditItemModalProps {
  item: MenuItem;
  onSave: (item: MenuItem) => void;
  onClose: () => void;
}

export default function EditItemModal({ item, onSave, onClose }: EditItemModalProps) {
  const [formData, setFormData] = useState(item);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'number' ? parseFloat(value) : value,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slideInUp">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-white rounded-t-lg">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Editar Plato</h2>
            <p className="text-sm text-muted-foreground mt-1">{item.name}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors duration-200"
          >
            <X size={24} className="text-foreground" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Name and Price Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Nombre del Plato</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input transition-all duration-200"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Precio (S/.)</label>
              <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input transition-all duration-200"
              />
            </div>
          </div>

          {/* Category and Prep Time Row */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Categoria</label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input transition-all duration-200"
              >
                <option value="Appetizer">Entrada</option>
                <option value="Main">Fondo</option>
                <option value="Drink">Bebida</option>
                <option value="Dessert">Postre</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold text-foreground mb-2">Tiempo de Preparacion (minutos)</label>
              <input
                type="number"
                name="prepTime"
                value={formData.prepTime}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input transition-all duration-200"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Descripcion</label>
            <textarea
              name="description"
              placeholder="Ingresa la descripcion del plato..."
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input h-24 resize-none transition-all duration-200"
            />
          </div>

          {/* Image Upload */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Imagen del Plato</label>
            <div className="flex items-center gap-4">
              <img
                src={formData.image}
                alt={formData.name}
                className="h-24 w-24 rounded-lg object-cover border border-border shadow-sm-soft"
              />
              <div className="flex-1">
                <div className="border-2 border-dashed border-border rounded-lg p-4 text-center hover:border-primary transition-colors duration-200 cursor-pointer">
                  <Upload size={24} className="mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm text-muted-foreground">Haz clic para subir una imagen</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG hasta 5MB</p>
                </div>
              </div>
            </div>
          </div>

          {/* Recipe/Ingredients */}
          <div>
            <label className="block text-sm font-semibold text-foreground mb-2">Receta/Ingredientes</label>
            <textarea
              name="ingredients"
              placeholder="Lista ingredientes separados por comas (ej: Carne, Tomate, Cebolla, Ajo)..."
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input h-20 resize-none transition-all duration-200"
            />
          </div>

          {/* Stock Status */}
          <div className="flex items-center gap-4 p-4 bg-secondary rounded-lg">
            <label className="text-sm font-semibold text-foreground">Estado de Stock:</label>
            <button
              type="button"
              onClick={() => setFormData({ ...formData, inStock: !formData.inStock })}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                formData.inStock
                  ? 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                  : 'bg-red-50 text-red-700 hover:bg-red-100 border border-red-200'
              }`}
            >
              {formData.inStock ? '✓ En Stock' : '✗ Sin Stock'}
            </button>
          </div>

          {/* Buttons */}
          <div className="flex gap-3 justify-end pt-6 border-t border-border">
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
              Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
