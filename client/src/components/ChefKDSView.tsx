import { CheckCircle2, Clock, ChefHat, AlertCircle, PlusCircle } from 'lucide-react';
import { useState } from 'react';

type KitchenOrderStatus = 'incoming' | 'in_progress' | 'ready';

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
  status: KitchenOrderStatus;
  createdAt: string;
}

const statusStepOrder: KitchenOrderStatus[] = ['incoming', 'in_progress', 'ready'];

const statusLabel: Record<KitchenOrderStatus, string> = {
  incoming: 'Entrante',
  in_progress: 'En Proceso',
  ready: 'Listo',
};

const statusCardClass: Record<KitchenOrderStatus, string> = {
  incoming: 'bg-yellow-50 border-yellow-200',
  in_progress: 'bg-blue-50 border-blue-200',
  ready: 'bg-green-50 border-green-200',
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
    status: 'incoming',
    createdAt: '16:20',
  },
  {
    id: 'kds-2',
    tableNumber: 8,
    items: [{ id: '1', name: 'Ceviche', quantity: 2 }],
    customerNotes: 'Cliente con alergia al marisco; validar ingredientes.',
    status: 'in_progress',
    createdAt: '16:17',
  },
  {
    id: 'kds-3',
    tableNumber: 2,
    items: [{ id: '1', name: 'Aji de Gallina', quantity: 3 }],
    customerNotes: '',
    status: 'in_progress',
    createdAt: '16:10',
  },
  {
    id: 'kds-4',
    tableNumber: 11,
    items: [{ id: '1', name: 'Inca Kola', quantity: 2 }],
    customerNotes: 'Cumpleanos, preferencia por presentacion especial.',
    status: 'ready',
    createdAt: '16:05',
  },
];

export default function ChefKDSView() {
  const [orders, setOrders] = useState<KitchenOrder[]>(initialOrders);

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
              status: statusStepOrder[Math.min(statusStepOrder.indexOf(order.status) + 1, statusStepOrder.length - 1)],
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
      status: 'incoming',
      createdAt: new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' }),
    };

    setOrders((prevOrders) => [nextOrder, ...prevOrders]);
  };

  const incomingOrders = orders.filter((o) => o.status === 'incoming');
  const inProgressOrders = orders.filter((o) => o.status === 'in_progress');
  const readyOrders = orders.filter((o) => o.status === 'ready');

  const renderOrderCard = (order: KitchenOrder) => {
    const isReadyCard = order.status === 'ready';
    const actionLabel =
      order.status === 'incoming'
        ? 'Click para pasar a En Proceso'
        : order.status === 'in_progress'
        ? 'Click para pasar a Listo'
        : 'Esperando retiro por mesero';

    return (
      <div
        key={order.id}
        className={`rounded-lg border p-4 ${statusCardClass[order.status]} ${
          isReadyCard ? '' : 'cursor-pointer hover:shadow-md-soft transition-all duration-200 hover:-translate-y-0.5'
        }`}
        onClick={!isReadyCard ? () => moveToNextStatus(order.id) : undefined}
      >
        <div className="flex items-start justify-between gap-2 mb-3">
          <div>
            <p className="font-bold text-foreground">Mesa {order.tableNumber}</p>
            <p className="text-xs text-muted-foreground">Hora: {order.createdAt}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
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

        <div className={`w-full px-3 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 ${
          isReadyCard ? 'bg-green-100 text-green-800 border border-green-200' : 'bg-primary text-primary-foreground'
        }`}>
          <CheckCircle2 size={16} />
          {actionLabel}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-white p-4 sm:p-6 shadow-sm-soft">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 sm:p-3 rounded-lg bg-primary">
              <ChefHat size={22} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">KDS Cocina</h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-1">Flujo de cocina: Entrantes → En Proceso → Listo</p>
            </div>
          </div>
          <button
            onClick={handleAddIncomingDemoOrder}
            className="w-full sm:w-auto px-3 py-2 rounded-lg bg-secondary text-foreground border border-border hover:bg-muted transition-colors duration-200 text-sm font-medium flex items-center justify-center gap-2"
          >
            <PlusCircle size={16} />
            Simular pedido entrante
          </button>
        </div>

      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
          {/* Incoming */}
          <section className="bg-white rounded-lg border border-border p-4 shadow-sm-soft">
            <div className="flex items-center gap-2 mb-4">
              <AlertCircle size={18} className="text-yellow-600" />
              <h2 className="text-base font-bold text-foreground">Pedidos Entrantes</h2>
            </div>

            <div className="space-y-3 max-h-[65vh] overflow-auto">
              {incomingOrders.length > 0 ? (
                incomingOrders.map(renderOrderCard)
              ) : (
                <p className="text-sm text-muted-foreground">No hay pedidos entrantes.</p>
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

        {orders.length === 0 && (
          <div className="text-center py-12 bg-white rounded-lg border border-border mt-6">
            <ChefHat size={44} className="mx-auto text-muted-foreground mb-3 opacity-50" />
            <p className="text-muted-foreground">No hay pedidos activos en cocina.</p>
          </div>
        )}
      </div>
    </div>
  );
}
