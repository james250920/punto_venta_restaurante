import { Plus, Filter, Eye, EyeOff, RotateCcw } from 'lucide-react';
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

export default function ServerView() {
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
    setNotificationMessage('Floor plan updated successfully!');
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 3000);
  };

  const handleResetLayout = () => {
    setTables(mockTables);
    setNotificationMessage('Floor plan reset to default layout');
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
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="border-b border-border bg-white p-4 sm:p-6 shadow-sm-soft">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Server View</h1>
            <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage restaurant floor and table status • Drag tables to reorganize layout</p>
          </div>
          <button className="w-full sm:w-auto px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity duration-200 text-sm font-medium flex items-center justify-center gap-2 shadow-sm-soft">
            <Plus size={18} />
            Add Table
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-6">
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs font-semibold text-green-700 mb-1">Free Tables</p>
            <p className="text-2xl font-bold text-green-900">{stats.free}</p>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-semibold text-blue-700 mb-1">Occupied</p>
            <p className="text-2xl font-bold text-blue-900">{stats.occupied}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-xs font-semibold text-orange-700 mb-1">Requesting</p>
            <p className="text-2xl font-bold text-orange-900">{stats.requesting}</p>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-xs font-semibold text-purple-700 mb-1">Preparing</p>
            <p className="text-2xl font-bold text-purple-900">{stats.preparing}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-2">
            <Filter size={18} className="text-muted-foreground" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as TableStatusType | 'all')}
              className="w-full sm:w-auto px-3 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary bg-input text-sm"
            >
              <option value="all">All Tables</option>
              <option value="free">Free</option>
              <option value="occupied">Occupied</option>
              <option value="requesting">Requesting</option>
              <option value="preparing">Preparing</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleResetLayout}
              className="px-3 py-2 border border-border rounded-lg hover:bg-secondary transition-colors duration-200 text-sm font-medium flex items-center gap-2"
              title="Reset to default layout"
            >
              <RotateCcw size={16} />
              Reset Layout
            </button>
            <button
              onClick={() => setShowLegend(!showLegend)}
              className="px-3 py-2 border border-border rounded-lg hover:bg-secondary transition-colors duration-200 text-sm font-medium flex items-center gap-2"
            >
              {showLegend ? <EyeOff size={16} /> : <Eye size={16} />}
              {showLegend ? 'Hide' : 'Show'} Legend
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-4 sm:p-6">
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
              <h3 className="font-semibold text-foreground mb-3">Table Status Legend</h3>
              <div className="grid grid-cols-4 gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-green-100 border-2 border-green-300 rounded"></div>
                  <span className="text-sm text-foreground">Free</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-blue-100 border-2 border-blue-300 rounded"></div>
                  <span className="text-sm text-foreground">Occupied</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-orange-100 border-2 border-orange-400 rounded animate-pulse"></div>
                  <span className="text-sm text-foreground">Requesting</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 bg-purple-100 border-2 border-purple-300 rounded"></div>
                  <span className="text-sm text-foreground">Preparing</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-3">💡 Tip: Drag and drop tables to reorganize your floor plan</p>
            </div>
          )}

          {/* Floor Plan */}
          <div>
            <h2 className="text-lg font-bold text-foreground mb-4">Floor Plan</h2>
            <FloorPlanGrid
              tables={filteredTables}
              onTableClick={handleTableClick}
              onTablesReorder={handleTablesReorder}
            />

            {filteredTables.length === 0 && (
              <div className="text-center py-12 bg-white rounded-lg border border-border">
                <p className="text-muted-foreground">No tables with this status</p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-border p-6 shadow-sm-soft animate-slideInUp">
            <h2 className="text-lg font-bold text-foreground mb-4">Quick Actions</h2>
            <div className="grid grid-cols-3 gap-4">
              <button className="px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border">
                Clear All Tables
              </button>
              <button className="px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border">
                Print Floor Plan
              </button>
              <button className="px-4 py-3 bg-secondary text-foreground rounded-lg hover:bg-muted transition-colors duration-200 text-sm font-medium border border-border">
                Export Report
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
