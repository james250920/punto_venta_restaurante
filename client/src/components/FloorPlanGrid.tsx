import { useState } from 'react';
import DraggableTableStatus from './DraggableTableStatus';
import { TableStatusType } from './TableStatus';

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

interface FloorPlanGridProps {
  tables: Table[];
  onTableClick: (table: Table) => void;
  onTablesReorder?: (reorderedTables: Table[]) => void;
  draggable?: boolean;
}

export default function FloorPlanGrid({
  tables,
  onTableClick,
  onTablesReorder,
  draggable = true,
}: FloorPlanGridProps) {
  const [draggedTableId, setDraggedTableId] = useState<string | null>(null);
  const [draggedOverTableId, setDraggedOverTableId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, tableNumber: number) => {
    const table = tables.find(t => t.number === tableNumber);
    if (table) {
      setDraggedTableId(table.id);
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', table.id);
    }
  };

  const handleDragEnd = () => {
    setDraggedTableId(null);
    setDraggedOverTableId(null);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetTableId: string) => {
    if (!draggable || !onTablesReorder) {
      return;
    }

    e.preventDefault();
    
    if (!draggedTableId || draggedTableId === targetTableId) {
      setDraggedTableId(null);
      setDraggedOverTableId(null);
      return;
    }

    const draggedTableIndex = tables.findIndex(t => t.id === draggedTableId);
    const targetTableIndex = tables.findIndex(t => t.id === targetTableId);

    if (draggedTableIndex === -1 || targetTableIndex === -1) {
      setDraggedTableId(null);
      setDraggedOverTableId(null);
      return;
    }

    // Crear una copia del array
    const reorderedTables = [...tables];
    
    // Intercambiar las mesas
    [reorderedTables[draggedTableIndex], reorderedTables[targetTableIndex]] = [
      reorderedTables[targetTableIndex],
      reorderedTables[draggedTableIndex],
    ];

    // Actualizar posiciones en el grid
    const updatedTables = reorderedTables.map((table, index) => ({
      ...table,
      gridPosition: {
        row: Math.floor(index / 4),
        col: index % 4,
      },
    }));

    onTablesReorder(updatedTables);
    setDraggedTableId(null);
    setDraggedOverTableId(null);
  };

  return (
    <div
      className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 lg:gap-6 auto-rows-max p-4 sm:p-6 lg:p-8 bg-white rounded-lg border border-border shadow-sm-soft"
      onDragOver={draggable ? handleDragOver : undefined}
    >
      {tables.map((table, idx) => (
        <div
          key={table.id}
          onDragOver={(e) => {
            if (!draggable) return;
            e.preventDefault();
            setDraggedOverTableId(table.id);
          }}
          onDragLeave={draggable ? () => setDraggedOverTableId(null) : undefined}
          onDrop={draggable ? (e) => handleDrop(e, table.id) : undefined}
          className="animate-slideInUp"
          style={{ animationDelay: `${idx * 30}ms` }}
        >
          <DraggableTableStatus
            tableNumber={table.number}
            status={table.status}
            guests={table.guests}
            orderedTime={table.orderedTime}
            onClick={() => onTableClick(table)}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            isDragging={draggable && draggedTableId === table.id}
            canDrag={draggable}
          />
        </div>
      ))}
    </div>
  );
}
