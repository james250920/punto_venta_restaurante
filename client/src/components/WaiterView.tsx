import { Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import TableDetailsModal from './TableDetailsModal';
import FloorPlanGrid from './FloorPlanGrid';
import { TableStatusType } from './TableStatus';
import { MenuItem } from '@/types/menu';

interface WaiterViewProps {
  menuItems: MenuItem[];
}

interface Table {
  id: string;
  number: number;
  status: TableStatusType;
  guests: number;
  orderedTime: string;
  customerNotes?: string;
  orders: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
    status: 'pending' | 'preparing' | 'ready';
  }>;
  gridPosition?: { row: number; col: number };
}

interface DraftOrderItem {
  itemId: string;
  name: string;
  quantity: number;
  price: number;
}

const mockTables: Table[] = [
  {
    id: '1',
    number: 1,
    status: 'free',
    guests: 0,
    orderedTime: '-',
    customerNotes: '',
    orders: [],
    gridPosition: { row: 0, col: 0 },
  },
  {
    id: '2',
    number: 2,
    status: 'occupied',
    guests: 4,
    orderedTime: '15:30',
    customerNotes: 'Prefiere comida con poca sal y sin picante.',
    orders: [
      { id: '1', name: 'Lomo Saltado', quantity: 2, price: 28.50, status: 'ready' },
      { id: '2', name: 'Arroz Blanco', quantity: 2, price: 8.00, status: 'ready' },
    ],
    gridPosition: { row: 0, col: 1 },
  },
  {
    id: '3',
    number: 3,
    status: 'free',
    guests: 0,
    orderedTime: '-',
    customerNotes: '',
    orders: [],
    gridPosition: { row: 0, col: 2 },
  },
  {
    id: '4',
    number: 4,
    status: 'requesting',
    guests: 2,
    orderedTime: '16:00',
    customerNotes: 'Cliente con alergia al marisco; confirmar ingredientes antes de servir.',
    orders: [
      { id: '1', name: 'Ceviche', quantity: 1, price: 18.00, status: 'pending' },
    ],
    gridPosition: { row: 0, col: 3 },
  },
  {
    id: '5',
    number: 5,
    status: 'occupied',
    guests: 6,
    orderedTime: '15:45',
    customerNotes: 'Mesa de aniversario. Le gusta la comida bien presentada.',
    orders: [
      { id: '1', name: 'Causa Limeña', quantity: 3, price: 12.00, status: 'preparing' },
      { id: '2', name: 'Ají de Gallina', quantity: 3, price: 22.00, status: 'preparing' },
    ],
    gridPosition: { row: 1, col: 0 },
  },
  {
    id: '6',
    number: 6,
    status: 'free',
    guests: 0,
    orderedTime: '-',
    customerNotes: '',
    orders: [],
    gridPosition: { row: 1, col: 1 },
  },
  {
    id: '7',
    number: 7,
    status: 'occupied',
    guests: 3,
    orderedTime: '16:10',
    customerNotes: 'Pide siempre el lomo bien cocido y con ají aparte.',
    orders: [
      { id: '1', name: 'Lomo Saltado', quantity: 1, price: 28.50, status: 'ready' },
    ],
    gridPosition: { row: 1, col: 2 },
  },
  {
    id: '8',
    number: 8,
    status: 'preparing',
    guests: 2,
    orderedTime: '16:05',
    customerNotes: '',
    orders: [
      { id: '1', name: 'Ceviche', quantity: 2, price: 18.00, status: 'preparing' },
    ],
    gridPosition: { row: 1, col: 3 },
  },
];

