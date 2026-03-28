import { AlertCircle, CheckCircle2, Clock3, Search, ShoppingCart, Soup, UtensilsCrossed, Wine } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useRoute } from 'wouter';
import { initialMenuItems } from '@/data/menuItems';
import { MenuItem } from '@/types/menu';

type PublicFilter = 'all' | 'food' | 'drink' | 'carta' | 'tracking';
type OrderStatus = 'received' | 'preparing' | 'ready' | 'delivered';

interface MenuPricingConfig {
  menuCompleto: number;
  entradaSolo: number;
  fondoSolo: number;
}

interface PublicOrderItem {
  itemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

interface PublicOrder {
  code: string;
  tableCode: string;
  createdAt: number;
  items: PublicOrderItem[];
}

const STORAGE_KEY = 'gastroflow-public-orders';
const MENU_PRICING_KEY = 'gastroflow-menu-pricing';

const defaultMenuPricing: MenuPricingConfig = {
  menuCompleto: 12,
  entradaSolo: 5,
  fondoSolo: 9,
};

const categoryOrder = {
  Appetizer: 1,
  Main: 2,
  Drink: 3,
  Dessert: 4,
} as const;

const categoryLabel = {
  Appetizer: 'Entrada',
  Main: 'Fondo',
  Drink: 'Bebida',
  Dessert: 'Postre',
} as const;

const statusLabel: Record<OrderStatus, string> = {
  received: 'Pedido recibido',
  preparing: 'En preparacion',
  ready: 'Listo para recoger',
  delivered: 'Entregado',
};

const statusClass: Record<OrderStatus, string> = {
  received: 'bg-blue-100 text-blue-700',
  preparing: 'bg-orange-100 text-orange-700',
  ready: 'bg-green-100 text-green-700',
  delivered: 'bg-gray-200 text-gray-700',
};

const isFood = (item: MenuItem) => item.category !== 'Drink';

const getOrderStatus = (createdAt: number): OrderStatus => {
  const elapsedSeconds = Math.floor((Date.now() - createdAt) / 1000);

  if (elapsedSeconds < 45) return 'received';
  if (elapsedSeconds < 120) return 'preparing';
  if (elapsedSeconds < 210) return 'ready';
  return 'delivered';
};

const generateOrderCode = () => {
  const random = Math.random().toString(36).slice(2, 6).toUpperCase();
  const time = Date.now().toString(36).slice(-4).toUpperCase();
  return `PED-${time}${random}`;
};

export default function PublicQrMenu() {
  const [matched, params] = useRoute<{ tableCode: string }>('/menu/:tableCode');
  const tableCode = matched ? decodeURIComponent(params.tableCode) : 'MESA';
  const [activeFilter, setActiveFilter] = useState<PublicFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({});
  const [orders, setOrders] = useState<PublicOrder[]>([]);
  const [trackingCodeInput, setTrackingCodeInput] = useState('');
  const [createdOrderCode, setCreatedOrderCode] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [lastCreatedOrder, setLastCreatedOrder] = useState<PublicOrder | null>(null);
  const [tick, setTick] = useState(0);
  const [menuPricing, setMenuPricing] = useState<MenuPricingConfig>(defaultMenuPricing);

  useEffect(() => {
    const rawOrders = localStorage.getItem(STORAGE_KEY);
    if (!rawOrders) {
      return;
    }

    try {
      const parsed = JSON.parse(rawOrders) as PublicOrder[];
      setOrders(parsed);
    } catch {
      setOrders([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    const rawPricing = localStorage.getItem(MENU_PRICING_KEY);
    if (!rawPricing) {
      return;
    }

    try {
      const parsed = JSON.parse(rawPricing) as MenuPricingConfig;
      setMenuPricing({
        menuCompleto: Number(parsed.menuCompleto) || defaultMenuPricing.menuCompleto,
        entradaSolo: Number(parsed.entradaSolo) || defaultMenuPricing.entradaSolo,
        fondoSolo: Number(parsed.fondoSolo) || defaultMenuPricing.fondoSolo,
      });
    } catch {
      setMenuPricing(defaultMenuPricing);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick((value) => value + 1);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const menuOfTheDay = useMemo(() => {
    return initialMenuItems
      .filter((item) => item.showInQr && item.availableToday)
      .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category]);
  }, []);

  const cartaMenu = useMemo(() => {
    return initialMenuItems
      .filter((item) => item.showInCarta)
      .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category]);
  }, []);

  const activeSourceMenu = useMemo(() => {
    return activeFilter === 'carta' ? cartaMenu : menuOfTheDay;
  }, [activeFilter, cartaMenu, menuOfTheDay]);

  const computeNonCartaSubtotal = (entries: Array<{ item: MenuItem; quantity: number }>) => {
    const appetizerQty = entries
      .filter((entry) => entry.item.category === 'Appetizer')
      .reduce((sum, entry) => sum + entry.quantity, 0);

    const mainQty = entries
      .filter((entry) => entry.item.category === 'Main')
      .reduce((sum, entry) => sum + entry.quantity, 0);

    const comboQty = Math.min(appetizerQty, mainQty);
    const remainingAppetizer = appetizerQty - comboQty;
    const remainingMain = mainQty - comboQty;

    const othersTotal = entries
      .filter((entry) => entry.item.category !== 'Appetizer' && entry.item.category !== 'Main')
      .reduce((sum, entry) => sum + menuPricing.menuCompleto * entry.quantity, 0);

    return (
      comboQty * menuPricing.menuCompleto +
      remainingAppetizer * menuPricing.entradaSolo +
      remainingMain * menuPricing.fondoSolo +
      othersTotal
    );
  };

  const buildOrderItemsWithPricingRule = (entries: Array<{ item: MenuItem; quantity: number }>): PublicOrderItem[] => {
    if (activeFilter === 'carta') {
      return entries.map((entry) => ({
        itemId: entry.item.id,
        name: entry.item.name,
        quantity: entry.quantity,
        unitPrice: entry.item.price,
      }));
    }

    const appetizerEntries = entries
      .filter((entry) => entry.item.category === 'Appetizer')
      .map((entry) => ({ ...entry }));

    const mainEntries = entries
      .filter((entry) => entry.item.category === 'Main')
      .map((entry) => ({ ...entry }));

    const otherEntries = entries.filter(
      (entry) => entry.item.category !== 'Appetizer' && entry.item.category !== 'Main'
    );

    const totalAppetizer = appetizerEntries.reduce((sum, entry) => sum + entry.quantity, 0);
    const totalMain = mainEntries.reduce((sum, entry) => sum + entry.quantity, 0);
    const comboQty = Math.min(totalAppetizer, totalMain);

    const result: PublicOrderItem[] = [];

    if (comboQty > 0) {
      result.push({
        itemId: `combo-${Date.now()}`,
        name: 'Menu (Entrada + Fondo)',
        quantity: comboQty,
        unitPrice: menuPricing.menuCompleto,
      });
    }

    let combosLeftForAppetizer = comboQty;
    appetizerEntries.forEach((entry) => {
      const usedInCombo = Math.min(entry.quantity, combosLeftForAppetizer);
      const remaining = entry.quantity - usedInCombo;
      combosLeftForAppetizer -= usedInCombo;

      if (remaining > 0) {
        result.push({
          itemId: entry.item.id,
          name: entry.item.name,
          quantity: remaining,
          unitPrice: menuPricing.entradaSolo,
        });
      }
    });

    let combosLeftForMain = comboQty;
    mainEntries.forEach((entry) => {
      const usedInCombo = Math.min(entry.quantity, combosLeftForMain);
      const remaining = entry.quantity - usedInCombo;
      combosLeftForMain -= usedInCombo;

      if (remaining > 0) {
        result.push({
          itemId: entry.item.id,
          name: entry.item.name,
          quantity: remaining,
          unitPrice: menuPricing.fondoSolo,
        });
      }
    });

    otherEntries.forEach((entry) => {
      result.push({
        itemId: entry.item.id,
        name: entry.item.name,
        quantity: entry.quantity,
        unitPrice: menuPricing.menuCompleto,
      });
    });

    return result;
  };

  const getPublicUnitPrice = (item: MenuItem) => {
    if (activeFilter === 'carta') {
      return item.price;
    }

    if (item.category === 'Appetizer') {
      return menuPricing.entradaSolo;
    }

    if (item.category === 'Main') {
      return menuPricing.fondoSolo;
    }

    return menuPricing.menuCompleto;
  };

  const filteredMenu = useMemo(() => {
    return activeSourceMenu.filter((item) => {
      const byType =
        activeFilter === 'all' ||
        activeFilter === 'carta' ||
        (activeFilter === 'food' && isFood(item)) ||
        (activeFilter === 'drink' && item.category === 'Drink');
      const bySearch =
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        categoryLabel[item.category].toLowerCase().includes(searchTerm.toLowerCase());

      return byType && bySearch;
    });
  }, [activeFilter, activeSourceMenu, searchTerm]);

  const selectedItems = useMemo(() => {
    const selected = activeSourceMenu
      .map((item) => ({ item, quantity: selectedQuantities[item.id] || 0 }))
      .filter((entry) => entry.quantity > 0);

    return selected;
  }, [activeSourceMenu, selectedQuantities]);

  const orderSubtotal =
    activeFilter === 'carta'
      ? selectedItems.reduce((sum, entry) => sum + entry.item.price * entry.quantity, 0)
      : computeNonCartaSubtotal(selectedItems);

  const trackedOrder = useMemo(() => {
    if (!trackingCodeInput.trim()) {
      return null;
    }

    return orders.find((order) => order.code === trackingCodeInput.trim().toUpperCase()) || null;
  }, [orders, trackingCodeInput, tick]);

  const inStockCount = activeSourceMenu.filter((item) => item.inStock).length;

  if (showConfirmation && lastCreatedOrder) {
    const totalPrice = lastCreatedOrder.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
    const estimatedTime = 29; // minutos

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-4 md:p-5">
          <div className="max-w-xl w-full bg-white rounded-2xl md:rounded-3xl border border-gray-200 p-5 md:p-8 shadow-lg">
          {/* Checkmark Icon */}
            <div className="flex justify-center mb-4 md:mb-6">
              <div className="w-16 md:w-20 h-16 md:h-20 rounded-full bg-green-500 flex items-center justify-center">
                <CheckCircle2 size={32} className="md:w-12 md:h-12 text-white" />
            </div>
          </div>

          {/* Title and Subtitle */}
            <h1 className="text-2xl md:text-3xl font-bold text-center text-foreground mb-2">¡Confirmado!</h1>
            <p className="text-center text-xs md:text-base text-gray-600 mb-4 md:mb-6">Tu orden fue registrada</p>

          {/* Order Details */}
            <div className="space-y-2 md:space-y-4 mb-4 md:mb-6 pb-4 md:pb-6 border-b border-gray-200">
            <div className="flex justify-between">
                <span className="text-xs md:text-base text-gray-700">Pedido:</span>
                <span className="font-bold text-foreground text-xs md:text-base">{lastCreatedOrder.code}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-xs md:text-base text-gray-700">Hora:</span>
                <span className="font-bold text-foreground text-xs md:text-base">{new Date(lastCreatedOrder.createdAt).toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <div className="flex justify-between">
                <span className="text-xs md:text-base text-gray-700">Tiempo:</span>
                <span className="font-bold text-orange-500 text-xs md:text-base">{estimatedTime} min</span>
            </div>
            <div className="flex justify-between">
                <span className="text-xs md:text-base text-gray-700">Total:</span>
                <span className="font-bold text-lg md:text-xl text-foreground">S/. {totalPrice.toFixed(2)}</span>
            </div>
          </div>

          {/* Order Summary */}
            <div className="mb-4 md:mb-6">
              <h3 className="text-base md:text-lg font-bold text-foreground mb-2 md:mb-3">Pedidos:</h3>
              <div className="space-y-1 md:space-y-2">
              {lastCreatedOrder.items.map((item) => (
                  <div key={item.itemId} className="flex justify-between text-xs md:text-base text-gray-700 gap-2">
                    <span className="flex-1">{item.name} x{item.quantity}</span>
                    <span className="text-foreground flex-shrink-0">S/. {(item.unitPrice * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Info Message */}
          <div className="p-3 md:p-4 rounded-lg bg-blue-50 border border-blue-200 text-blue-800 text-xs md:text-sm mb-4 md:mb-6">
            Tu pedido ha sido enviado a la cocina. Recibirás notificaciones sobre el estado de tu orden.
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={() => setShowConfirmation(false)}
              className="flex-1 px-4 py-2 md:py-3 rounded-lg bg-gray-200 text-foreground font-bold hover:bg-gray-300 transition-colors text-xs md:text-base"
            >
              Seguir Comprando
            </button>
            <button
              onClick={() => {
                setTrackingCodeInput(lastCreatedOrder.code);
                setActiveFilter('tracking');
                setShowConfirmation(false);
              }}
              className="flex-1 px-4 py-2 md:py-3 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition-colors text-xs md:text-base"
            >
              Ver Estado del Pedido
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="w-full mx-auto p-4 md:p-8 md:max-w-3xl md:mx-auto">
        {/* Hero Banner */}
        <div className="relative bg-gradient-to-r from-gray-300 via-gray-300 to-gray-400 rounded-xl md:rounded-3xl overflow-hidden mb-4 md:mb-8 h-36 md:h-56 flex items-center justify-center shadow-lg">
          {/* Background decorative circles */}
          <div className="absolute top-6 right-10 w-10 h-10 md:w-16 md:h-16 rounded-full bg-orange-400 opacity-70"></div>
          <div className="absolute top-16 right-4 w-7 h-7 md:w-12 md:h-12 rounded-full bg-orange-300 opacity-60"></div>
          
          {/* Content */}
          <div className="relative z-10 text-center text-white px-4">
            <h1 className="text-2xl md:text-5xl font-bold mb-1 md:mb-2">Nuestro Menú</h1>
            <p className="text-xs md:text-lg text-white/90">Selecciona tus platos favoritos</p>
          </div>

          {/* Food image placeholder - using emoji or icon */}
          <div className="absolute right-0 bottom-0 text-5xl md:text-8xl opacity-80 pointer-events-none">🍽️</div>
        </div>

        <header className="bg-white rounded-xl md:rounded-2xl border border-border p-4 md:p-6 shadow-sm-soft mb-4 md:mb-6">

          <div className="grid grid-cols-3 gap-2 md:gap-3 mb-4 md:mb-5">
            <div className="p-1.5 md:p-3 rounded-lg border border-gray-200 bg-gray-50">
              <p className="text-[8px] md:text-xs text-muted-foreground">Mesa</p>
              <p className="font-semibold text-foreground text-xs md:text-sm">{tableCode}</p>
            </div>
            <div className="p-1.5 md:p-3 rounded-lg border border-gray-200 bg-gray-50">
              <p className="text-[8px] md:text-xs text-muted-foreground">Items</p>
              <p className="font-semibold text-foreground text-xs md:text-sm">{menuOfTheDay.length}</p>
            </div>
            <div className="p-1.5 md:p-3 rounded-lg border border-gray-200 bg-gray-50">
              <p className="text-[8px] md:text-xs text-muted-foreground">Stock</p>
              <p className="font-semibold text-foreground text-xs md:text-sm">{inStockCount}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 md:gap-2">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-2 md:px-4 py-1 md:py-2 rounded-lg text-xs md:text-sm font-semibold border transition-all whitespace-nowrap ${
                activeFilter === 'all'
                  ? 'bg-green-500 text-white border-green-500'
                  : 'bg-white text-foreground border-gray-300 hover:border-gray-400'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setActiveFilter('food')}
              className={`px-2 md:px-4 py-1 md:py-2 rounded-lg text-xs md:text-sm font-medium border flex items-center gap-0.5 transition-all whitespace-nowrap ${
                activeFilter === 'food'
                  ? 'bg-foreground text-white border-foreground'
                  : 'bg-white text-foreground border-gray-300 hover:border-gray-400'
              }`}
            >
              <Soup size={14} className="md:w-4 md:h-4" /> Comida
            </button>
            <button
              onClick={() => setActiveFilter('drink')}
              className={`px-2 md:px-4 py-1 md:py-2 rounded-lg text-xs md:text-sm font-medium border flex items-center gap-0.5 transition-all whitespace-nowrap ${
                activeFilter === 'drink'
                  ? 'bg-foreground text-white border-foreground'
                  : 'bg-white text-foreground border-gray-300 hover:border-gray-400'
              }`}
            >
              <Wine size={14} className="md:w-4 md:h-4" /> Bebida
            </button>
            <button
              onClick={() => setActiveFilter('carta')}
              className={`px-2 md:px-4 py-1 md:py-2 rounded-lg text-xs md:text-sm font-medium border transition-all whitespace-nowrap ${
                activeFilter === 'carta'
                  ? 'bg-foreground text-white border-foreground'
                  : 'bg-white text-foreground border-gray-300 hover:border-gray-400'
              }`}
            >
              Carta
            </button>
            <button
              onClick={() => setActiveFilter('tracking')}
              className={`px-2 md:px-4 py-1 md:py-2 rounded-lg text-xs md:text-sm font-medium border flex items-center gap-0.5 transition-all whitespace-nowrap ${
                activeFilter === 'tracking'
                  ? 'bg-foreground text-white border-foreground'
                  : 'bg-white text-foreground border-gray-300 hover:border-gray-400'
              }`}
            >
              <Clock3 size={14} className="md:w-4 md:h-4" /> Seguimiento
            </button>
          </div>
        </header>

        {activeFilter !== 'tracking' && (
          <main>
            <div className="relative mb-4 md:mb-6">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar plato..."
                className="w-full pl-8 pr-3 py-1.5 md:py-2 text-xs md:text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {filteredMenu.length > 0 ? (
              <div className="space-y-6 md:space-y-8 mb-6">
                {Object.values(categoryLabel).map((category) => {
                  const categoryKey = Object.entries(categoryLabel).find(([_, v]) => v === category)?.[0] as MenuItem['category'] | undefined;
                  const itemsInCategory = filteredMenu.filter((item) => item.category === categoryKey);
                  
                  if (itemsInCategory.length === 0) return null;

                  return (
                    <section key={category}>
                      <div className="flex items-center gap-2 mb-2 md:mb-4">
                        <h2 className="text-base md:text-2xl font-bold text-foreground">{category}</h2>
                        <div className="flex-1 h-px bg-gradient-to-r from-orange-400 to-transparent"></div>
                      </div>

                      <div className="grid grid-cols-2 gap-2 md:gap-5">
                        {itemsInCategory.map((item) => {
                          const quantity = selectedQuantities[item.id] || 0;
                          return (
                            <article key={item.id} className="bg-white rounded-lg md:rounded-2xl border border-gray-200 shadow-sm-soft overflow-hidden hover:shadow-md transition-shadow">
                              <img src={item.image} alt={item.name} className="h-24 md:h-40 w-full object-cover" />
                              <div className="p-2 md:p-4">
                                <div className="flex items-start justify-between gap-2 mb-1 md:mb-3">
                                  <div className="min-w-0">
                                    <h3 className="font-bold text-foreground text-xs md:text-base line-clamp-2">{item.name}</h3>
                                    <p className="text-[8px] md:text-xs text-gray-500">{categoryLabel[item.category]}</p>
                                  </div>
                                  <p className="font-bold text-orange-500 text-xs md:text-base flex-shrink-0">
                                    {activeFilter === 'carta'
                                      ? `S/. ${item.price.toFixed(2)}`
                                      : `S/. ${getPublicUnitPrice(item).toFixed(2)}`}
                                  </p>
                                </div>

                                <div className="mb-2 md:mb-3">
                                  {item.inStock ? (
                                    <span className="inline-flex items-center gap-0.5 text-[7px] md:text-xs px-2 py-0.5 md:py-1 rounded-full bg-green-100 text-green-700 font-medium">
                                      <CheckCircle2 size={10} /> Stock
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-0.5 text-[7px] md:text-xs px-2 py-0.5 md:py-1 rounded-full bg-red-100 text-red-700 font-medium">
                                      <AlertCircle size={10} /> No disponible
                                    </span>
                                  )}
                                </div>

                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-1 md:gap-2">
                                    <button
                                      onClick={() =>
                                        setSelectedQuantities((prev) => ({
                                          ...prev,
                                          [item.id]: Math.max(0, (prev[item.id] || 0) - 1),
                                        }))
                                      }
                                      className="w-6 md:w-8 h-6 md:h-8 rounded border border-gray-300 text-foreground hover:bg-gray-50 text-xs"
                                    >
                                      -
                                    </button>
                                    <span className="w-6 md:w-8 text-center font-medium text-foreground text-xs">{quantity}</span>
                                    <button
                                      onClick={() =>
                                        item.inStock &&
                                        setSelectedQuantities((prev) => ({
                                          ...prev,
                                          [item.id]: (prev[item.id] || 0) + 1,
                                        }))
                                      }
                                      className="w-6 md:w-8 h-6 md:h-8 rounded border border-gray-300 text-foreground disabled:opacity-50 hover:bg-gray-50 text-xs"
                                      disabled={!item.inStock}
                                    >
                                      +
                                    </button>
                                  </div>
                                  <span className="text-[7px] md:text-xs text-gray-500 font-medium">{item.prepTime}m</span>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="bg-white rounded-xl md:rounded-2xl border border-gray-200 p-4 md:p-5 text-xs md:text-sm text-muted-foreground">
                No hay items para este filtro.
              </div>
            )}

            <section className={`bg-white rounded-lg md:rounded-2xl border border-gray-200 p-3 md:p-5 shadow-sm-soft transition-all ${selectedItems.length > 0 ? 'sticky bottom-0 rounded-t-lg md:rounded-t-2xl border-b-0 shadow-lg' : ''}`}>
              <div className="flex items-center gap-2 mb-3 md:mb-4">
                <ShoppingCart size={16} className="text-green-500" />
                <h3 className="font-bold text-foreground text-sm md:text-base">Tu pedido</h3>
              </div>

              {selectedItems.length > 0 ? (
                <>
                  <div className="space-y-1 md:space-y-2 mb-3 md:mb-4 pb-3 md:pb-4 border-b border-gray-200 max-h-24 md:max-h-32 overflow-y-auto">
                    {selectedItems.map((entry) => (
                      <div key={entry.item.id} className="flex items-center justify-between text-xs md:text-sm">
                        <span className="text-foreground">{entry.quantity}x {entry.item.name}</span>
                        <span className="font-medium text-foreground">S/. {(getPublicUnitPrice(entry.item) * entry.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mb-3 md:mb-4">
                    <span className="font-bold text-foreground text-sm">Total</span>
                    <span className="text-lg md:text-xl font-bold text-foreground">S/. {orderSubtotal.toFixed(2)}</span>
                  </div>

                  <button
                    onClick={() => {
                      const orderItems: PublicOrderItem[] = buildOrderItemsWithPricingRule(selectedItems);

                      const code = generateOrderCode();
                      const newOrder: PublicOrder = {
                        code,
                        tableCode,
                        createdAt: Date.now(),
                        items: orderItems,
                      };

                      setOrders((prev) => [newOrder, ...prev]);
                      setSelectedQuantities({});
                      setCreatedOrderCode(code);
                      setLastCreatedOrder(newOrder);
                      setShowConfirmation(true);
                    }}
                    className="w-full px-4 py-1.5 md:py-2 rounded-lg bg-orange-500 text-white font-bold hover:bg-orange-600 transition-colors text-sm md:text-base"
                  >
                    Hacer pedido
                  </button>
                </>
              ) : (
                <p className="text-xs md:text-sm text-muted-foreground">Selecciona productos para realizar tu pedido.</p>
              )}
            </section>
          </main>
        )}

        {activeFilter === 'tracking' && (
          <div>
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 md:gap-0 mb-6 md:mb-8">
              <div>
                <h1 className="text-2xl md:text-3xl font-bold text-foreground">Seguimiento</h1>
                {trackedOrder && <p className="text-xs md:text-base text-gray-600 mt-1">Pedido #{trackedOrder.code}</p>}
              </div>
              <button
                onClick={() => setActiveFilter('all')}
                className="w-full md:w-auto px-4 py-2 rounded-lg bg-gray-200 text-foreground font-medium hover:bg-gray-300 transition-colors text-sm"
              >
                Volver
              </button>
            </div>

            {trackedOrder ? (
              <div className="space-y-6">
                {/* Timeline de Estados */}
                <div className="bg-white rounded-xl md:rounded-2xl border border-gray-200 p-4 md:p-6 shadow-sm-soft">
                  <div className="space-y-6">
                    {[
                      { status: 'received', label: 'Confirmado', icon: CheckCircle2 },
                      { status: 'preparing', label: 'Preparando', icon: Clock3 },
                      { status: 'ready', label: 'Listo', icon: UtensilsCrossed },
                      { status: 'delivered', label: 'Entregado', icon: CheckCircle2 }
                    ].map((step, index, array) => {
                      const currentStatus = getOrderStatus(trackedOrder.createdAt);
                      const statusOrder = { received: 0, preparing: 1, ready: 2, delivered: 3 };
                      const isCompleted = statusOrder[currentStatus] >= statusOrder[step.status as OrderStatus];
                      const isCurrent = currentStatus === step.status;
                      const IconComponent = step.icon;

                      return (
                        <div key={step.status}>
                          <div className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className={`w-8 md:w-10 h-8 md:h-10 rounded-full flex items-center justify-center ${
                                isCompleted ? 'bg-green-500' : isCurrent ? 'bg-green-400' : 'bg-gray-300'
                              }`}>
                                <IconComponent size={16} className={`md:w-5 md:h-5 ${isCompleted || isCurrent ? 'text-white' : 'text-gray-500'}`} />
                              </div>
                              {index < array.length - 1 && (
                                <div className={`w-1 h-16 ${isCompleted ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                              )}
                            </div>
                            <div className="flex-1 pt-1">
                              <p className={`font-bold text-sm md:text-lg ${isCompleted ? 'text-foreground' : 'text-gray-600'}`}>{step.label}</p>
                              {isCurrent && <p className="text-orange-500 text-sm font-medium">En progreso...</p>}
                              {isCompleted && !isCurrent && <p className="text-green-600 text-sm font-medium">✓ Completado</p>}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Estado Actual y Progreso */}
                <div className="bg-white rounded-xl md:rounded-2xl border border-gray-200 p-4 md:p-6 shadow-sm-soft">
                  <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-2 md:gap-0 mb-4">
                    <span className="text-xs md:text-base text-gray-700 font-medium">Estado:</span>
                    <span className="text-lg md:text-2xl font-bold text-orange-500">{statusLabel[getOrderStatus(trackedOrder.createdAt)]}</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs md:text-base text-gray-700">Transcurrido:</span>
                      <span className="font-bold text-foreground text-xs md:text-base">
                        {Math.floor((Date.now() - trackedOrder.createdAt) / 60000)}:{String((Math.floor((Date.now() - trackedOrder.createdAt) / 1000) % 60)).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs md:text-base text-gray-700">Estimado:</span>
                      <span className="font-bold text-foreground text-xs md:text-base">24 min</span>
                    </div>
                    <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-orange-500 transition-all duration-500"
                        style={{ width: `${Math.min(100, ((Date.now() - trackedOrder.createdAt) / (24 * 60 * 1000)) * 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Detalles del Pedido */}
                <div className="bg-white rounded-xl md:rounded-2xl border border-gray-200 p-4 md:p-6 shadow-sm-soft">
                  <h3 className="text-lg md:text-xl font-bold text-foreground mb-4">Detalles</h3>
                  <div className="space-y-2 md:space-y-3 pb-3 md:pb-4 border-b border-gray-200 mb-3 md:mb-4">
                    {trackedOrder.items.map((item) => (
                      <div key={item.itemId} className="flex items-center justify-between gap-2">
                        <span className="text-xs md:text-base text-gray-700 flex-1">{item.name} x{item.quantity}</span>
                        <span className="font-medium text-foreground text-xs md:text-base flex-shrink-0">S/. {(item.unitPrice * item.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-base md:text-lg font-bold text-foreground">Total:</span>
                    <span className="text-xl md:text-2xl font-bold text-orange-500">S/. {trackedOrder.items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0).toFixed(2)}</span>
                  </div>
                </div>

                {/* Banner si está entregado */}
                {getOrderStatus(trackedOrder.createdAt) === 'delivered' && (
                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl md:rounded-2xl border border-green-200 p-5 md:p-8 text-center shadow-sm-soft">
                    <div className="flex justify-center mb-3 md:mb-4">
                      <div className="w-12 md:w-16 h-12 md:h-16 rounded-full bg-green-500 flex items-center justify-center">
                        <CheckCircle2 size={28} className="md:w-10 md:h-10 text-white" />
                      </div>
                    </div>
                    <h3 className="text-lg md:text-2xl font-bold text-green-700 mb-2">¡Entregado!</h3>
                    <p className="text-xs md:text-base text-green-600 mb-4 md:mb-6">Gracias por tu compra.</p>
                    <button
                      onClick={() => {
                        setSelectedQuantities({});
                        setActiveFilter('all');
                      }}
                      className="w-full px-6 py-2 md:py-3 rounded-lg bg-green-500 text-white font-bold hover:bg-green-600 transition-colors text-sm md:text-base"
                    >
                      Hacer Otro Pedido
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center">
                <div className="flex gap-2 mb-6">
                  <input
                    type="text"
                    value={trackingCodeInput}
                    onChange={(e) => setTrackingCodeInput(e.target.value.toUpperCase())}
                      placeholder="Ingrese el código"
                      className="flex-1 px-3 py-2 md:py-3 border border-gray-300 rounded-lg bg-white text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    autoFocus
                  />
                </div>
                  <p className="text-xs md:text-base text-gray-600">Ingresa tu código de pedido</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
