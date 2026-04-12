import { Users } from 'lucide-react';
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
  canDrag?: boolean;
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
  canDrag = true,
}: DraggableTableStatusProps) {
  const [isDraggedOver, setIsDraggedOver] = useState(false);

  const getBaseColor = () => {
    switch (status) {
      case 'preparing':
        return 'bg-red-100 border-red-300 text-red-900';
      case 'ready':
        return 'bg-green-100 border-green-300 text-green-900';
      case 'requesting':
        return 'bg-orange-100 border-orange-300 text-orange-900';
      case 'occupied':
        return 'bg-blue-100 border-blue-300 text-blue-900';
      case 'free':
        return 'bg-white border-border text-foreground';
      default:
        return 'bg-white border-border text-foreground';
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
      draggable={canDrag}
      onDragStart={canDrag && onDragStart ? (e) => onDragStart(e, tableNumber) : undefined}
      onDragEnd={canDrag ? onDragEnd : undefined}
      onDragOver={canDrag ? handleDragOver : undefined}
      onDragLeave={canDrag ? handleDragLeave : undefined}
      onDrop={canDrag ? handleDrop : undefined}
      onClick={onClick}
      aria-label={`Mesa ${tableNumber} ${status}`}
      className={`w-24 h-24 rounded-lg border-2 flex flex-col items-center justify-center gap-1 transition-all duration-200 ${
        isDragging
          ? 'opacity-50 scale-95'
          : isDraggedOver
          ? 'scale-110 shadow-lg ring-2 ring-primary'
          : 'hover:shadow-md-soft hover:scale-105'
      } ${canDrag ? 'cursor-move' : 'cursor-pointer'} ${getBaseColor()}`}
    >
      <div className="text-lg"><Users size={20} /></div>
      <span className="text-sm font-bold">Mesa {tableNumber}</span>
      {guests > 0 && <span className="text-xs">{guests} comensales</span>}
      {orderedTime && <span className="text-xs">{orderedTime}</span>}
    </div>
  );
}
