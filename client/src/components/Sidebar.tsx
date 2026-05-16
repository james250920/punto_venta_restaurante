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
    <div className="border-b flex flex-col items-center">
    {/* Contenedor de Logo y Nombre */}
      <div className="items-center">
        <img 
          src="/logo.svg" 
          alt="AllinchaSoft" 
          className="h-30 w-30" 
        />
        <p className="text-center">
          <span className="text-md ">AllinchaSoft</span><br />
        </p>
      </div>
    {/* Texto de contacto debajo */}
      <div className="p-2">
        <p className="text-xs text-sidebar-foreground/70 font-medium">
          Contacto: 99999999
        </p>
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
