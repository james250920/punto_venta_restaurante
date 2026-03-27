import { CheckCircle2, Clock, ChefHat, AlertCircle, Flame } from 'lucide-react';
import { useEffect, useState } from 'react';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  status: 'pending' | 'preparing' | 'ready';
}

interface OrderCard {
  tableNumber: number;
  items: OrderItem[];
  timeRemaining: number;
  totalTime: number;
  status: 'preparing' | 'ready';
  priority: 'normal' | 'urgent';
}

export default function ChefKDSView() {
  const [orders, setOrders] = useState<OrderCard[]>([
    {
      tableNumber: 5,
      items: [
        { id: '1', name: 'Lomo Saltado', quantity: 2, status: 'preparing' },
        { id: '2', name: 'Arroz Blanco', quantity: 2, status: 'pending' },
      ],
      timeRemaining: 325,
      totalTime: 600,
      status: 'preparing',
      priority: 'normal',
    },
    {
      tableNumber: 8,
      items: [
        { id: '1', name: 'Ceviche', quantity: 2, status: 'preparing' },
      ],
      timeRemaining: 130,
      totalTime: 480,
      status: 'preparing',
      priority: 'urgent',
    },
    {
      tableNumber: 2,
      items: [
        { id: '1', name: 'Ají de Gallina', quantity: 3, status: 'preparing' },
      ],
      timeRemaining: 200,
      totalTime: 900,
      status: 'preparing',
      priority: 'normal',
    },
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setOrders((prevOrders) =>
        prevOrders.map((order) => ({
          ...order,
          timeRemaining: Math.max(0, order.timeRemaining - 1),
          status: order.timeRemaining <= 1 ? 'ready' : order.status,
        }))
      );
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleMarkReady = (tableNumber: number) => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.tableNumber === tableNumber ? { ...order, status: 'ready' } : order
      )
    );
  };

  const handleItemStatusChange = (tableNumber: number, itemId: string, newStatus: 'pending' | 'preparing' | 'ready') => {
    setOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.tableNumber === tableNumber
          ? {
              ...order,
              items: order.items.map((item) =>
                item.id === itemId ? { ...item, status: newStatus } : item
              ),
            }
          : order
      )
    );
  };

  const urgentOrders = orders.filter(o => o.priority === 'urgent');
  const normalOrders = orders.filter(o => o.priority === 'normal');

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
              <p className="text-muted-foreground mt-1">Sistema de Cocina - Gestion de pedidos</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-semibold text-blue-700 mb-1">Total Pedidos</p>
            <p className="text-2xl font-bold text-blue-900">{orders.length}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-xs font-semibold text-orange-700 mb-1">Urgentes</p>
            <p className="text-2xl font-bold text-orange-900">{urgentOrders.length}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs font-semibold text-green-700 mb-1">Listos</p>
            <p className="text-2xl font-bold text-green-900">{orders.filter(o => o.status === 'ready').length}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-xs font-semibold text-purple-700 mb-1">Preparando</p>
            <p className="text-2xl font-bold text-purple-900">{orders.filter(o => o.status === 'preparing').length}</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <div className="space-y-6">
          {/* Urgent Orders */}
          {urgentOrders.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-4">
                <AlertCircle size={20} className="text-destructive" />
                <h2 className="text-lg font-bold text-foreground">Pedidos Urgentes</h2>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {urgentOrders.map((order, idx) => (
                  <div
                    key={order.tableNumber}
                    className="bg-red-50 border-2 border-red-300 rounded-lg p-4 animate-slideInUp"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-red-900">Mesa {order.tableNumber}</h3>
                      <span className="px-3 py-1 bg-red-200 text-red-800 rounded-full text-xs font-semibold">
                        🔥 URGENTE
                      </span>
                    </div>

                    {/* Timer */}
                    <div className="mb-4 p-3 bg-white rounded-lg border border-red-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock size={18} className="text-red-600" />
                          <span className="text-3xl font-bold text-red-900">{formatTime(order.timeRemaining)}</span>
                        </div>
                        <div className="flex-1 ml-4 h-3 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-red-500 transition-all duration-1000"
                            style={{
                              width: `${((order.totalTime - order.timeRemaining) / order.totalTime) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2 mb-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded border border-red-100">
                          <div>
                            <p className="font-semibold text-foreground">{item.name}</p>
                            <p className="text-xs text-muted-foreground">Cant: {item.quantity}</p>
                          </div>
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleItemStatusChange(order.tableNumber, item.id, e.target.value as any)
                            }
                            className={`px-2 py-1 rounded text-xs font-medium border-0 ${
                              item.status === 'ready'
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'preparing'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            <option value="pending">Pendiente</option>
                            <option value="preparing">Preparando</option>
                            <option value="ready">Listo</option>
                          </select>
                        </div>
                      ))}
                    </div>

                    {/* Ready Button */}
                    {order.status === 'preparing' && (
                      <button
                        onClick={() => handleMarkReady(order.tableNumber)}
                        className="w-full px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors duration-200 text-sm font-medium flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={16} />
                        Marcar Todo Listo
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Normal Orders */}
          {normalOrders.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-foreground mb-4">Pedidos Activos</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {normalOrders.map((order, idx) => (
                  <div
                    key={order.tableNumber}
                    className={`rounded-lg p-4 border-2 animate-slideInUp ${
                      order.status === 'ready'
                        ? 'bg-green-50 border-green-300'
                        : 'bg-blue-50 border-blue-300'
                    }`}
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xl font-bold text-foreground">Mesa {order.tableNumber}</h3>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          order.status === 'ready'
                            ? 'bg-green-200 text-green-800'
                            : 'bg-blue-200 text-blue-800'
                        }`}
                      >
                        {order.status === 'ready' ? '✓ LISTO' : '⏱ PREPARANDO'}
                      </span>
                    </div>

                    {/* Timer */}
                    <div className="mb-4 p-3 bg-white rounded-lg border border-gray-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock size={18} className="text-muted-foreground" />
                          <span className="text-2xl font-bold text-foreground">{formatTime(order.timeRemaining)}</span>
                        </div>
                        <div className="flex-1 ml-4 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-1000 ${
                              order.status === 'ready' ? 'bg-green-500' : 'bg-primary'
                            }`}
                            style={{
                              width: `${((order.totalTime - order.timeRemaining) / order.totalTime) * 100}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Items */}
                    <div className="space-y-2 mb-4">
                      {order.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                          <div>
                            <p className="font-semibold text-foreground">{item.name}</p>
                            <p className="text-xs text-muted-foreground">Cant: {item.quantity}</p>
                          </div>
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleItemStatusChange(order.tableNumber, item.id, e.target.value as any)
                            }
                            className={`px-2 py-1 rounded text-xs font-medium border-0 ${
                              item.status === 'ready'
                                ? 'bg-green-100 text-green-700'
                                : item.status === 'preparing'
                                ? 'bg-blue-100 text-blue-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }`}
                          >
                            <option value="pending">Pendiente</option>
                            <option value="preparing">Preparando</option>
                            <option value="ready">Listo</option>
                          </select>
                        </div>
                      ))}
                    </div>

                    {/* Ready Button */}
                    {order.status === 'preparing' && (
                      <button
                        onClick={() => handleMarkReady(order.tableNumber)}
                        className="w-full px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors duration-200 text-sm font-medium flex items-center justify-center gap-2"
                      >
                        <CheckCircle2 size={16} />
                        Marcar Todo Listo
                      </button>
                    )}
                    {order.status === 'ready' && (
                      <div className="w-full px-3 py-2 bg-green-100 text-green-700 rounded-lg text-sm font-medium text-center flex items-center justify-center gap-2 border border-green-200">
                        <CheckCircle2 size={16} />
                        Listo para Servir
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {orders.length === 0 && (
            <div className="text-center py-12 bg-white rounded-lg border border-border">
              <ChefHat size={48} className="mx-auto text-muted-foreground mb-4 opacity-50" />
              <p className="text-muted-foreground text-lg">No hay pedidos activos</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
