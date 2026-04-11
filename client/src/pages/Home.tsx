import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import MenuInventoryView from '@/components/MenuInventoryView';
import DashboardView from '@/components/DashboardView';
import ChefKDSView from '@/components/ChefKDSView';
import WaiterView from '@/components/WaiterView';
import CashierView from '@/components/CashierView';
import QRMenusView from '../components/QRMenusView';
import { initialMenuItems } from '@/data/menuItems';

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
          <div className="flex-1 ml-60 h-screen flex items-center justify-center bg-background">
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
    <div className="flex h-screen bg-background">
      <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
      {renderContent()}
    </div>
  );
}
