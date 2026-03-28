import { useMemo, useState } from 'react';
import { QrCode, Store, UtensilsCrossed, CheckCircle2, AlertCircle } from 'lucide-react';
import { MenuItem } from '@/types/menu';

interface QRMenusViewProps {
  menuItems: MenuItem[];
}

interface TableEntry {
  id: number;
  code: string;
}

const tables: TableEntry[] = Array.from({ length: 16 }, (_, index) => {
  const tableNumber = index + 1;
  return {
    id: tableNumber,
    code: `GF-MESA-${tableNumber.toString().padStart(2, '0')}`,
  };
});

const categoryOrder: Record<MenuItem['category'], number> = {
  Appetizer: 1,
  Main: 2,
  Drink: 3,
  Dessert: 4,
};

const categoryLabel: Record<MenuItem['category'], string> = {
  Appetizer: 'Entrada',
  Main: 'Fondo',
  Drink: 'Bebida',
  Dessert: 'Postre',
};

export default function QRMenusView({ menuItems }: QRMenusViewProps) {
  const [selectedTableId, setSelectedTableId] = useState<number>(1);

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

  const generateQrUrl = (tableCode: string) => {
    const menuUrl = `${appBaseUrl}/menu/${encodeURIComponent(tableCode)}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(menuUrl)}`;
  };

  const getMenuUrl = (tableCode: string) => {
    return `${appBaseUrl}/menu/${encodeURIComponent(tableCode)}`;
  };

  // Paleta de colores y detalles visuales
  const sectionTitleClass = "text-xl font-bold text-foreground mb-2 flex items-center gap-2";
  const divider = <div className="h-[2px] w-full bg-gradient-to-r from-primary/30 to-transparent my-4 rounded" />;

  return (
    <div className="flex-1 ml-60 h-screen flex flex-col bg-background overflow-hidden">
      {/* Header visual atractivo */}
      <div className="relative border-b border-border bg-gradient-to-br from-primary/10 to-white p-0 shadow-sm-soft">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 px-8 pt-8 pb-4">
          <div className="flex items-center gap-4">
            <div className="rounded-full bg-primary/20 p-4 shadow-lg">
              <QrCode size={48} className="text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-extrabold text-foreground mb-1">Menús QR por Mesa</h1>
              <p className="text-muted-foreground text-base">
                Cada mesa tiene un código único para identificar el origen del pedido.
              </p>
            </div>
          </div>
          <div className="px-5 py-3 rounded-xl border border-primary/30 bg-primary/10 text-base text-primary font-semibold shadow-sm">
            Menú del día igual para todas las mesas según checks de publicación QR
          </div>
        </div>
        {divider}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 px-8 pb-6">
          <div className="p-4 bg-blue-50 rounded-xl border border-blue-200 shadow-sm flex flex-col items-center">
            <span className="text-xs font-semibold text-blue-700 mb-1">Mesas con QR</span>
            <span className="text-3xl font-extrabold text-blue-900">{tables.length}</span>
          </div>
          <div className="p-4 bg-green-50 rounded-xl border border-green-200 shadow-sm flex flex-col items-center">
            <span className="text-xs font-semibold text-green-700 mb-1">Items en menú del día</span>
            <span className="text-3xl font-extrabold text-green-900">{qrMenuItems.length}</span>
          </div>
          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 shadow-sm flex flex-col items-center">
            <span className="text-xs font-semibold text-emerald-700 mb-1">En stock</span>
            <span className="text-3xl font-extrabold text-emerald-900">{inStockCount}</span>
          </div>
          <div className="p-4 bg-red-50 rounded-xl border border-red-200 shadow-sm flex flex-col items-center">
            <span className="text-xs font-semibold text-red-700 mb-1">Sin stock</span>
            <span className="text-3xl font-extrabold text-red-900">{outOfStockCount}</span>
          </div>
        </div>
        {isLocalhostBase && (
          <div className="mx-8 mt-2 mb-4 p-3 rounded-lg border border-orange-300 bg-orange-50 text-sm text-orange-800">
            <b>Aviso:</b> el QR se está generando con localhost. Desde un celular externo no abrirá.<br />
            Define <b>VITE_PUBLIC_APP_URL</b> con una URL accesible en red (ejemplo: http://192.168.x.x:3000).
          </div>
        )}
      </div>

      <div className="flex-1 overflow-auto p-6">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Sección de mesas y QR */}
          <section className="xl:col-span-2 bg-white rounded-2xl border border-border p-6 shadow-lg">
            <div className={sectionTitleClass}>
              <Store size={22} className="text-primary" />
              Mesas y códigos QR
            </div>
            {divider}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 max-h-[65vh] overflow-auto pr-1">
              {tables.map((table) => {
                const isSelected = table.id === selectedTableId;
                return (
                  <button
                    key={table.id}
                    onClick={() => setSelectedTableId(table.id)}
                    className={`p-4 rounded-xl border text-left transition-all duration-200 flex flex-col items-center gap-2 shadow-sm group ${
                      isSelected
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/30 scale-105'
                        : 'border-border bg-white hover:bg-primary/5 hover:scale-105'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full mb-1">
                      <span className="font-bold text-foreground text-lg">Mesa {table.id}</span>
                      <QrCode size={18} className="text-primary" />
                    </div>
                    <span className="text-xs text-muted-foreground mb-1">{table.code}</span>
                    <img
                      src={generateQrUrl(table.code)}
                      alt={`QR Mesa ${table.id}`}
                      className="w-full rounded border border-border bg-white shadow group-hover:shadow-lg transition-shadow"
                    />
                  </button>
                );
              })}
            </div>
          </section>

          {/* Sección preview mesa seleccionada */}
          <section className="bg-white rounded-2xl border border-border p-6 shadow-lg flex flex-col">
            <div className="mb-4">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2 mb-1">
                <QrCode size={22} /> Preview Mesa {selectedTable.id}
              </h2>
              <span className="text-sm text-muted-foreground">Código: <b>{selectedTable.code}</b></span>
            </div>
            <div className="p-4 rounded-xl border border-primary/30 bg-primary/5 mb-4 flex flex-col items-center">
              <img
                src={generateQrUrl(selectedTable.code)}
                alt={`QR principal de mesa ${selectedTable.id}`}
                className="w-40 h-40 rounded bg-white p-2 shadow"
              />
              <a
                href={getMenuUrl(selectedTable.code)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-primary text-primary-foreground hover:opacity-90 transition-opacity duration-200 text-base font-semibold shadow"
              >
                Probar menú de esta mesa
              </a>
            </div>       
          </section>
        </div>
      </div>
    </div>
  );
}
