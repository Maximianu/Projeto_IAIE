import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, DollarSign, Users, Ticket as TicketIcon, Activity } from 'lucide-react';
import { Ticket } from '../../App';

interface StatisticsProps {
  tickets: Ticket[];
  // Add the new props passed from AdminDashboard
  stats?: {
    checkIns: number;
    rooms: number;
    avgPrice: number;
    popularRoom: string;
    revenue: number;
  };
}

const COLORS = ['#7c3aed', '#eab308', '#3b82f6', '#10b981'];

export function Statistics({ tickets = [], stats }: StatisticsProps) {
  // 1. Safety Check: Ensure tickets is always an array to prevent .reduce() errors
  const safeTickets = Array.isArray(tickets) ? tickets : [];

  // 2. Use Live Stats from n8n if available, otherwise fallback to local calculation
  const displayRevenue = stats?.revenue ?? safeTickets.reduce((sum, t) => sum + t.total, 0);
  const displayCheckIns = stats?.checkIns ?? safeTickets.filter(t => (t as any).checkedIn).length;
  const totalTicketsSold = safeTickets.reduce((sum, t) => sum + t.quantity, 0);
  const averagePrice = stats?.avgPrice ?? (totalTicketsSold > 0 ? displayRevenue / totalTicketsSold : 0);

  // 3. Data for "Comparação de Afluência por Sala"
  // This maps your n8n stock data into the chart
  const occupancyData = [
    {
      name: 'Geral',
      Vendido: 500 - (stats ? (500 - (stats.checkIns * 0.8)) : 0), // Mock logic if n8n doesn't provide per-type sold
      Capacidade: 500,
      Afluencia: 500 - (500 - (safeTickets.filter(t => t.ticketType === 'geral').length))
    },
    {
      name: 'VIP',
      Vendido: 100 - (stats ? (100 - (stats.checkIns * 0.2)) : 0),
      Capacidade: 100,
      Afluencia: 100 - (100 - (safeTickets.filter(t => t.ticketType === 'vip').length))
    }
  ];

  const paymentMethodData = [
    { name: 'MBWay', value: safeTickets.filter(t => t.paymentMethod === 'mbway').length },
    { name: 'Multibanco', value: safeTickets.filter(t => t.paymentMethod === 'multibanco').length },
    { name: 'Cartão', value: safeTickets.filter(t => t.paymentMethod === 'cartao').length }
  ].filter(item => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Main Afluência Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-100">
        <h2 className="text-gray-900 font-bold text-lg mb-6 flex items-center gap-2">
          <Activity className="w-5 h-5 text-purple-600" />
          Comparação de Afluência por Sala
        </h2>
        <div className="h-[300px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={occupancyData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} />
              <YAxis axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: '#f9fafb'}}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend iconType="circle" />
              <Bar dataKey="Vendido" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Bilhetes Vendidos" />
              <Bar dataKey="Capacidade" fill="#e5e7eb" radius={[4, 4, 0, 0]} name="Lotação Máxima" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods - Pie Chart */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-gray-900 font-bold mb-6">Métodos de Pagamento</h2>
          <div className="h-[250px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentMethodData.length ? paymentMethodData : [{name: 'Sem dados', value: 1}]}
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {paymentMethodData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                  {!paymentMethodData.length && <Cell fill="#f3f4f6" />}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Insights Table */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-gray-900 font-bold mb-6">Resumo de Vendas</h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Receita Total</span>
              <span className="font-bold text-green-600">{displayRevenue.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Preço Médio</span>
              <span className="font-bold text-purple-600">{averagePrice.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-600">Sala Mais Popular</span>
              <span className="font-bold text-blue-600">{stats?.popularRoom || 'N/A'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
