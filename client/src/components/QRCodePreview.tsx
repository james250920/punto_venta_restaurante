import { X, Download, Printer } from 'lucide-react';
import { MenuItem } from '@/types/menu';

interface QRCodePreviewProps {
  tableNumber: number;
  menuItems: MenuItem[];
  onClose: () => void;
}

export default function QRCodePreview({ tableNumber, menuItems, onClose }: QRCodePreviewProps) {
  const qrPublishedItems = menuItems.filter(
    (item) => item.showInQr && item.availableToday && item.inStock
  );

  // Simulated QR code - in a real app, you'd use a QR code library
  const generateQRCode = () => {
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=table-${tableNumber}`;
  };

  return (
    <div className="fixed top-6 right-6 w-80 bg-white rounded-lg shadow-xl border border-border z-40 animate-slideInRight">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-secondary rounded-t-lg">
        <div>
          <h3 className="font-bold text-foreground">QR de Menu Mesa {tableNumber}</h3>
          <p className="text-xs text-muted-foreground mt-1">Acceso al menu digital</p>
        </div>
        <button
          onClick={onClose}
          className="p-1 hover:bg-border rounded-lg transition-colors duration-200"
        >
          <X size={20} className="text-foreground" />
        </button>
      </div>

      {/* QR Code */}
      <div className="p-6 flex flex-col items-center gap-4">
        <div className="bg-secondary p-4 rounded-lg border border-border">
          <img
            src={generateQRCode()}
            alt={`Codigo QR para Mesa ${tableNumber}`}
            className="w-48 h-48 animate-fadeIn"
          />
        </div>

        <div className="w-full bg-secondary rounded-lg border border-border p-3">
          <p className="text-xs font-semibold text-foreground mb-2">
            Publicados en QR hoy: {qrPublishedItems.length}
          </p>
          <div className="max-h-28 overflow-auto space-y-1">
            {qrPublishedItems.length > 0 ? (
              qrPublishedItems.map((item) => (
                <div key={item.id} className="flex items-center justify-between text-xs text-foreground">
                  <span>{item.name}</span>
                  <span className="font-medium">S/. {item.price.toFixed(2)}</span>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground">No hay platos visibles en QR con los filtros actuales.</p>
            )}
          </div>
        </div>

        {/* Info */}
        <div className="text-center w-full">
          <p className="text-sm text-muted-foreground mb-4">
            Escanea para acceder al menu digital de la Mesa {tableNumber}
          </p>

          {/* Buttons */}
          <div className="flex gap-2">
            <button className="flex-1 px-3 py-2 border border-border text-foreground rounded-lg hover:bg-secondary transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2 hover:shadow-sm-soft">
              <Download size={16} />
              Descargar
            </button>
            <button className="flex-1 px-3 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-all duration-200 text-sm font-medium flex items-center justify-center gap-2 shadow-sm-soft hover:shadow-md-soft">
              <Printer size={16} />
              Imprimir
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
