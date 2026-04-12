import { AlertCircle, CheckCircle2, CircleDollarSign, CreditCard, Receipt, Store, Users } from 'lucide-react';
import { useMemo, useState } from 'react';

type SalesChannel = 'mesa' | 'mostrador';
type PaymentStatus = 'pending' | 'paid';
type PaymentMethod = 'efectivo' | 'tarjeta' | 'yape/plin';

interface BillItem {
  id: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

interface Bill {
  id: string;
  channel: SalesChannel;
  reference: string;
  customerName: string;
  openedAt: string;
  items: BillItem[];
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  paidAt?: string;
}

const IGV_RATE = 0.18;

const initialBills: Bill[] = [
  {
    id: 'B001',
    channel: 'mesa',
    reference: 'Mesa 2',
    customerName: 'Familia Ortega',
    openedAt: '15:30',
    items: [
      { id: '1', name: 'Lomo Saltado', quantity: 2, unitPrice: 28.5 },
      { id: '2', name: 'Arroz Blanco', quantity: 2, unitPrice: 8 },
    ],
    paymentStatus: 'pending',
    paymentMethod: 'efectivo',
  },
  {
    id: 'B002',
    channel: 'mesa',
    reference: 'Mesa 7',
    customerName: 'Mesa de empresa',
    openedAt: '16:10',
    items: [{ id: '3', name: 'Ceviche', quantity: 3, unitPrice: 18 }],
    paymentStatus: 'pending',
    paymentMethod: 'tarjeta',
  },
  {
    id: 'B003',
    channel: 'mostrador',
    reference: 'Pedido MC-103',
    customerName: 'Carlos M.',
    openedAt: '16:15',
    items: [
      { id: '4', name: 'Inca Kola', quantity: 2, unitPrice: 3.5 },
      { id: '5', name: 'Causa Limena', quantity: 1, unitPrice: 12 },
    ],
    paymentStatus: 'pending',
    paymentMethod: 'yape/plin',
  },
  {
    id: 'B004',
    channel: 'mesa',
    reference: 'Mesa 5',
    customerName: 'Grupo turista',
    openedAt: '15:45',
    items: [
      { id: '6', name: 'Aji de Gallina', quantity: 3, unitPrice: 22 },
      { id: '7', name: 'Chicha Morada', quantity: 3, unitPrice: 5 },
    ],
    paymentStatus: 'paid',
    paymentMethod: 'tarjeta',
    paidAt: '16:22',
  },
];

const getBillSubtotal = (bill: Bill) => bill.items.reduce((acc, item) => acc + item.quantity * item.unitPrice, 0);

export default function CashierView() {
  const [bills, setBills] = useState(initialBills);
  const [filter, setFilter] = useState<'all' | SalesChannel>('all');

  const visibleBills = useMemo(() => {
    if (filter === 'all') {
      return bills;
    }

    return bills.filter((bill) => bill.channel === filter);
  }, [bills, filter]);

  const totals = useMemo(() => {
    const pendingBills = visibleBills.filter((bill) => bill.paymentStatus === 'pending');
    const paidBills = visibleBills.filter((bill) => bill.paymentStatus === 'paid');

    const pendingAmount = pendingBills.reduce((acc, bill) => acc + getBillSubtotal(bill) * (1 + IGV_RATE), 0);
    const paidAmount = paidBills.reduce((acc, bill) => acc + getBillSubtotal(bill) * (1 + IGV_RATE), 0);

    return {
      pendingCount: pendingBills.length,
      paidCount: paidBills.length,
      pendingAmount,
      paidAmount,
    };
  }, [visibleBills]);

  const handleMethodChange = (billId: string, paymentMethod: PaymentMethod) => {
    setBills((prev) =>
      prev.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              paymentMethod,
            }
          : bill,
      ),
    );
  };

  const handleMarkAsPaid = (billId: string) => {
    const paidAt = new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' });

    setBills((prev) =>
      prev.map((bill) =>
        bill.id === billId
          ? {
              ...bill,
              paymentStatus: 'paid',
              paidAt,
            }
          : bill,
      ),
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-hidden">
      <div className="border-b border-border bg-white p-4 sm:p-6 shadow-sm-soft">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 sm:p-3 rounded-lg bg-primary">
              <CircleDollarSign size={22} className="text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Modulo de Caja</h1>
              <p className="text-sm sm:text-base text-muted-foreground mt-1">Controla cuentas por mesa y ventas de mostrador en un solo panel.</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-1 bg-secondary/50 w-full xl:w-auto">
            <button
              onClick={() => setFilter('all')}
              className={`px-3 py-2 text-sm rounded-md transition-colors ${
                filter === 'all' ? 'bg-white text-foreground shadow-sm-soft' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Todas
            </button>
            <button
              onClick={() => setFilter('mesa')}
              className={`px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-2 ${
                filter === 'mesa' ? 'bg-white text-foreground shadow-sm-soft' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Users size={16} />
              Por mesa
            </button>
            <button
              onClick={() => setFilter('mostrador')}
              className={`px-3 py-2 text-sm rounded-md transition-colors flex items-center gap-2 ${
                filter === 'mostrador' ? 'bg-white text-foreground shadow-sm-soft' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Store size={16} />
              Mostrador
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
          <div className="p-3 bg-secondary rounded-lg border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Cuentas pendientes</p>
            <p className="text-2xl font-bold text-foreground">{totals.pendingCount}</p>
          </div>
          <div className="p-3 bg-secondary rounded-lg border border-border">
            <p className="text-xs font-semibold text-muted-foreground mb-1">Cuentas cobradas</p>
            <p className="text-2xl font-bold text-foreground">{totals.paidCount}</p>
          </div>
          <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
            <p className="text-xs font-semibold text-orange-700 mb-1">Pendiente por cobrar</p>
            <p className="text-2xl font-bold text-orange-900">S/. {totals.pendingAmount.toFixed(2)}</p>
          </div>
          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <p className="text-xs font-semibold text-green-700 mb-1">Cobrado</p>
            <p className="text-2xl font-bold text-green-900">S/. {totals.paidAmount.toFixed(2)}</p>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
          {visibleBills.map((bill) => {
            const subtotal = getBillSubtotal(bill);
            const igv = subtotal * IGV_RATE;
            const total = subtotal + igv;
            const isPending = bill.paymentStatus === 'pending';

            return (
              <article key={bill.id} className="bg-white border border-border rounded-xl p-5 shadow-sm-soft animate-slideInUp">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Cuenta {bill.id}</p>
                    <h2 className="text-xl font-bold text-foreground">{bill.reference}</h2>
                    <p className="text-sm text-muted-foreground">{bill.customerName} • Apertura {bill.openedAt}</p>
                  </div>
                  {isPending ? (
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-orange-100 text-orange-800">
                      <AlertCircle size={14} />
                      Pendiente
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
                      <CheckCircle2 size={14} />
                      Cobrado {bill.paidAt ? `(${bill.paidAt})` : ''}
                    </span>
                  )}
                </div>

                <div className="rounded-lg border border-border divide-y divide-border mb-4">
                  {bill.items.map((item) => (
                    <div key={item.id} className="px-4 py-3 flex items-center justify-between text-sm">
                      <span className="text-foreground">{item.quantity}x {item.name}</span>
                      <span className="font-semibold text-foreground">S/. {(item.quantity * item.unitPrice).toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-2 mb-4 text-sm">
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>S/. {subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span>IGV (18%)</span>
                    <span>S/. {igv.toFixed(2)}</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-foreground text-base pt-1 border-t border-border">
                    <span>Total</span>
                    <span>S/. {total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1">
                    <label className="text-xs font-semibold text-muted-foreground mb-1 block">Metodo de pago</label>
                    <select
                      disabled={!isPending}
                      value={bill.paymentMethod}
                      onChange={(e) => handleMethodChange(bill.id, e.target.value as PaymentMethod)}
                      className="w-full px-3 py-2 text-sm border border-border rounded-md bg-background disabled:opacity-70"
                    >
                      <option value="efectivo">Efectivo</option>
                      <option value="tarjeta">Tarjeta</option>
                      <option value="yape/plin">Yape / Plin</option>
                    </select>
                  </div>
                  <button
                    disabled={!isPending}
                    onClick={() => handleMarkAsPaid(bill.id)}
                    className="px-4 py-2 sm:mt-5 rounded-md text-sm font-semibold bg-primary text-primary-foreground disabled:opacity-50 disabled:cursor-not-allowed hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                  >
                    <CreditCard size={16} />
                    Cobrar
                  </button>
                  <button
                    className="px-3 py-2 sm:mt-5 rounded-md text-sm font-medium border border-border hover:bg-secondary transition-colors"
                  >
                    <Receipt size={16} />
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {visibleBills.length === 0 && (
          <div className="h-full min-h-[260px] rounded-lg border border-dashed border-border bg-white flex items-center justify-center text-muted-foreground">
            No hay cuentas para este filtro.
          </div>
        )}
      </div>
    </div>
  );
}
