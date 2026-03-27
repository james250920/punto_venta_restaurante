import { X, Plus, Trash2, Clock, Users } from 'lucide-react';
import { useState } from 'react';
import { TableStatusType } from './TableStatus';

interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  status: 'pending' | 'preparing' | 'ready';
}

interface TableDetailsModalProps {
  tableNumber: number;
  status: TableStatusType;
  guests: number;
  orderedTime: string;
  orders: OrderItem[];
  onClose: () => void;
  onStatusChange?: (newStatus: TableStatusType) => void;
}

export default function TableDetailsModal({
  tableNumber,
  status,
  guests,
  orderedTime,
  orders,
  onClose,
  onStatusChange,
}: TableDetailsModalProps) {
  const [showAddOrder, setShowAddOrder] = useState(false);

  const totalAmount = orders.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const getStatusColor = () => {
    switch (status) {
      case 'occupied':
        return 'bg-blue-100 text-blue-900 border-blue-300';
      case 'free':
        return 'bg-green-100 text-green-900 border-green-300';
      case 'requesting':
        return 'bg-orange-100 text-orange-900 border-orange-400';
      case 'preparing':
        return 'bg-purple-100 text-purple-900 border-purple-300';
      default:
        return 'bg-gray-100 text-gray-900 border-gray-300';
    }
  };

  const getStatusLabel = (value: TableStatusType) => {
    const labels: Record<TableStatusType, string> = {
      free: 'Libre',
      occupied: 'Ocupada',
      requesting: 'Solicitando',
      preparing: 'En preparacion',
    };
    return labels[value];
  };

  const getOrderStatusLabel = (value: OrderItem['status']) => {
    const labels: Record<OrderItem['status'], string> = {
      pending: 'Pendiente',
      preparing: 'Preparando',
      ready: 'Listo',
    };
    return labels[value];
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fadeIn">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto animate-slideInUp">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-white">
          <div>
            <h2 className="text-2xl font-bold text-foreground">Mesa {tableNumber}</h2>
            <p className="text-sm text-muted-foreground mt-1">Detalle de pedidos y gestion</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-secondary rounded-lg transition-colors duration-200"
          >
            <X size={24} className="text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status and Info */}
          <div className="grid grid-cols-3 gap-4">
            <div className={`p-4 rounded-lg border-2 ${getStatusColor()}`}>
              <p className="text-xs font-semibold opacity-75 mb-1">Estado</p>
              <p className="text-lg font-bold capitalize">{getStatusLabel(status)}</p>
            </div>
            <div className="p-4 rounded-lg border-2 border-border bg-secondary">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Comensales</p>
              <div className="flex items-center gap-2">
                <Users size={20} className="text-primary" />
                <p className="text-lg font-bold text-foreground">{guests}</p>
              </div>
            </div>
            <div className="p-4 rounded-lg border-2 border-border bg-secondary">
              <p className="text-xs font-semibold text-muted-foreground mb-1">Hora de Pedido</p>
              <div className="flex items-center gap-2">
                <Clock size={20} className="text-primary" />
                <p className="text-lg font-bold text-foreground">{orderedTime}</p>
              </div>
            </div>
          </div>

          {/* Status Actions */}
          <div>
            <p className="text-sm font-semibold text-foreground mb-3">Cambiar Estado</p>
            <div className="grid grid-cols-4 gap-2">
              {(['free', 'occupied', 'requesting', 'preparing'] as TableStatusType[]).map((s) => (
                <button
                  key={s}
                  onClick={() => onStatusChange?.(s)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    status === s
                      ? 'bg-primary text-primary-foreground shadow-sm-soft'
                      : 'bg-secondary text-foreground hover:bg-muted'
                  }`}
                >
                  {getStatusLabel(s)}
                </button>
              ))}
            </div>
          </div>

          {/* Orders */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-foreground">Pedidos Actuales</h3>
              <button
                onClick={() => setShowAddOrder(!showAddOrder)}
                className="px-3 py-2 bg-primary text-primary-foreground rounded-lg text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-opacity duration-200"
              >
                <Plus size={16} />
                Agregar Pedido
              </button>
            </div>

            {orders.length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="flex items-center justify-between p-3 bg-secondary rounded-lg border border-border hover:bg-muted transition-colors duration-200"
                  >
                    <div className="flex-1">
                      <p className="font-medium text-foreground">{order.name}</p>
                      <div className="flex items-center gap-4 mt-1">
                        <span className="text-xs text-muted-foreground">Cant: {order.quantity}</span>
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          order.status === 'ready'
                            ? 'bg-green-100 text-green-700'
                            : order.status === 'preparing'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {getOrderStatusLabel(order.status)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-foreground">S/. {(order.price * order.quantity).toFixed(2)}</span>
                      <button className="p-2 text-muted-foreground hover:text-destructive hover:bg-secondary rounded-lg transition-all duration-200">
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-6 text-center bg-secondary rounded-lg">
                <p className="text-muted-foreground">Aun no hay pedidos</p>
              </div>
            )}

            {/* Total */}
            {orders.length > 0 && (
              <div className="mt-4 p-4 bg-primary/10 rounded-lg border border-primary/20">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-foreground">Total a Pagar:</span>
                  <span className="text-2xl font-bold text-primary">S/. {totalAmount.toFixed(2)}</span>
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-end pt-6 border-t border-border">
            <button
              onClick={onClose}
              className="px-6 py-2 border border-border text-foreground rounded-lg hover:bg-secondary transition-colors duration-200 font-medium"
            >
              Cerrar
            </button>
            <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity duration-200 font-medium shadow-sm-soft">
              Imprimir Cuenta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
