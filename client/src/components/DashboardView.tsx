import { TrendingUp, Users, ShoppingCart, Clock } from 'lucide-react';

interface StatCard {
  title: string;
  value: string;
  change: string;
  icon: React.ReactNode;
  color: string;
}

export default function DashboardView() {
  const stats: StatCard[] = [
    {
      title: 'Pedidos Totales Hoy',
      value: '142',
      change: '+12% vs ayer',
      icon: <ShoppingCart size={24} />,
      color: 'text-blue-600',
    },
    {
      title: 'Mesas Activas',
      value: '18',
      change: '8 esperando comida',
      icon: <Users size={24} />,
      color: 'text-green-600',
    },
    {
      title: 'Tiempo Prom. de Preparacion',
      value: '12 min',
      change: '-2 min vs ayer',
      icon: <Clock size={24} />,
      color: 'text-orange-600',
    },
    {
      title: 'Ingresos de Hoy',
      value: 'S/. 3,240',
      change: '+18% vs ayer',
      icon: <TrendingUp size={24} />,
      color: 'text-green-600',
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background overflow-y-auto">
      {/* Header */}
      <div className="p-4 sm:p-6 border-b border-border bg-white">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Panel General</h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-1">Bienvenido de nuevo. Aqui tienes el resumen del restaurante.</p>
      </div>

      {/* Content */}
      <div className="flex-1 p-4 sm:p-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className="bg-white rounded-lg border border-border p-4 sm:p-6 shadow-sm-soft hover:shadow-md-soft transition-shadow duration-200 animate-slideInUp"
              style={{ animationDelay: `${idx * 50}ms` }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-lg bg-secondary ${stat.color}`}>
                  {stat.icon}
                </div>
              </div>
              <h3 className="text-sm font-medium text-muted-foreground mb-1">{stat.title}</h3>
              <p className="text-2xl font-bold text-foreground mb-2">{stat.value}</p>
              <p className="text-xs text-green-600">{stat.change}</p>
            </div>
          ))}
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Orders Chart */}
          <div className="lg:col-span-2 bg-white rounded-lg border border-border p-4 sm:p-6 shadow-sm-soft">
            <h2 className="text-lg font-bold text-foreground mb-4">Pedidos por Hora</h2>
            <div className="h-52 sm:h-64 flex items-end justify-around gap-1.5 sm:gap-2">
              {[40, 65, 45, 80, 55, 90, 70, 85, 60, 75].map((height, idx) => (
                <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-primary rounded-t-lg transition-all duration-200 hover:opacity-80"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-xs text-muted-foreground">{idx + 9}h</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Items */}
          <div className="bg-white rounded-lg border border-border p-4 sm:p-6 shadow-sm-soft">
            <h2 className="text-lg font-bold text-foreground mb-4">Platos Mas Vendidos</h2>
            <div className="space-y-3">
              {['Lomo Saltado', 'Ceviche', 'Causa Limeña', 'Ají de Gallina'].map((item, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <span className="text-sm text-foreground">{item}</span>
                  <span className="text-sm font-semibold text-primary">{45 - idx * 8} pedidos</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
