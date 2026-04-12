import { X, CheckCircle2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { MenuItem } from '@/types/menu';
import { TableStatusType } from './TableStatus';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  status: 'pending' | 'preparing' | 'ready';
}

interface DraftOrderItem {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
}

type WaiterMenuFilter = 'all' | 'Appetizer' | 'Main' | 'Drink' | 'carta';

const categoryLabel: Record<MenuItem['category'], string> = {
  Appetizer: 'Entrada',
  Main: 'Fondo',
  Drink: 'Bebida',
  Dessert: 'Postre',
};

const categoryOrder: Record<MenuItem['category'], number> = {
  Appetizer: 1,
  Main: 2,
  Drink: 3,
  Dessert: 4,
};

interface TableDetailsModalProps {
  tableNumber: number;
  status: TableStatusType;
  guests: number;
  orderedTime: string;
  orders: OrderItem[];
  menuItems?: MenuItem[];
  customerNotes?: string;
  onClose: () => void;
  onStatusChange?: (newStatus: TableStatusType) => void;
  onConfirmOrder?: (items: DraftOrderItem[]) => void;
  onCustomerInfoChange?: (data: { customerNotes: string }) => void;
}

export default function TableDetailsModal({
  tableNumber,
  status,
  guests,
  orderedTime,
  orders,
  menuItems = [],
  customerNotes = '',
  onClose,
  onStatusChange,
  onConfirmOrder,
  onCustomerInfoChange,
}: TableDetailsModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState<WaiterMenuFilter>('all');
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [clientNotes, setClientNotes] = useState(customerNotes);

  useEffect(() => {
    setClientNotes(customerNotes);
  }, [customerNotes, tableNumber]);

  const handleClose = () => {
    onCustomerInfoChange?.({
      customerNotes: clientNotes,
    });
    onClose();
  };

  const availableMenu = useMemo(() => {
    const inStock = menuItems.filter((item) => item.inStock);

    if (activeFilter === 'carta') {
      return inStock
        .filter((item) => item.showInCarta)
        .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category]);
    }

    const daily = inStock
      .filter((item) => item.availableToday)
      .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category]);

    if (activeFilter === 'Appetizer') {
      return daily.filter((item) => item.category === 'Appetizer');
    }

    if (activeFilter === 'Main') {
      return daily.filter((item) => item.category === 'Main');
    }

    if (activeFilter === 'Drink') {
      return daily.filter((item) => item.category === 'Drink');
    }

    return daily;
  }, [activeFilter, menuItems]);

  const filteredMenu = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();
    if (!normalizedSearch) {
      return availableMenu;
    }

    return availableMenu.filter((item) => item.name.toLowerCase().includes(normalizedSearch));
  }, [availableMenu, searchTerm]);

  const selectedMenu = useMemo(() => {
    return menuItems
      .filter((item) => item.inStock)
      .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category]);
  }, [menuItems]);

  const draftItems = useMemo(() => {
    return selectedMenu
      .map((item) => ({
        itemId: item.id,
        name: item.name,
        quantity: selectedQuantities[item.id] || 0,
        price: item.price,
      }))
      .filter((item) => item.quantity > 0);
  }, [selectedMenu, selectedQuantities]);

  const draftTotal = draftItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currentTotal = orders.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getOrderStatusLabel = (value: OrderItem['status']) => {
    const labels: Record<OrderItem['status'], string> = {
      pending: 'Pendiente',
      preparing: 'Preparando',
      ready: 'Listo',
    };
    return labels[value];
  };

  const increaseQty = (itemId: string) => {
    setSelectedQuantities((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));
  };

  const decreaseQty = (itemId: string) => {
    setSelectedQuantities((prev) => ({
      ...prev,
      [itemId]: Math.max(0, (prev[itemId] || 0) - 1),
    }));
  };

  const handleSendToKitchen = () => {
    if (draftItems.length === 0) {
      return;
    }

    onCustomerInfoChange?.({
      customerNotes: clientNotes,
    });
    onConfirmOrder?.(draftItems);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-lg shadow-xl max-w-5xl w-full mx-4 max-h-[92vh] overflow-y-auto animate-slideInUp">
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-white z-10">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Mesa {tableNumber}</h2>
            <p className="text-sm text-muted-foreground mt-1">Selecciona el pedido y confirma antes de enviar a cocina.</p>
          </div>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors duration-200"
          >
            <X size={24} className="text-foreground" />
          </button>
        </div>

          <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <section className="xl:col-span-2 border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-lg font-bold text-foreground">Menu para tomar pedido</h3>
                <span className="text-xs text-muted-foreground">Solo items disponibles hoy</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-3">
                <button
                  onClick={() => setActiveFilter('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    activeFilter === 'all'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-white text-foreground border-border hover:bg-secondary'
                  }`}
                >
                  Todos
                </button>
                <button
                  onClick={() => setActiveFilter('Appetizer')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    activeFilter === 'Appetizer'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-white text-foreground border-border hover:bg-secondary'
                  }`}
                >
                  Entrada
                </button>
                <button
                  onClick={() => setActiveFilter('Main')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    activeFilter === 'Main'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-white text-foreground border-border hover:bg-secondary'
                  }`}
                >
                  Fondo
                </button>
                <button
                  onClick={() => setActiveFilter('carta')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    activeFilter === 'carta'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-white text-foreground border-border hover:bg-secondary'
                  }`}
                >
                  Carta
                </button>
                <button
                  onClick={() => setActiveFilter('Drink')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    activeFilter === 'Drink'
                      ? 'bg-primary text-primary-foreground border-primary'
                      : 'bg-white text-foreground border-border hover:bg-secondary'
                  }`}
                >
                  Bebidas
                </button>
              </div>

              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar plato..."
                className="w-full px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary mb-4"
              />

              <div className="space-y-5 max-h-[45vh] overflow-auto pr-1">
                {Object.entries(categoryLabel).map(([categoryKey, label]) => {
                  const categoryItems = filteredMenu.filter((item) => item.category === categoryKey);

                  if (categoryItems.length === 0) return null;

                  return (
                    <section key={categoryKey}>
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="text-sm font-bold text-foreground">{label}</h4>
                        <div className="h-px flex-1 bg-border" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {categoryItems.map((item) => {
                          const qty = selectedQuantities[item.id] || 0;

                          return (
                            <article key={item.id} className="border border-border rounded-lg p-3 bg-white">
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div>
                                  <p className="font-semibold text-foreground text-sm">{item.name}</p>
                                  <p className="text-xs text-muted-foreground">Prep {item.prepTime} min</p>
                                </div>
                                <p className="font-bold text-primary text-sm">S/. {item.price.toFixed(2)}</p>
                              </div>

                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => decreaseQty(item.id)}
                                    className="w-7 h-7 rounded border border-border text-sm hover:bg-secondary"
                                  >
                                    -
                                  </button>
                                  <span className="w-7 text-center text-sm font-semibold">{qty}</span>
                                  <button
                                    onClick={() => increaseQty(item.id)}
                                    className="w-7 h-7 rounded border border-border text-sm hover:bg-secondary"
                                  >
                                    +
                                  </button>
                                </div>
                                {qty > 0 && <span className="text-xs text-green-700 font-semibold">Agregado</span>}
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            </section>

            <section className="border border-border rounded-lg p-4 bg-secondary/40">
              <h3 className="text-lg font-bold text-foreground mb-1">Confirmacion de pedido</h3>
              <p className="text-xs text-muted-foreground mb-3">Aqui se ve el resumen de los platos y bebidas que vas agregando antes de enviar.</p>

              {draftItems.length > 0 ? (
                <>
                  <p className="text-sm font-semibold text-foreground mb-2">Platos y bebidas agregados</p>
                  <div className="space-y-2 max-h-56 overflow-auto pr-1 mb-4">
                    {draftItems.map((item) => (
                      <div key={item.itemId} className="flex items-center justify-between text-sm">
                        <span className="text-foreground">{item.quantity}x {item.name}</span>
                        <span className="font-semibold text-foreground">S/. {(item.quantity * item.price).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-border pt-3 mb-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-foreground">Total nuevo pedido</span>
                      <span className="text-xl font-bold text-primary">S/. {draftTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mb-4 space-y-2 rounded-lg border border-border bg-white p-3">
                    <p className="text-sm font-semibold text-foreground">Descripcion del pedido</p>

                    <textarea
                      name="clientNotes"
                      value={clientNotes}
                      onChange={(e) => setClientNotes(e.target.value)}
                      placeholder="Ej: sin cebolla, poco picante, cumpleanos, alergia al maní, le gusta bien cocido..."
                      className="w-full min-h-24 px-4 py-3 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  {!showConfirmation ? (
                    <button
                      onClick={() => setShowConfirmation(true)}
                      className="w-full px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
                    >
                      Revisar y confirmar envio
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <div className="p-3 rounded-lg bg-orange-50 border border-orange-200 text-xs text-orange-800">
                        Verifica cantidades y productos. Al enviar, el pedido pasa a cocina.
                      </div>
                      <button
                        onClick={handleSendToKitchen}
                        className="w-full px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={16} /> Confirmar y enviar a cocina
                      </button>
                      <button
                        onClick={() => setShowConfirmation(false)}
                        className="w-full px-4 py-2 rounded-lg border border-border text-sm font-semibold text-foreground hover:bg-secondary"
                      >
                        Volver a editar
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <div className="p-4 rounded-lg border border-dashed border-border text-sm text-muted-foreground">
                  Selecciona productos del menu para armar el pedido de la mesa.
                </div>
              )}
            </section>
          </div>

          <div className="flex justify-end pt-2">
            <button
              onClick={handleClose}
              className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-secondary transition-colors duration-200 font-medium"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}