export default function WaiterView({ menuItems }: WaiterViewProps) {
  const [tables, setTables] = useState(mockTables);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  const getVisualStatus = (table: Table): TableStatusType => {
    if (table.orders.length === 0) {
      return table.status;
    }

    if (table.orders.some((order) => order.status === 'ready')) {
      return 'ready';
    }

    // Si la mesa ya tiene pedidos pero aun no hay items listos, mostrar en rojo.
    return 'preparing';
  };

  const handleTableClick = (table: Table) => {
    setSelectedTable(table);
    setShowModal(true);
  };

  const handleConfirmOrder = (items: DraftOrderItem[]) => {
    if (!selectedTable || items.length === 0) {
      return;
    }

    const now = new Date();
    const orderedTime = now.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });

    const newOrders = items.map((item, index) => ({
      id: `${selectedTable.id}-${Date.now()}-${index}`,
      name: item.name,
      quantity: item.quantity,
      price: item.price,
      status: 'pending' as const,
    }));

    const updatedTables = tables.map((table) => {
      if (table.id !== selectedTable.id) {
        return table;
      }

      return {
        ...table,
        status: 'preparing' as TableStatusType,
        orderedTime,
        orders: [...table.orders, ...newOrders],
      };
    });

    setTables(updatedTables);

    const updatedSelectedTable = updatedTables.find((table) => table.id === selectedTable.id) ?? null;
    setSelectedTable(updatedSelectedTable);
    setShowModal(false);

    setNotificationMessage(`Pedido enviado a cocina para Mesa ${selectedTable.number}`);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2500);
  };

  const handleCustomerInfoChange = (tableId: string, data: { customerNotes: string }) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? {
              ...table,
              customerNotes: data.customerNotes,
            }
          : table,
      ),
    );

    setSelectedTable((prev) =>
      prev && prev.id === tableId
        ? {
            ...prev,
            customerNotes: data.customerNotes,
          }
        : prev,
    );
  };

  const handleDeliveredOrder = (tableId: string, orderId: string) => {
    setTables((prevTables) =>
      prevTables.map((table) => {
        if (table.id !== tableId) {
          return table;
        }

        const nextOrders = table.orders.filter((order) => order.id !== orderId);

        return {
          ...table,
          orders: nextOrders,
          status: nextOrders.length === 0 ? ('free' as TableStatusType) : table.status,
          orderedTime: nextOrders.length === 0 ? '-' : table.orderedTime,
          guests: nextOrders.length === 0 ? 0 : table.guests,
        };
      }),
    );

    setSelectedTable((prev) => {
      if (!prev || prev.id !== tableId) {
        return prev;
      }

      const nextOrders = prev.orders.filter((order) => order.id !== orderId);

      return {
        ...prev,
        orders: nextOrders,
        status: nextOrders.length === 0 ? ('free' as TableStatusType) : prev.status,
        orderedTime: nextOrders.length === 0 ? '-' : prev.orderedTime,
        guests: nextOrders.length === 0 ? 0 : prev.guests,
      };
    });
  };

  return (
    <div className="flex-1 ml-60 h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-white p-6 shadow-sm-soft">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-lg bg-primary">
              <Users size={24} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-foreground">Vista Operativa de Mesero</h1>
              <p className="text-muted-foreground mt-1">Toma pedidos, da seguimiento y entrega por mesa.</p>
            </div>
          </div>
          <div className="px-4 py-2 rounded-lg border border-primary/30 bg-primary/10 text-sm font-semibold text-primary">
            Alta de mesas disponible en Administrador de Mesas y QR
          </div>
        </div>

        {/* Resumen */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-3 bg-secondary rounded-lg border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Total Mesas</p>
            <p className="text-2xl font-bold text-foreground">{tables.length}</p>
          </div>
          <div className="p-3 bg-secondary rounded-lg border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Con pedidos</p>
            <p className="text-2xl font-bold text-foreground">{tables.filter((t) => t.orders.length > 0).length}</p>
          </div>
          <div className="p-3 bg-secondary rounded-lg border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Items pendientes</p>
            <p className="text-2xl font-bold text-foreground">{tables.reduce((sum, t) => sum + t.orders.filter((o) => o.status === 'pending').length, 0)}</p>
          </div>
          <div className="p-3 bg-secondary rounded-lg border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Items listos</p>
            <p className="text-2xl font-bold text-foreground">{tables.reduce((sum, t) => sum + t.orders.filter((o) => o.status === 'ready').length, 0)}</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="space-y-6">
          {/* Notification */}
          {showNotification && (
            <div className="animate-slideInUp bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <div className="w-3 h-3 bg-green-500 rounded-full"></div>
              <p className="text-sm font-medium text-green-800">{notificationMessage}</p>
            </div>
          )}

          {/* Floor Plan */}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4">Plano de Mesas</h2>
            <FloorPlanGrid
              tables={tables.map((table) => ({
                ...table,
                status: getVisualStatus(table),
              }))}
              onTableClick={handleTableClick}
              draggable={false}
            />

            {tables.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-border">
                <p className="text-muted-foreground">No hay mesas registradas</p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg border border-border p-6 shadow-sm-soft animate-slideInUp">
            <h2 className="text-lg font-bold text-foreground mb-4">Pedidos Listos para Entregar</h2>

            {tables.some((table) => table.orders.some((order) => order.status === 'ready')) ? (
              <div className="space-y-3">
                {tables
                  .filter((table) => table.orders.some((order) => order.status === 'ready'))
                  .map((table) => {
                    const readyOrders = table.orders.filter((order) => order.status === 'ready');

                    return (
                      <div key={table.id} className="rounded-lg border border-border bg-secondary/50 p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-foreground">Mesa {table.number}</h3>
                          <span className="text-xs font-semibold px-2 py-1 rounded-full bg-green-100 text-green-700">
                            {readyOrders.length} listo(s)
                          </span>
                        </div>
                        <div className="space-y-1">
                          {readyOrders.map((order) => (
                            <div key={order.id} className="flex items-center justify-between text-sm">
                              <span className="text-foreground">{order.quantity}x {order.name}</span>
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-foreground">S/. {(order.price * order.quantity).toFixed(2)}</span>
                                <button
                                  type="button"
                                  onClick={() => handleDeliveredOrder(table.id, order.id)}
                                  className="p-1 rounded border border-border bg-white text-muted-foreground hover:text-red-600 hover:border-red-300 transition-colors"
                                  aria-label={`Eliminar pedido ${order.name} de Mesa ${table.number}`}
                                  title="Marcar como entregado y retirar de lista"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
              </div>
            ) : (
              <div className="rounded-lg border border-dashed border-border p-5 text-sm text-muted-foreground">
                Aun no hay pedidos listos desde cocina.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedTable && (
        <TableDetailsModal
          tableNumber={selectedTable.number}
          status={selectedTable.status}
          guests={selectedTable.guests}
          orderedTime={selectedTable.orderedTime}
          orders={selectedTable.orders}
          menuItems={menuItems}
          customerNotes={selectedTable.customerNotes}
          onClose={() => setShowModal(false)}
          onConfirmOrder={handleConfirmOrder}
          onCustomerInfoChange={(data) => handleCustomerInfoChange(selectedTable.id, data)}
        />
      )}
    </div>
  );
}
