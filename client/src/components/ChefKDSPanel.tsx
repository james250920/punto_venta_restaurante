import { CheckCircle2, Clock, ChefHat } from 'lucide-react';
import { useEffect, useState } from 'react';

interface OrderCard {
  tableNumber: number;
  items: string[];
  timeRemaining: number;
  totalTime: number;
  status: 'preparing' | 'ready';
}

export default function ChefKDSPanel() {
  const [orders, setOrders] = useState<OrderCard[]>([
    {
      tableNumber: 5,
      items: ['Lomo Saltado', 'Arroz Blanco'],
      timeRemaining: 325,
      totalTime: 600,
      status: 'preparing',
    },
    {
      tableNumber: 8,
      items: ['Ceviche', 'Causa Limeña'],
      timeRemaining: 130,
      totalTime: 480,
      status: 'preparing',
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

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-white rounded-lg shadow-xl border border-border z-40 animate-slideInRight">
      {/* Header */}
      <div className="p-4 border-b border-border bg-secondary rounded-t-lg">
        <h3 className="font-bold text-foreground flex items-center gap-2">
          <ChefHat size={20} className="text-primary" />
          KDS Cocina - Pedidos Activos
        </h3>
        <p className="text-xs text-muted-foreground mt-1">{orders.length} pedidos en progreso</p>
      </div>

      {/* Orders */}
      <div className="p-4 space-y-3 max-h-80 overflow-y-auto">
        {orders.map((order, idx) => (
          <div
            key={order.tableNumber}
            className={`p-4 rounded-lg border-2 transition-all duration-200 animate-slideInUp ${
              order.status === 'ready'
                ? 'border-green-300 bg-green-50'
                : 'border-primary bg-blue-50'
            }`}
            style={{ animationDelay: `${idx * 100}ms` }}
          >
            {/* Table Number */}
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-bold text-lg text-foreground">Mesa {order.tableNumber}</h4>
              <span
                className={`text-xs font-semibold px-2 py-1 rounded-full transition-all duration-200 ${
                  order.status === 'ready'
                    ? 'bg-green-200 text-green-800'
                    : 'bg-primary text-primary-foreground'
                }`}
              >
                {order.status === 'ready' ? '✓ LISTO' : '⏱ PREPARANDO'}
              </span>
            </div>

            {/* Items */}
            <div className="mb-3 space-y-1">
              {order.items.map((item, idx) => (
                <p key={idx} className="text-sm text-foreground font-medium">
                  • {item}
                </p>
              ))}
            </div>

            {/* Timer */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-muted-foreground" />
                <span className={`text-2xl font-bold ${
                  order.timeRemaining < 60 ? 'text-destructive' : 'text-foreground'
                }`}>
                  {formatTime(order.timeRemaining)}
                </span>
              </div>
              {/* Progress Bar */}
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

            {/* Ready Button */}
            {order.status === 'preparing' && (
              <button
                onClick={() => handleMarkReady(order.tableNumber)}
                className="w-full px-3 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2 shadow-sm-soft hover:shadow-md-soft"
              >
                <CheckCircle2 size={16} />
                Marcar como Listo para Servir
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
  );
}
