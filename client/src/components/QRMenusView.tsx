import { useMemo, useState } from 'react';
import { QrCode, Store, Plus, RefreshCw, CheckCircle2, AlertCircle, Users } from 'lucide-react';
import { MenuItem } from '@/types/menu';

interface QRMenusViewProps {
  menuItems: MenuItem[];
}

interface TableEntry {
  id: string;
  number: number;
  code: string;
  name: string;
  capacity: number;
  zone: string;
  isActive: boolean;
  qrToken: string;
  lastQrGeneratedAt: number;
}

const buildToken = () => Math.random().toString(36).slice(2, 10).toUpperCase();

const createInitialTables = (): TableEntry[] =>
  Array.from({ length: 8 }, (_, index) => {
    const number = index + 1;
    return {
      id: `table-${number}`,
      number,
      code: `GF-MESA-${number.toString().padStart(2, '0')}`,
      name: `Mesa ${number}`,
      capacity: number <= 4 ? 4 : 6,
      zone: number <= 4 ? 'Salon Principal' : 'Terraza',
      isActive: true,
      qrToken: buildToken(),
      lastQrGeneratedAt: Date.now(),
    };
  });

const categoryOrder: Record<MenuItem['category'], number> = {
  Appetizer: 1,
  Main: 2,
  Drink: 3,
  Dessert: 4,
};

