import { Users, Clock, AlertCircle } from 'lucide-react';

export type TableStatusType = 'occupied' | 'free' | 'requesting' | 'preparing' | 'ready';

interface TableStatusProps {
  tableNumber: number;
  status: TableStatusType;
  guests?: number;
  orderedTime?: string;
  onClick?: () => void;
}

export default function TableStatus({
  tableNumber,
  status,
  guests = 0,
  orderedTime,
  onClick,
}: TableStatusProps) {
  const getStatusColor = () => {
    switch (status) {
      case 'occupied':
        return 'bg-blue-100 border-blue-300 text-blue-900';
      case 'free':
        return 'bg-green-100 border-green-300 text-green-900';
      case 'requesting':
        return 'bg-orange-100 border-orange-400 text-orange-900 animate-pulse';
      case 'preparing':
        return 'bg-red-100 border-red-300 text-red-900';
      case 'ready':
        return 'bg-green-100 border-green-300 text-green-900';
      default:
        return 'bg-gray-100 border-gray-300 text-gray-900';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'occupied':
        return <Users size={20} />;
      case 'free':
        return <div className="text-2xl">○</div>;
      case 'requesting':
        return <AlertCircle size={20} />;
      case 'preparing':
        return <Clock size={20} />;
      case 'ready':
        return <Clock size={20} />;
      default:
        return null;
    }
  };

  const getStatusLabel = () => {
    switch (status) {
      case 'occupied':
        return 'Ocupada';
      case 'free':
        return 'Libre';
      case 'requesting':
        return 'Solicitando';
      case 'preparing':
        return 'En preparacion';
      case 'ready':
        return 'Listo para entrega';
      default:
        return '';
    }
  };

  return (
    <button
      onClick={onClick}
      className={`w-24 h-24 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all duration-200 hover:shadow-md-soft hover:scale-105 cursor-pointer ${getStatusColor()}`}
    >
      <div className="text-lg">{getStatusIcon()}</div>
      <span className="text-sm font-bold">Mesa {tableNumber}</span>
      {guests > 0 && <span className="text-xs">{guests} comensales</span>}
      {orderedTime && <span className="text-xs">{orderedTime}</span>}
    </button>
  );
}
