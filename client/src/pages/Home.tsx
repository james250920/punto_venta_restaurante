import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import MenuInventoryView from '@/components/MenuInventoryView';
import DashboardView from '@/components/DashboardView';
import ChefKDSView from '@/components/ChefKDSView';
import WaiterView from '@/components/WaiterView';
import ChefKDSPanel from '@/components/ChefKDSPanel';
import QRCodePreview from '@/components/QRCodePreview';
import { initialMenuItems } from '@/data/menuItems';

export default function Home() {
  const [activeTab, setActiveTab] = useState('menu');
  const [showQRPreview, setShowQRPreview] = useState(true);
  const [showKDSPanel, setShowKDSPanel] = useState(true);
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
        return <WaiterView />;
      case 'qr':
        return (
          <div className="flex-1 ml-60 h-screen flex items-center justify-center bg-background">
            <div className="text-center animate-slideInUp">
              <h2 className="text-3xl font-bold text-foreground mb-2">Menus QR</h2>
              <p className="text-muted-foreground">Vista de menus QR disponible pronto</p>
            </div>
          </div>
        );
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

      {/* Floating Panels */}
      {activeTab === 'qr' && showQRPreview && (
        <QRCodePreview
          tableNumber={12}
          menuItems={menuItems}
          onClose={() => setShowQRPreview(false)}
        />
      )}
      {activeTab === 'kds' && showKDSPanel && <ChefKDSPanel />}
    </div>
  );
}
