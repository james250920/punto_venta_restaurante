import { Plus, Filter, Eye, EyeOff, RotateCcw, Users } from 'lucide-react';
import { useState } from 'react';
import TableDetailsModal from './TableDetailsModal';
import FloorPlanGrid from './FloorPlanGrid';
import { TableStatusType } from './TableStatus';

interface Table {
  id: string;
  number: number;
  status: TableStatusType;
  guests: number;
  orderedTime: string;
  orders: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
    status: 'pending' | 'preparing' | 'ready';
  }>;
  gridPosition?: { row: number; col: number };
}

const mockTables: Table[] = [
  {
    id: '1',
    number: 1,
    status: 'free',
    guests: 0,
    orderedTime: '-',
    orders: [],
    gridPosition: { row: 0, col: 0 },
  },
  {
    id: '2',
    number: 2,
    status: 'occupied',
    guests: 4,
    orderedTime: '15:30',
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
    orders: [],
    gridPosition: { row: 0, col: 2 },
  },
  {
    id: '4',
    number: 4,
    status: 'requesting',
    guests: 2,
    orderedTime: '16:00',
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
    orders: [],
    gridPosition: { row: 1, col: 1 },
  },
  {
    id: '7',
    number: 7,
    status: 'occupied',
    guests: 3,
    orderedTime: '16:10',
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
    orders: [
      { id: '1', name: 'Ceviche', quantity: 2, price: 18.00, status: 'preparing' },
    ],
    gridPosition: { row: 1, col: 3 },
  },
];

export default function WaiterView() {
  const [tables, setTables] = useState(mockTables);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [filterStatus, setFilterStatus] = useState<TableStatusType | 'all'>('all');
  const [showLegend, setShowLegend] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState('');

  const filteredTables = filterStatus === 'all' 
    ? tables 
    : tables.filter(t => t.status === filterStatus);

  const handleTableClick = (table: Table) => {
    setSelectedTable(table);
    setShowModal(true);
  };

  const handleStatusChange = (newStatus: TableStatusType) => {
    if (selectedTable) {
      const updatedTables = tables.map(t =>
        t.id === selectedTable.id ? { ...t, status: newStatus } : t
      );
      setTables(updatedTables);
      const updatedTable = updatedTables.find(t => t.id === selectedTable.id);
      if (updatedTable) {
        setSelectedTable(updatedTable);
      }
    }
  };

  const handleTablesReorder = (reorderedTables: Table[]) => {
    setTables(reorderedTables);
    setNotificationMessage('Plano de mesas actualizado correctamente');
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const handleResetLayout = () => {
    setTables(mockTables);
    setNotificationMessage('Plano de mesas restaurado al diseno inicial');
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const getStatusStats = () => {
    return {
      occupied: tables.filter(t => t.status === 'occupied').length,
      free: tables.filter(t => t.status === 'free').length,
      requesting: tables.filter(t => t.status === 'requesting').length,
      preparing: tables.filter(t => t.status === 'preparing').length,
    };
  };

  const stats = getStatusStats();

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
              <h1 className="text-3xl font-bold text-foreground">Vista de Meseros</h1>
              <p className="text-muted-foreground mt-1">Gestiona mesas y atencion al cliente • Arrastra mesas para reorganizar</p>
            </div>
          </div>
          <button className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity duration-200 text-sm font-medium flex items-center gap-2 shadow-sm-soft">
            <Plus size={18} />
            Agregar Mesa
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs font-semibold text-green-700 mb-1">Mesas Libres</p>
            <p className="text-2xl font-bold text-green-900">{stats.free}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-semibold text-blue-700 mb-1">Ocupadas</p>
            <p className="text-2xl font-bold text-blue-900">{stats.occupied}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-xs font-semibold text-orange-700 mb-1">Solicitando</p>
            <p className="text-2xl font-bold text-orange-900">{stats.requesting}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-xs font-semibold text-purple-700 mb-1">En Preparacion</p>
            <p className="text-2xl font-bold text-purple-900">{stats.preparing}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-muted-foreground" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as TableStatusType | 'all')}
              className="px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input text-sm"
            >
              <option value="all">Todas las Mesas</option>
              <option value="free">Libre</option>
              <option value="occupied">Ocupada</option>
              <option value="requesting">Solicitando</option>
              <option value="preparing">En Preparacion</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetLayout}
              className="px-3 py-2 border border-border rounded-lg hover:bg-secondary transition-colors duration-200 text-sm font-medium flex items-center gap-2"
              title="Restaurar diseno inicial"
            >
              <RotateCcw size={16} />
              Restaurar Plano
            </button>
            <button
              onClick={() => setShowLegend(!showLegend)}
              className="px-3 py-2 border border-border rounded-lg hover:bg-secondary transition-colors duration-200 text-sm font-medium flex items-center gap-2"
            >
              {showLegend ? <EyeOff size={16} /> : <Eye size={16} />}
              {showLegend ? 'Ocultar' : 'Mostrar'} Leyenda
            </button>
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

          {/* Legend */}
          {showLegend && (
            <div className="bg-white rounded-lg border border-border p-4 shadow-sm-soft animate-slideInUp">
              <h3 className="font-semibold text-foreground mb-3">Leyenda de Estados de Mesa</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-100 border-2 border-green-300 rounded"></div>
                  <span className="text-sm text-foreground">Libre</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-100 border-2 border-blue-300 rounded"></div>
                  <span className="text-sm text-foreground">Ocupada</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-orange-100 border-2 border-orange-400 rounded animate-pulse"></div>
                  <span className="text-sm text-foreground">Solicitando</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-100 border-2 border-purple-300 rounded"></div>
                  <span className="text-sm text-foreground">En Preparacion</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">Tip: Arrastra y suelta mesas para reorganizar el plano</p>
            </div>
          )}

          {/* Floor Plan */}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4">Plano de Mesas</h2>
            <FloorPlanGrid
              tables={filteredTables}
              onTableClick={handleTableClick}
              onTablesReorder={handleTablesReorder}
            />

            {filteredTables.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-border">
                <p className="text-muted-foreground">No hay mesas con este estado</p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-border p-6 shadow-sm-soft animate-slideInUp">
            <h2 className="text-lg font-bold text-foreground mb-4">Acciones Rapidas</h2>
            <div className="grid grid-cols-3 gap-4">
              <button className="px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border">
                Limpiar Todas las Mesas
              </button>
              <button className="px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border">
                Imprimir Cuenta
              </button>
              <button className="px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border">
                Solicitar Apoyo
              </button>
            </div>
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
          onClose={() => setShowModal(false)}
          onStatusChange={handleStatusChange}
        />
      )}
    </div>
  );
}
