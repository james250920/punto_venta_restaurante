import { LayoutDashboard, UtensilsCrossed, ChefHat, Users, QrCode, BarChart3, Settings, User, LogOut, CircleDollarSign } from 'lucide-react';
import { useState } from 'react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const [selectedBranch, setSelectedBranch] = useState('Sede Miraflores');

  const navItems = [
    { id: 'dashboard', label: 'Panel', icon: LayoutDashboard },
    { id: 'menu', label: 'Menu e Inventario', icon: UtensilsCrossed },
    { id: 'kds', label: 'KDS Cocina', icon: ChefHat },
    { id: 'server', label: 'Mesero Operativo', icon: Users },
    { id: 'cashier', label: 'Modulo de Caja', icon: CircleDollarSign },
    { id: 'qr', label: 'Admin Mesas y QR', icon: QrCode },
    { id: 'reports', label: 'Reportes', icon: BarChart3 },
  ];

  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-60 bg-sidebar border-r border-sidebar-border md:flex flex-col shadow-md-soft">
      {/* Header */}
      <div className="p-6 border-b border-sidebar-border">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <UtensilsCrossed size={20} className="text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-sidebar-foreground">GastroFlow</h1>
        </div>
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-sidebar-foreground/70">Sucursal:</label>
          <select
            value={selectedBranch}
            onChange={(e) => setSelectedBranch(e.target.value)}
            className="flex-1 px-3 py-2 text-sm bg-background text-foreground border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200"
          >
            <option>Sede Miraflores</option>
            <option>Sede San Isidro</option>
            <option>Sede Barranco</option>
          </select>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {navItems.map((item, idx) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm-soft'
                  : 'text-sidebar-foreground hover:bg-secondary'
              }`}
              style={{ animationDelay: `${idx * 30}ms` }}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Divider */}
      <div className="px-4 py-2">
        <div className="h-px bg-sidebar-border" />
      </div>

      {/* Footer */}
      <div className="p-4 space-y-3">
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-secondary transition-all duration-200">
          <User size={20} />
          <span>Perfil</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-secondary transition-all duration-200">
          <Settings size={20} />
          <span>Configuracion</span>
        </button>
        <button className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-sidebar-foreground hover:bg-secondary transition-all duration-200">
          <LogOut size={20} />
          <span>Cerrar sesion</span>
        </button>
      </div>
    </aside>
  );
}