export default function QRMenusView({ menuItems }: QRMenusViewProps) {
  const [tables, setTables] = useState<TableEntry[]>(createInitialTables);
  const [selectedTableId, setSelectedTableId] = useState<string>('table-1');
  const [newTableName, setNewTableName] = useState('');
  const [newTableCapacity, setNewTableCapacity] = useState(4);
  const [newTableZone, setNewTableZone] = useState('Salon Principal');

  const selectedTable = tables.find((table) => table.id === selectedTableId) ?? tables[0];
  const appBaseUrl = import.meta.env.VITE_PUBLIC_APP_URL || window.location.origin;
  const isLocalhostBase = appBaseUrl.includes('localhost') || appBaseUrl.includes('127.0.0.1');

  const qrMenuItems = useMemo(() => {
    return menuItems
      .filter((item) => item.showInQr && item.availableToday)
      .sort((a, b) => categoryOrder[a.category] - categoryOrder[b.category]);
  }, [menuItems]);

  const inStockCount = qrMenuItems.filter((item) => item.inStock).length;
  const outOfStockCount = qrMenuItems.length - inStockCount;
  const activeTablesCount = tables.filter((table) => table.isActive).length;

  const getMenuUrl = (table: TableEntry) => {
    return `${appBaseUrl}/menu/${encodeURIComponent(table.code)}?token=${table.qrToken}`;
  };

  const getQrImageUrl = (table: TableEntry) => {
    const menuUrl = getMenuUrl(table);
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(menuUrl)}`;
  };

  const addTable = () => {
    const nextNumber = Math.max(...tables.map((table) => table.number), 0) + 1;
    const tableName = newTableName.trim() || `Mesa ${nextNumber}`;
    const code = `GF-MESA-${nextNumber.toString().padStart(2, '0')}`;

    const newTable: TableEntry = {
      id: `table-${nextNumber}`,
      number: nextNumber,
      code,
      name: tableName,
      capacity: newTableCapacity,
      zone: newTableZone,
      isActive: true,
      qrToken: buildToken(),
      lastQrGeneratedAt: Date.now(),
    };

    setTables((prev) => [...prev, newTable]);
    setSelectedTableId(newTable.id);
    setNewTableName('');
    setNewTableCapacity(4);
    setNewTableZone('Salon Principal');
  };

  const regenerateQr = (tableId: string) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? { ...table, qrToken: buildToken(), lastQrGeneratedAt: Date.now() }
          : table
      )
    );
  };

  const toggleTableActive = (tableId: string) => {
    setTables((prev) =>
      prev.map((table) =>
        table.id === tableId
          ? { ...table, isActive: !table.isActive }
          : table
      )
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-hidden">
      <div className="border-b border-border bg-gradient-to-br from-primary/10 to-white p-4 sm:p-6 shadow-sm-soft">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className="rounded-full bg-primary/20 p-3">
              <Store size={26} className="text-primary" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Administrador de Mesas y QR</h1>
              <p className="text-sm sm:text-base text-muted-foreground">Aqui el administrador crea mesas y genera su QR unico.</p>
            </div>
          </div>
          <div className="px-4 py-2 rounded-lg border border-primary/30 bg-primary/10 text-sm text-primary font-semibold">
            Flujo recomendado: Crear mesa → Generar QR → Imprimir/compartir
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <p className="text-xs font-semibold text-blue-700">Total mesas</p>
            <p className="text-2xl font-bold text-blue-900">{tables.length}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs font-semibold text-green-700">Mesas activas</p>
            <p className="text-2xl font-bold text-green-900">{activeTablesCount}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-xs font-semibold text-orange-700">Menu QR</p>
            <p className="text-2xl font-bold text-orange-900">{qrMenuItems.length}</p>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200">
            <p className="text-xs font-semibold text-emerald-700">Stock</p>
            <p className="text-2xl font-bold text-emerald-900">{inStockCount}</p>
          </div>
          <div className="p-3 bg-red-50 rounded-lg border border-red-200">
            <p className="text-xs font-semibold text-red-700">Sin stock</p>
            <p className="text-2xl font-bold text-red-900">{outOfStockCount}</p>
          </div>
        </div>

        {isLocalhostBase && (
          <div className="mt-4 p-3 rounded-lg border border-orange-300 bg-orange-50 text-sm text-orange-800">
            Aviso: el QR se genera con localhost. Para escanear desde celulares externos configura VITE_PUBLIC_APP_URL.
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
          <section className="xl:col-span-2 bg-white rounded-2xl border border-border p-4 sm:p-5 shadow-sm-soft">
            <div className="flex items-center gap-2 mb-4">
              <Users size={20} className="text-primary" />
              <h2 className="text-xl font-bold text-foreground">Mesas Registradas</h2>
            </div>

            <div className="bg-secondary rounded-xl border border-border p-4 mb-5">
              <h3 className="text-sm font-semibold text-foreground mb-3">Agregar nueva mesa</h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  value={newTableName}
                  onChange={(e) => setNewTableName(e.target.value)}
                  placeholder="Nombre (opcional)"
                  className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={newTableCapacity}
                  onChange={(e) => setNewTableCapacity(Number(e.target.value) || 1)}
                  className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                />
                <select
                  value={newTableZone}
                  onChange={(e) => setNewTableZone(e.target.value)}
                  className="px-3 py-2 rounded-lg border border-border bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option>Salon Principal</option>
                  <option>Terraza</option>
                  <option>VIP</option>
                  <option>Barra</option>
                </select>
                <button
                  onClick={addTable}
                  className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                >
                  <Plus size={16} /> Crear Mesa
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 max-h-[60vh] overflow-auto pr-1">
              {tables.map((table) => {
                const isSelected = selectedTable?.id === table.id;

                return (
                  <article
                    key={table.id}
                    className={`rounded-xl border p-4 transition-all ${
                      isSelected ? 'border-primary bg-primary/5' : 'border-border bg-white'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <h3 className="font-bold text-foreground">{table.name}</h3>
                        <p className="text-xs text-muted-foreground">{table.code}</p>
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-semibold ${
                          table.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {table.isActive ? 'Activa' : 'Inactiva'}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                      <p className="text-muted-foreground">Numero: <b className="text-foreground">{table.number}</b></p>
                      <p className="text-muted-foreground">Capacidad: <b className="text-foreground">{table.capacity}</b></p>
                      <p className="text-muted-foreground col-span-2">Zona: <b className="text-foreground">{table.zone}</b></p>
                      <p className="text-muted-foreground col-span-2">Ultimo QR: <b className="text-foreground">{new Date(table.lastQrGeneratedAt).toLocaleString('es-PE')}</b></p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => {
                          setSelectedTableId(table.id);
                          regenerateQr(table.id);
                        }}
                        className="px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold flex items-center gap-2 hover:opacity-90"
                      >
                        <RefreshCw size={14} /> Generar QR
                      </button>
                      <button
                        onClick={() => toggleTableActive(table.id)}
                        className="px-3 py-2 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        {table.isActive ? 'Desactivar' : 'Activar'}
                      </button>
                      <button
                        onClick={() => setSelectedTableId(table.id)}
                        className="px-3 py-2 rounded-lg border border-border text-xs font-semibold text-foreground hover:bg-secondary"
                      >
                        Ver QR
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="bg-white rounded-2xl border border-border p-4 sm:p-5 shadow-sm-soft flex flex-col">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-foreground flex items-center gap-2">
                <QrCode size={18} className="text-primary" />
                QR de {selectedTable?.name}
              </h2>
              <p className="text-xs text-muted-foreground mt-1">Escanea para abrir el menu publico de esta mesa.</p>
            </div>

            {selectedTable ? (
              <>
                <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 flex flex-col items-center">
                  <img
                    src={getQrImageUrl(selectedTable)}
                    alt={`QR ${selectedTable.name}`}
                    className="w-40 h-40 sm:w-48 sm:h-48 rounded bg-white p-2 border border-border"
                  />
                  <a
                    href={getMenuUrl(selectedTable)}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 text-sm font-semibold"
                  >
                    Probar URL de mesa
                  </a>
                </div>

                <div className="mt-4 space-y-2 text-xs">
                  <div className="p-3 rounded-lg bg-secondary border border-border">
                    <p className="text-muted-foreground mb-1">URL de menu</p>
                    <p className="text-foreground break-all font-medium">{getMenuUrl(selectedTable)}</p>
                  </div>
                  <div className="p-3 rounded-lg border border-border">
                    <p className="text-muted-foreground mb-1">Estado de publicacion</p>
                    <p className="flex items-center gap-2 font-semibold text-foreground">
                      {selectedTable.isActive ? <CheckCircle2 size={14} className="text-green-600" /> : <AlertCircle size={14} className="text-orange-600" />}
                      {selectedTable.isActive ? 'Mesa habilitada para pedidos' : 'Mesa deshabilitada'}
                    </p>
                  </div>
                </div>
              </>
            ) : (
              <div className="text-sm text-muted-foreground">No hay mesa seleccionada.</div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}