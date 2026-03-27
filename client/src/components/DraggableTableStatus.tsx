import { Users, Clock, AlertCircle } from 'lucide-react';
import { useState } from 'react';
import { TableStatusType } from './TableStatus';

interface DraggableTableStatusProps {
  tableNumber: number;
  status: TableStatusType;
  guests?: number;
  orderedTime?: string;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent<HTMLDivElement>, tableNumber: number) => void;
  onDragEnd?: (e: React.DragEvent<HTMLDivElement>) => void;
  isDragging?: boolean;
}

export default function DraggableTableStatus({
  tableNumber,
  status,
  guests = 0,
  orderedTime,
  onClick,
  onDragStart,
  onDragEnd,
  isDragging = false,
}: DraggableTableStatusProps) {
  const [isDraggedOver, setIsDraggedOver] = useState(false);

  const getStatusColor = () => {
    switch (status) {
      case 'occupied':
        return 'bg-blue-100 border-blue-300 text-blue-900';
      case 'free':
        return 'bg-green-100 border-green-300 text-green-900';
      case 'requesting':
        return 'bg-orange-100 border-orange-400 text-orange-900 animate-pulse';
      case 'preparing':
        return 'bg-purple-100 border-purple-300 text-purple-900';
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
      default:
        return null;
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setIsDraggedOver(true);
  };

  const handleDragLeave = () => {
    setIsDraggedOver(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggedOver(false);
  };

  return (
    <div
      draggable
      onDragStart={onDragStart ? (e) => onDragStart(e, tableNumber) : undefined}
      onDragEnd={onDragEnd}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={onClick}
      className={`w-24 h-24 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all duration-200 cursor-move ${
        isDragging
          ? 'opacity-50 scale-95'
          : isDraggedOver
          ? 'scale-110 shadow-lg ring-2 ring-primary'
          : 'hover:shadow-md-soft hover:scale-105'
      } ${getStatusColor()}`}
    >
      <div className="text-lg">{getStatusIcon()}</div>
      <span className="text-sm font-bold">Mesa {tableNumber}</span>
      {guests > 0 && <span className="text-xs">{guests} comensales</span>}
      {orderedTime && <span className="text-xs">{orderedTime}</span>}
    </div>
  );
}
