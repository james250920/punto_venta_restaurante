import { Search, Plus, Edit2, Trash2, Clock, Wine, QrCode, BookOpen } from 'lucide-react';
import { useEffect, useState } from 'react';
import EditItemModal from './EditItemModal';
import AddItemModal from './AddItemModal';
import { MenuItem } from '@/types/menu';

interface MenuInventoryViewProps {
  menuItems: MenuItem[];
  onMenuItemsChange: (items: MenuItem[]) => void;
}

type MenuViewTab = 'catalogo' | 'carta' | 'qr';

export interface MenuPricingConfig {
  menuCompleto: number;
  entradaSolo: number;
  fondoSolo: number;
}

const MENU_PRICING_KEY = 'gastroflow-menu-pricing';

const defaultMenuPricing: MenuPricingConfig = {
  menuCompleto: 12,
  entradaSolo: 5,
  fondoSolo: 9,
};

export default function MenuInventoryView({ menuItems, onMenuItemsChange }: MenuInventoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [showPricingPanel, setShowPricingPanel] = useState(false);
  const [menuPricing, setMenuPricing] = useState<MenuPricingConfig>(defaultMenuPricing);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'Appetizer' | 'Main' | 'Drink' | 'carta'>('all');
  const [activeMenuTab, setActiveMenuTab] = useState<MenuViewTab>('catalogo');

  useEffect(() => {
    const raw = localStorage.getItem(MENU_PRICING_KEY);
    if (!raw) return;

    try {
      const parsed = JSON.parse(raw) as MenuPricingConfig;
      setMenuPricing({
        menuCompleto: Number(parsed.menuCompleto) || defaultMenuPricing.menuCompleto,
        entradaSolo: Number(parsed.entradaSolo) || defaultMenuPricing.entradaSolo,
        fondoSolo: Number(parsed.fondoSolo) || defaultMenuPricing.fondoSolo,
      });
    } catch {
      setMenuPricing(defaultMenuPricing);
    }
  }, []);

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCategory =
      categoryFilter === 'all' ||
      (categoryFilter === 'Appetizer' && item.category === 'Appetizer') ||
      (categoryFilter === 'Main' && item.category === 'Main') ||
      (categoryFilter === 'Drink' && item.category === 'Drink') ||
      (categoryFilter === 'carta' && item.showInCarta);

    return matchesSearch && matchesCategory;
  });

  const handleEditItem = (item: MenuItem) => {
    setSelectedItem(item);
    setIsModalOpen(true);
  };

  const handleSaveItem = (updatedItem: MenuItem) => {
    onMenuItemsChange(
      menuItems.map((item) => (item.id === updatedItem.id ? { ...item, ...updatedItem } : item))
    );
    setIsModalOpen(false);
  };

  const handleDeleteItem = (id: string) => {
    onMenuItemsChange(menuItems.filter((item) => item.id !== id));
  };

  const handleItemUpdate = (id: string, changes: Partial<MenuItem>) => {
    onMenuItemsChange(menuItems.map((item) => (item.id === id ? { ...item, ...changes } : item)));
  };

  const handlePricingSave = () => {
    const normalized = {
      menuCompleto: Math.max(0, menuPricing.menuCompleto),
      entradaSolo: Math.max(0, menuPricing.entradaSolo),
      fondoSolo: Math.max(0, menuPricing.fondoSolo),
    };
    setMenuPricing(normalized);
    localStorage.setItem(MENU_PRICING_KEY, JSON.stringify(normalized));
    setShowPricingPanel(false);
  };

  const handleCreateItem = (newItem: Omit<MenuItem, 'id'>) => {
    const nextId = (Math.max(...menuItems.map((item) => Number(item.id) || 0), 0) + 1).toString();
    onMenuItemsChange([...menuItems, { id: nextId, ...newItem }]);
    setIsAddModalOpen(false);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      Appetizer: 'bg-blue-50 text-blue-700',
      Main: 'bg-green-50 text-green-700',
      Drink: 'bg-purple-50 text-purple-700',
      Dessert: 'bg-pink-50 text-pink-700',
    };
    return colors[category] || 'bg-gray-50 text-gray-700';
  };

  const getCategoryLabel = (category: MenuItem['category']) => {
    const labels: Record<MenuItem['category'], string> = {
      Appetizer: 'Entrada',
      Main: 'Fondo',
      Drink: 'Bebida',
      Dessert: 'Postre',
    };
    return labels[category];
  };

  const cartaItems = filteredItems.filter((item) => item.showInCarta && item.category !== 'Drink');
  const bebidaItems = filteredItems.filter((item) => item.showInCarta && item.category === 'Drink');

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-white p-4 sm:p-6 shadow-sm-soft">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Gestion de Menu</h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">Catalogo maestro, carta y publicacion QR</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full xl:w-auto">
            <button
              onClick={() => setShowPricingPanel((prev) => !prev)}
              className="px-4 py-2 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border w-full sm:w-auto"
            >
              Gestionar Menu de Hoy
            </button>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity duration-200 text-sm font-medium flex items-center justify-center gap-2 shadow-sm-soft w-full sm:w-auto"
            >
              <Plus size={18} />
              Agregar Plato
            </button>
          </div>
        </div>

        {showPricingPanel && (
          <div className="mt-4 rounded-lg border border-border bg-secondary/40 p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">Precios fijos del Menu</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="text-xs text-foreground">
                Menu (Entrada + Fondo)
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={menuPricing.menuCompleto}
                  onChange={(e) => setMenuPricing((prev) => ({ ...prev, menuCompleto: Number(e.target.value) }))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </label>
              <label className="text-xs text-foreground">
                Entrada solo
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={menuPricing.entradaSolo}
                  onChange={(e) => setMenuPricing((prev) => ({ ...prev, entradaSolo: Number(e.target.value) }))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </label>
              <label className="text-xs text-foreground">
                Fondo solo
                <input
                  type="number"
                  min={0}
                  step="0.1"
                  value={menuPricing.fondoSolo}
                  onChange={(e) => setMenuPricing((prev) => ({ ...prev, fondoSolo: Number(e.target.value) }))}
                  className="mt-1 w-full px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </label>
            </div>
            <div className="flex justify-end mt-3">
              <button
                onClick={handlePricingSave}
                className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
              >
                Guardar precios fijos
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-4">
          <button
            onClick={() => setActiveMenuTab('catalogo')}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200 ${
              activeMenuTab === 'catalogo'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-white text-foreground border-border hover:bg-secondary'
            }`}
          >
            Catalogo
          </button>
          <button
            onClick={() => setActiveMenuTab('carta')}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200 flex items-center gap-2 ${
              activeMenuTab === 'carta'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-white text-foreground border-border hover:bg-secondary'
            }`}
          >
            <BookOpen size={16} />
            Carta y Bebidas
          </button>
          <button
            onClick={() => setActiveMenuTab('qr')}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all duration-200 flex items-center gap-2 ${
              activeMenuTab === 'qr'
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-white text-foreground border-border hover:bg-secondary'
            }`}
          >
            <QrCode size={16} />
            Publicacion QR
          </button>
        </div>

        {/* Search and Filter Bar */}
        <div className="flex flex-col xl:flex-row gap-3 xl:gap-4">
          <div className="relative flex-1 min-w-0">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={18} />
            <input
              type="text"
              placeholder="Buscar platos por nombre o categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input transition-all duration-200"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategoryFilter('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                categoryFilter === 'all'
                  ? 'bg-primary text-primary-foreground shadow-sm-soft'
                  : 'bg-secondary text-foreground hover:bg-muted border border-border'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setCategoryFilter('Appetizer')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                categoryFilter === 'Appetizer'
                  ? 'bg-primary text-primary-foreground shadow-sm-soft'
                  : 'bg-secondary text-foreground hover:bg-muted border border-border'
              }`}
            >
              Entrada
            </button>
            <button
              onClick={() => setCategoryFilter('Main')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                categoryFilter === 'Main'
                  ? 'bg-primary text-primary-foreground shadow-sm-soft'
                  : 'bg-secondary text-foreground hover:bg-muted border border-border'
              }`}
            >
              Fondo
            </button>
            <button
              onClick={() => setCategoryFilter('carta')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                categoryFilter === 'carta'
                  ? 'bg-primary text-primary-foreground shadow-sm-soft'
                  : 'bg-secondary text-foreground hover:bg-muted border border-border'
              }`}
            >
              Carta
            </button>
            <button
              onClick={() => setCategoryFilter('Drink')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2 ${
                categoryFilter === 'Drink'
                  ? 'bg-primary text-primary-foreground shadow-sm-soft'
                  : 'bg-secondary text-foreground hover:bg-muted border border-border'
              }`}
            >
              <Wine size={16} />
              Bebidas
            </button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        {activeMenuTab === 'catalogo' && (
          <div className="bg-white rounded-lg border border-border overflow-x-auto shadow-sm-soft animate-slideInUp">
          <table className="w-full min-w-[920px]">
            <thead>
              <tr className="border-b border-border bg-secondary">
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Imagen</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Plato</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Categoria</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Precio</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Estado de Stock</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Tiempo Prep.</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item, idx) => (
                <tr
                  key={item.id}
                  className="border-b border-border hover:bg-secondary/50 transition-colors duration-150"
                  style={{ animationDelay: `${idx * 30}ms` }}
                >
                  <td className="px-6 py-4">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-12 w-12 rounded-lg object-cover shadow-sm-soft"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-medium text-foreground">{item.name}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(item.category)}`}>
                      {getCategoryLabel(item.category)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-foreground">S/. {item.price.toFixed(2)}</p>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => {
                        const updated = { ...item, inStock: !item.inStock };
                        handleItemUpdate(item.id, { inStock: updated.inStock });
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                        item.inStock
                          ? 'bg-green-50 text-green-700 hover:bg-green-100'
                          : 'bg-red-50 text-red-700 hover:bg-red-100'
                      }`}
                    >
                      {item.inStock ? '✓ En Stock' : '✗ Sin Stock'}
                    </button>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1 text-foreground">
                      <Clock size={16} className="text-muted-foreground" />
                      <span className="text-sm font-medium">{item.prepTime} min</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEditItem(item)}
                        className="p-2 text-muted-foreground hover:text-primary hover:bg-secondary rounded-lg transition-all duration-200 hover:scale-110"
                        title="Editar plato"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => handleDeleteItem(item.id)}
                        className="p-2 text-muted-foreground hover:text-destructive hover:bg-secondary rounded-lg transition-all duration-200 hover:scale-110"
                        title="Eliminar plato"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredItems.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">No se encontraron platos. Ajusta la busqueda o los filtros.</p>
            </div>
          )}
          </div>
        )}

        {activeMenuTab === 'carta' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-slideInUp">
            <div className="bg-white rounded-lg border border-border p-6 shadow-sm-soft">
              <h3 className="text-lg font-bold text-foreground mb-4">Platos de Carta</h3>
              <div className="space-y-3 max-h-[60vh] overflow-auto pr-1">
                {filteredItems
                  .filter((item) => item.category !== 'Drink')
                  .map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">{getCategoryLabel(item.category)}</p>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-foreground">
                        <input
                          type="checkbox"
                          checked={item.showInCarta}
                          onChange={(e) => handleItemUpdate(item.id, { showInCarta: e.target.checked })}
                        />
                        En carta
                      </label>
                    </div>
                  ))}
              </div>
            </div>

            <div className="bg-white rounded-lg border border-border p-6 shadow-sm-soft">
              <h3 className="text-lg font-bold text-foreground mb-4">Bebidas de Carta</h3>
              <div className="space-y-3 max-h-[60vh] overflow-auto pr-1">
                {filteredItems
                  .filter((item) => item.category === 'Drink')
                  .map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">S/. {item.price.toFixed(2)}</p>
                      </div>
                      <label className="flex items-center gap-2 text-sm text-foreground">
                        <input
                          type="checkbox"
                          checked={item.showInCarta}
                          onChange={(e) => handleItemUpdate(item.id, { showInCarta: e.target.checked })}
                        />
                        En carta
                      </label>
                    </div>
                  ))}
              </div>
            </div>

            <div className="lg:col-span-2 bg-white rounded-lg border border-border p-4">
              <p className="text-sm text-muted-foreground">
                Resumen actual: {cartaItems.length} platos y {bebidaItems.length} bebidas publicados en carta.
              </p>
            </div>
          </div>
        )}

        {activeMenuTab === 'qr' && (
          <div className="bg-white rounded-lg border border-border overflow-hidden shadow-sm-soft animate-slideInUp">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-secondary">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Plato</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Categoria</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Mostrar en QR</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Disponible Hoy</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-foreground">Estado QR</th>
                </tr>
              </thead>
              <tbody>
                {filteredItems.map((item) => (
                  <tr key={item.id} className="border-b border-border hover:bg-secondary/50 transition-colors duration-150">
                    <td className="px-6 py-4 font-medium text-foreground">{item.name}</td>
                    <td className="px-6 py-4 text-sm text-foreground">{getCategoryLabel(item.category)}</td>
                    <td className="px-6 py-4">
                      <label className="flex items-center gap-2 text-sm text-foreground">
                        <input
                          type="checkbox"
                          checked={item.showInQr}
                          onChange={(e) => handleItemUpdate(item.id, { showInQr: e.target.checked })}
                        />
                        Publicado
                      </label>
                    </td>
                    <td className="px-6 py-4">
                      <label className="flex items-center gap-2 text-sm text-foreground">
                        <input
                          type="checkbox"
                          checked={item.availableToday}
                          onChange={(e) => handleItemUpdate(item.id, { availableToday: e.target.checked })}
                        />
                        Activo hoy
                      </label>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {item.showInQr && item.availableToday && item.inStock ? (
                        <span className="px-3 py-1 rounded-full bg-green-50 text-green-700">Visible</span>
                      ) : (
                        <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-600">Oculto</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && selectedItem && (
        <EditItemModal
          item={selectedItem}
          menuPricing={menuPricing}
          onSave={handleSaveItem}
          onClose={() => setIsModalOpen(false)}
        />
      )}

      {isAddModalOpen && (
        <AddItemModal
          menuPricing={menuPricing}
          onSave={handleCreateItem}
          onClose={() => setIsAddModalOpen(false)}
        />
      )}
    </div>
  );
}
