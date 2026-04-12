import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import MenuInventoryView from '@/components/MenuInventoryView';
import DashboardView from '@/components/DashboardView';
import ChefKDSView from '@/components/ChefKDSView';
import WaiterView from '@/components/WaiterView';
import CashierView from '@/components/CashierView';
import QRMenusView from '../components/QRMenusView';
import { initialMenuItems } from '@/data/menuItems';

const mobileTabs = [
  { id: 'dashboard', label: 'Panel' },
  { id: 'menu', label: 'Menu e Inventario' },
  { id: 'kds', label: 'KDS Cocina' },
  { id: 'server', label: 'Mesero Operativo' },
  { id: 'cashier', label: 'Modulo de Caja' },
  { id: 'qr', label: 'Admin Mesas y QR' },
  { id: 'reports', label: 'Reportes' },
];

export default function Home() {
  const [activeTab, setActiveTab] = useState('menu');
  const [menuItems, setMenuItems] = useState(initialMenuItems);

  const renderContent = () => {
    switch (activeTab) {
      case 'menu':
        return <MenuInventoryView menuItems={menuItems} onMenuItemsChange={setMenuItems} />;
      case 'dashboard':
        return <DashboardView />;
      case 'kds':
        return <ChefKDSView />;
      case 'server':
        return <WaiterView menuItems={menuItems} />;
      case 'cashier':
        return <CashierView />;
      case 'qr':
        return <QRMenusView menuItems={menuItems} />;
      case 'reports':
        return (
          <div className="min-h-screen flex items-center justify-center bg-background p-4">
            <div className="text-center animate-slideInUp">
              <h2 className="text-3xl font-bold text-foreground mb-2">Reportes</h2>
              <p className="text-muted-foreground">Vista de reportes disponible pronto</p>
            </div>
          </div>
        );
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />

      <div className="md:hidden sticky top-0 z-20 border-b border-border bg-white p-3 shadow-sm-soft">
        <label className="text-xs font-semibold text-muted-foreground">Modulo activo</label>
        <select
          value={activeTab}
          onChange={(e) => setActiveTab(e.target.value)}
          className="mt-1 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm"
        >
          {mobileTabs.map((tab) => (
            <option key={tab.id} value={tab.id}>
              {tab.label}
            </option>
          ))}
        </select>
      </div>

      <main className="min-h-screen md:pl-60">{renderContent()}</main>
    </div>
  );
}
