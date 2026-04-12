import { CheckCircle2, Clock, ChefHat, AlertCircle, Filter, Search, PlusCircle, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';

type KitchenOrderStatus = 'incoming' | 'in_progress' | 'ready' | 'delivered';
type OrderPriority = 'normal' | 'urgent';

interface KitchenOrderItem {
  id: string;
  name: string;
  quantity: number;
}

interface KitchenOrder {
  id: string;
  tableNumber: number;
  items: KitchenOrderItem[];
  customerNotes: string;
  elapsedSeconds: number;
  targetSeconds: number;
  status: KitchenOrderStatus;
  priority: OrderPriority;
  createdAt: string;
}

const statusStepOrder: KitchenOrderStatus[] = ['incoming', 'in_progress', 'ready', 'delivered'];

const statusLabel: Record<KitchenOrderStatus, string> = {
  incoming: 'Entrante',
  in_progress: 'En Proceso',
  ready: 'Listo',
  delivered: 'Entregado',
};

const statusCardClass: Record<KitchenOrderStatus, string> = {
  incoming: 'bg-yellow-50 border-yellow-200',
  in_progress: 'bg-blue-50 border-blue-200',
  ready: 'bg-green-50 border-green-200',
  delivered: 'bg-gray-50 border-gray-200',
};

const initialOrders: KitchenOrder[] = [
  {
    id: 'kds-1',
    tableNumber: 5,
    items: [
      { id: '1', name: 'Lomo Saltado', quantity: 2 },
      { id: '2', name: 'Arroz Blanco', quantity: 2 },
    ],
    customerNotes: 'Sin cebolla y con ají aparte.',
    elapsedSeconds: 0,
    targetSeconds: 600,
    status: 'incoming',
    priority: 'normal',
    createdAt: '16:20',
  },
  {
    id: 'kds-2',
    tableNumber: 8,
    items: [{ id: '1', name: 'Ceviche', quantity: 2 }],
    customerNotes: 'Cliente con alergia al marisco; validar ingredientes.',
    elapsedSeconds: 210,
    targetSeconds: 480,
    status: 'in_progress',
    priority: 'urgent',
    createdAt: '16:17',
  },
  {
    id: 'kds-3',
    tableNumber: 2,
    items: [{ id: '1', name: 'Aji de Gallina', quantity: 3 }],
    customerNotes: '',
    elapsedSeconds: 540,
    targetSeconds: 900,
    status: 'in_progress',
    priority: 'normal',
    createdAt: '16:10',
  },
  {
    id: 'kds-4',
    tableNumber: 11,
    items: [{ id: '1', name: 'Inca Kola', quantity: 2 }],
    customerNotes: 'Cumpleanos, preferencia por presentacion especial.',
    elapsedSeconds: 360,
    targetSeconds: 360,
    status: 'ready',
    priority: 'normal',
    createdAt: '16:05',
  },
];

export default function ChefKDSView() {
  const [orders, setOrders] = useState<KitchenOrder[]>(initialOrders);
  const [selectedIncomingOrderId, setSelectedIncomingOrderId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<KitchenOrderStatus | 'all'>('all');
  const [priorityFilter, setPriorityFilter] = useState<OrderPriority | 'all'>('all');

  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => {
          if (order.status === 'in_progress') {
            const nextElapsed = order.elapsedSeconds + 1;
            const shouldBeReady = nextElapsed >= order.targetSeconds;
            return {
              ...order,
              elapsedSeconds: nextElapsed,
              status: shouldBeReady ? 'ready' : 'in_progress',
            };
          }

          if (order.status === 'ready') {
            return {
              ...order,
              elapsedSeconds: Math.min(order.targetSeconds, order.elapsedSeconds + 1),
            };
          }

          return order;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const getRemainingSeconds = (order: KitchenOrder) => {
    return Math.max(0, order.targetSeconds - order.elapsedSeconds);
  };

  const getProgressPercent = (order: KitchenOrder) => {
    return Math.min(100, Math.round((order.elapsedSeconds / order.targetSeconds) * 100));
  };

  const getOrderSummary = (order: KitchenOrder) => {
    const totalItems = order.items.reduce((sum, item) => sum + item.quantity, 0);
    return `${totalItems} item(s) • ${order.items.length} plato(s)`;
  };

  const moveToNextStatus = (orderId: string) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status:
                statusStepOrder[Math.min(statusStepOrder.indexOf(order.status) + 1, statusStepOrder.length - 1)],
              elapsedSeconds:
                order.status === 'incoming' ? Math.max(order.elapsedSeconds, 1) : order.elapsedSeconds,
            }
          : order
      )
    );
  };

  const handleTakeIncomingOrder = (orderId: string) => {
    setSelectedIncomingOrderId(orderId);
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: 'in_progress',
              elapsedSeconds: Math.max(order.elapsedSeconds, 1),
            }
          : order
      )
    );
  };

  const handleAddIncomingDemoOrder = () => {
    const nextTable = 20 + orders.length;
    const nextOrder: KitchenOrder = {
      id: `kds-${Date.now()}`,
      tableNumber: nextTable,
      items: [
        { id: 'n1', name: 'Pollo a la Brasa', quantity: 1 },
        { id: 'n2', name: 'Papas Fritas', quantity: 1 },
      ],
      customerNotes: Math.random() > 0.5 ? 'Poco picante y sin cebolla.' : '',
      elapsedSeconds: 0,
      targetSeconds: 720,
      status: 'incoming',
      priority: Math.random() > 0.5 ? 'urgent' : 'normal',
      createdAt: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
    };

    setOrders((prevOrders) => [nextOrder, ...prevOrders]);
  };

  const filteredOrders = orders.filter((order) => {
    const searchBase = `${order.tableNumber} ${order.items.map((item) => item.name).join(' ')} ${order.customerNotes}`.toLowerCase();
    const matchesSearch = searchBase.includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || order.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const incomingOrders = filteredOrders.filter((o) => o.status === 'incoming');
  const inProgressOrders = filteredOrders.filter((o) => o.status === 'in_progress');
  const readyOrders = filteredOrders.filter((o) => o.status === 'ready');
  const deliveredOrders = filteredOrders.filter((o) => o.status === 'delivered');

  const urgentCount = orders.filter((o) => o.priority === 'urgent' && o.status !== 'delivered').length;
  const activeCount = orders.filter((o) => o.status !== 'delivered').length;

  const getActionLabel = (status: KitchenOrderStatus) => {
    switch (status) {
      case 'incoming':
        return 'Tomar pedido';
      case 'in_progress':
        return 'Marcar listo';
      case 'ready':
        return 'Marcar entregado';
      default:
        return 'Completado';
    }
  };

  const renderOrderCard = (order: KitchenOrder) => {
    const nextDisabled = order.status === 'delivered';

    return (
      <div
        key={order.id}
        className={`rounded-lg border p-4 ${statusCardClass[order.status]} ${
          selectedIncomingOrderId === order.id ? 'ring-2 ring-primary' : ''
        }`}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="font-bold text-foreground">Mesa {order.tableNumber}</p>
            <p className="text-xs text-muted-foreground">Hora: {order.createdAt}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className={`px-2 py-1 rounded-full text-[11px] font-semibold ${
                order.priority === 'urgent' ? 'bg-red-200 text-red-800' : 'bg-gray-200 text-gray-700'
              }`}
            >
              {order.priority === 'urgent' ? 'Urgente' : 'Normal'}
            </span>
            <span className="px-2 py-1 rounded-full text-[11px] font-semibold bg-white/80 text-foreground">
              {statusLabel[order.status]}
            </span>
          </div>
        </div>

        <div className="space-y-1 mb-3">
          {order.items.map((item) => (
            <p key={item.id} className="text-sm text-foreground">
              {item.quantity}x {item.name}
            </p>
          ))}
        </div>

        <p className="text-xs text-muted-foreground mb-3">{getOrderSummary(order)}</p>

        {order.customerNotes.trim() && (
          <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 p-3">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-800 mb-1">Notas de la mesa</p>
            <p className="text-sm text-foreground">{order.customerNotes}</p>
          </div>
        )}

        <div className="mb-3 p-2 rounded-lg bg-white/80 border border-border">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Clock size={14} className="text-muted-foreground" />
              <span className="text-sm font-semibold text-foreground">
                {order.status === 'incoming' ? 'Sin iniciar' : formatTime(getRemainingSeconds(order))}
              </span>
            </div>
            <span className="text-xs text-muted-foreground">{getProgressPercent(order)}%</span>
          </div>
          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full bg-primary transition-all duration-500" style={{ width: `${getProgressPercent(order)}%` }} />
          </div>
        </div>

        <button
          onClick={() => moveToNextStatus(order.id)}
          disabled={nextDisabled}
          className={`w-full px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors duration-200 ${
            nextDisabled
              ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
              : order.status === 'ready'
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-primary text-primary-foreground hover:opacity-90'
          }`}
        >
          {order.status === 'ready' ? <Truck size={16} /> : <CheckCircle2 size={16} />}
          {getActionLabel(order.status)}
        </button>
      </div>
    );
  };

  return (
    <div className="flex-1 ml-60 h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-white p-6 shadow-sm-soft">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary">
              <ChefHat size={24} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">KDS Cocina</h1>
              <p className="text-muted-foreground mt-1">Flujo de cocina: Entrantes → En Proceso → Listo → Entregado</p>
            </div>
          </div>
          <button
            onClick={handleAddIncomingDemoOrder}
            className="px-3 py-2 rounded-lg bg-secondary text-foreground border border-border hover:bg-muted transition-colors duration-200 text-sm font-medium flex items-center gap-2"
          >
            <PlusCircle size={16} />
            Simular pedido entrante
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4 mb-5">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-semibold text-blue-700 mb-1">Activos</p>
            <p className="text-2xl font-bold text-blue-900">{activeCount}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-xs font-semibold text-orange-700 mb-1">Urgentes</p>
            <p className="text-2xl font-bold text-orange-900">{urgentCount}</p>
          </div>
          <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
            <p className="text-xs font-semibold text-yellow-700 mb-1">Entrantes</p>
            <p className="text-2xl font-bold text-yellow-900">{incomingOrders.length}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs font-semibold text-green-700 mb-1">Listos</p>
            <p className="text-2xl font-bold text-green-900">{readyOrders.length}</p>
          </div>
          <div className="p-3 bg-gray-50 rounded-lg border border-gray-200">
            <p className="text-xs font-semibold text-gray-700 mb-1">Entregados</p>
            <p className="text-2xl font-bold text-gray-900">{deliveredOrders.length}</p>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por mesa o plato..."
              className="w-full pl-9 pr-3 py-2 border border-border rounded-lg bg-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={16} className="text-muted-foreground" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as KitchenOrderStatus | 'all')}
              className="w-full px-3 py-2 border border-border rounded-lg bg-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            >
              <option value="all">Todos los estados</option>
              <option value="incoming">Entrantes</option>
              <option value="in_progress">En proceso</option>
              <option value="ready">Listos</option>
              <option value="delivered">Entregados</option>
            </select>
          </div>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as OrderPriority | 'all')}
            className="w-full px-3 py-2 border border-border rounded-lg bg-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Todas las prioridades</option>
            <option value="urgent">Solo urgentes</option>
            <option value="normal">Solo normales</option>
          </select>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Incoming */}
          <section className="bg-white rounded-lg border border-border p-4 shadow-sm-soft">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle size={18} className="text-yellow-600" />
              <h2 className="text-base font-bold text-foreground">Pedidos Entrantes</h2>
            </div>

            <div className="space-y-3 max-h-[65vh] overflow-auto">
              {incomingOrders.length > 0 ? (
                incomingOrders.map((order) => (
                  <button
                    key={order.id}
                    onClick={() => handleTakeIncomingOrder(order.id)}
                    className="w-full text-left p-3 rounded-lg border border-yellow-200 bg-yellow-50 hover:bg-yellow-100 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold text-foreground">Mesa {order.tableNumber}</p>
                      <div className="flex items-center gap-2">
                        {order.priority === 'urgent' && <span className="text-xs text-red-700 font-semibold">URGENTE</span>}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mb-2">{order.createdAt}</p>
                    <p className="text-xs text-foreground mb-2">{getOrderSummary(order)}</p>
                    {order.customerNotes.trim() && (
                      <p className="text-xs text-amber-900 mb-2 line-clamp-2">{order.customerNotes}</p>
                    )}
                    <div className="w-full px-2 py-1 rounded bg-primary text-primary-foreground text-xs text-center font-medium">
                      Seleccionar y pasar a En Proceso
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No hay pedidos entrantes con los filtros actuales.</p>
              )}
            </div>
          </section>

          {/* In progress */}
          <section className="bg-white rounded-lg border border-border p-4 shadow-sm-soft">
            <div className="flex items-center gap-2 mb-4">
              <Clock size={18} className="text-blue-600" />
              <h2 className="text-base font-bold text-foreground">En Proceso</h2>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-auto">
              {inProgressOrders.length > 0 ? (
                inProgressOrders.map(renderOrderCard)
              ) : (
                <p className="text-sm text-muted-foreground">Sin pedidos en proceso.</p>
              )}
            </div>
          </section>

          {/* Ready */}
          <section className="bg-white rounded-lg border border-border p-4 shadow-sm-soft">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle2 size={18} className="text-green-600" />
              <h2 className="text-base font-bold text-foreground">Listos</h2>
            </div>
            <div className="space-y-3 max-h-[65vh] overflow-auto">
              {readyOrders.length > 0 ? (
                readyOrders.map(renderOrderCard)
              ) : (
                <p className="text-sm text-muted-foreground">Sin pedidos listos.</p>
              )}
            </div>
          </section>

        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border border-border mt-6">
            <ChefHat size={44} className="mx-auto text-muted-foreground mb-3 opacity-50" />
            <p className="text-muted-foreground">No hay pedidos para los filtros seleccionados.</p>
          </div>
        )}
      </div>
    </div>
  );
}
