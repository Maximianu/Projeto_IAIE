import { useState, useEffect } from 'react';
import { LogOut, TrendingUp, BarChart3, Activity, ArrowLeft, Package, Euro, UserCheck, Layout, Settings, PlusCircle, MinusCircle, RefreshCw, Users } from 'lucide-react';
import { Ticket } from '../../App';
import { WarehouseManager } from './WarehouseManager';
import { toast } from 'sonner@2.0.3';

const TICKET_IDS = {
  STANDARD: '218271400',
  VIP: '220713500'
};

interface AdminDashboardProps {
  tickets: Ticket[];
  stats: {
    checkIns: number;
    rooms: number;
    avgPrice: number;
    revenue: number;
  };
  onLogout: () => void;
}

export function AdminDashboard({ tickets, stats, onLogout }: AdminDashboardProps) {
  // 1. Changed activeTab initial state to 'monitor'
  const [activeTab, setActiveTab] = useState<'monitor' | 'warehouse' | 'control-stock'>('monitor');

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <header className="bg-gray-800 border-b border-gray-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button onClick={onLogout} className="flex items-center gap-2 px-3 py-2 bg-gray-700 text-white rounded-lg hover:bg-gray-600 transition-colors">
                <ArrowLeft className="w-4 h-4" /> Voltar
              </button>
              <div>
                <h1 className="text-white flex items-center gap-2 font-bold text-xl">
                  <BarChart3 className="w-6 h-6 text-purple-400" /> Dashboard Administrativo
                </h1>
                <p className="text-purple-300 text-sm">Discoteca Luxe - Painel de Controlo</p>
              </div>
            </div>
            <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">
              <LogOut className="w-4 h-4" /> Sair
            </button>
          </div>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-blue-500/10 rounded-lg"><UserCheck className="w-6 h-6 text-blue-400" /></div>
              <div>
                <p className="text-gray-400 text-sm">Check-ins Realizados</p>
                <p className="text-2xl font-bold text-white">{stats.checkIns}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-green-500/10 rounded-lg"><Euro className="w-6 h-6 text-green-400" /></div>
              <div>
                <p className="text-gray-400 text-sm">Receita Total</p>
                <p className="text-2xl font-bold text-white">{stats.revenue.toLocaleString('pt-PT', { style: 'currency', currency: 'EUR' })}</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 shadow-xl">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-yellow-500/10 rounded-lg"><Layout className="w-6 h-6 text-yellow-400" /></div>
              <div>
                <p className="text-gray-400 text-sm">Salas Ativas</p>
                <p className="text-2xl font-bold text-white">{stats.rooms}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-gray-800 border-b border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-1 overflow-x-auto">
            <button onClick={() => setActiveTab('monitor')} className={`flex items-center gap-2 px-6 py-4 transition-all whitespace-nowrap ${activeTab === 'monitor' ? 'bg-purple-900 text-white border-b-2 border-purple-400' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}>
              <TrendingUp className="w-5 h-5" /> Monitorização
            </button>
            <button onClick={() => setActiveTab('warehouse')} className={`flex items-center gap-2 px-6 py-4 transition-all whitespace-nowrap ${activeTab === 'warehouse' ? 'bg-purple-900 text-white border-b-2 border-purple-400' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}>
              <Package className="w-5 h-5" /> Movimentar Entre Salas
            </button>
            <button onClick={() => setActiveTab('control-stock')} className={`flex items-center gap-2 px-6 py-4 transition-all whitespace-nowrap ${activeTab === 'control-stock' ? 'bg-purple-900 text-white border-b-2 border-purple-400' : 'text-gray-400 hover:text-white hover:bg-gray-700'}`}>
              <Activity className="w-5 h-5" /> Controlar Stock
            </button>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Swapped Statistics for Monitorization */}
        {activeTab === 'monitor' && <Monitorization />}
        {activeTab === 'warehouse' && <WarehouseManager />}
        {activeTab === 'control-stock' && <StockController />}
      </main>
    </div>
  );
}

// --- UPDATED MONITORIZATION COMPONENT WITH TOTALS ---
function Monitorization() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchData = async () => {
    setIsRefreshing(true);
    try {
      // 1. Fetch Warehouses, Standard Stock, and VIP Stock simultaneously
      const [whRes, stdRes, vipRes] = await Promise.all([
        fetch('http://193.136.11.144:5614/webhook/GetAll_Warehouse'),
        fetch('http://193.136.11.144:5614/webhook/Get_Product', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_id: '218271400' })
        }),
        fetch('http://193.136.11.144:5614/webhook/Get_Product', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_id: '220713500' })
        })
      ]);

      const warehouses = await whRes.json();
      const stdData = await stdRes.json();
      const vipData = await vipRes.json();

      if (Array.isArray(warehouses)) {
        // 2. Map warehouses and merge stock data based on warehouse_id
        const mergedRooms = warehouses
          .filter((wh: any) => wh.title !== "Reception")
          .map((wh: any) => {
            // Find stock for this specific warehouse in the product response arrays
            const stdStockObj = stdData.warehouses?.find((w: any) => w.warehouse_id === wh.warehouse_id);
            const vipStockObj = vipData.warehouses?.find((w: any) => w.warehouse_id === wh.warehouse_id);

            return {
              id: wh.warehouse_id,
              name: wh.title,
              standard: stdStockObj ? stdStockObj.stock : 0,
              vip: vipStockObj ? vipStockObj.stock : 0
            };
          });

        setRooms(mergedRooms);
      }
    } catch (error) {
      console.error("Monitoring Fetch Error:", error);
      toast.error('Erro ao atualizar dados de ocupação');
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const totalStandard = rooms.reduce((acc, room) => acc + room.standard, 0);
  const totalVip = rooms.reduce((acc, room) => acc + room.vip, 0);
  const grandTotal = totalStandard + totalVip;

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-white">
        <RefreshCw className="w-10 h-10 animate-spin text-purple-400 mb-4" />
        <p className="text-lg font-medium">A sincronizar lotação das salas...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Global Summary Card */}
      <div className="bg-gradient-to-r from-purple-800 to-indigo-900 rounded-2xl p-6 shadow-2xl border border-purple-500/30">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="p-4 bg-white/10 rounded-xl">
              <Users className="w-8 h-8 text-white" />
            </div>
            <div>
              <h2 className="text-white text-sm font-medium opacity-80 uppercase tracking-wider">Lotação Total Global</h2>
              <p className="text-4xl font-black text-white">{grandTotal}</p>
            </div>
          </div>
          
          <div className="flex gap-8 border-l border-white/20 pl-8">
            <div className="text-center">
              <p className="text-blue-300 text-xs uppercase font-bold">Total Standard</p>
              <p className="text-2xl font-bold text-white">{totalStandard}</p>
            </div>
            <div className="text-center">
              <p className="text-yellow-400 text-xs uppercase font-bold">Total VIP</p>
              <p className="text-2xl font-bold text-white">{totalVip}</p>
            </div>
          </div>

          <button 
            onClick={fetchData}
            disabled={isRefreshing}
            className={`p-3 rounded-full bg-white/10 hover:bg-white/20 transition-all ${isRefreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Room Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rooms.map((room) => (
          <div key={room.id} className="bg-gray-800 rounded-xl border border-gray-700 p-6 shadow-xl hover:border-purple-500 transition-all">
            <div className="flex items-center gap-3 mb-4 border-b border-gray-700 pb-3">
              <Layout className="w-6 h-6 text-purple-400" />
              <h3 className="text-xl font-bold text-white">{room.name}</h3>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between items-center bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
                <span className="text-gray-400 font-medium text-sm">Standard</span>
                <span className="text-xl font-mono font-bold text-blue-400">{room.standard}</span>
              </div>
              <div className="flex justify-between items-center bg-gray-900/50 p-3 rounded-lg border border-gray-700/50">
                <span className="text-gray-400 font-medium text-sm">VIP</span>
                <span className="text-xl font-mono font-bold text-yellow-400">{room.vip}</span>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-gray-700 flex justify-between items-center">
              <span className="text-xs text-gray-500 uppercase font-bold tracking-widest">Lotação da Sala</span>
              <span className="text-lg font-bold text-purple-300">
                {room.standard + room.vip}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// --- STOCK CONTROLLER COMPONENT ---
function StockController() {
  const [ticketType, setTicketType] = useState<'STANDARD' | 'VIP'>('STANDARD');
  const [qty, setQty] = useState<string>('0');
  const [op, setOp] = useState<'add' | 'sub'>('add'); 
  const [isProcessing, setIsProcessing] = useState(false);
  const [limits, setLimits] = useState({ STANDARD: 0, VIP: 0 });

  const fetchLimits = async () => {
    try {
      const response = await fetch('http://193.136.11.144:5614/webhook/Stock_Max');
      const data = await response.json();
      setLimits({
        STANDARD: data.Standard || 0,
        VIP: data.Vip || 0
      });
    } catch (error) {
      toast.error('Erro ao carregar limites de stock');
    }
  };

  useEffect(() => {
    fetchLimits();
  }, []);

  const handleStockUpdate = async () => {
    if (Number(qty) <= 0) {
      toast.error('Insira uma quantidade válida');
      return;
    }
    setIsProcessing(true);
    try {
      const response = await fetch('http://193.136.11.144:5614/webhook/Manage_Stock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: TICKET_IDS[ticketType],
          qty: qty,
          op: op 
        })
      });
      if (response.ok) {
        toast.success(`Stock atualizado!`);
        fetchLimits();
      }
    } catch (error) {
      toast.error('Erro no servidor');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Settings className="w-8 h-8 text-purple-600" />
          <h2 className="text-2xl font-bold text-gray-800">Ajustar Inventário Geral</h2>
        </div>
        <button onClick={fetchLimits} className="p-2 text-gray-400 hover:text-purple-600 transition-colors">
          <RefreshCw className="w-5 h-5" />
        </button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-100 text-center">
            <p className="text-xs text-purple-600 font-semibold uppercase">Stock Standard</p>
            <p className="text-xl font-bold text-purple-900">{limits.STANDARD}</p>
          </div>
          <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100 text-center">
            <p className="text-xs text-indigo-600 font-semibold uppercase">Stock VIP</p>
            <p className="text-xl font-bold text-indigo-900">{limits.VIP}</p>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Tipo de Bilhete</label>
          <div className="flex p-1 bg-gray-100 rounded-xl">
            {(Object.keys(TICKET_IDS) as Array<keyof typeof TICKET_IDS>).map((type) => (
              <button
                key={type}
                onClick={() => setTicketType(type)}
                className={`flex-1 py-3 rounded-lg transition-all ${
                  ticketType === type ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Operação</label>
            <select value={op} onChange={(e) => setOp(e.target.value as any)} className="w-full p-3 border rounded-lg bg-gray-50">
              <option value="add">Adicionar Stock (+)</option>
              <option value="sub">Remover Stock (-)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
            <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} className="w-full p-3 border rounded-lg bg-gray-50" placeholder="0" />
          </div>
        </div>

        <button onClick={handleStockUpdate} disabled={isProcessing} className="w-full py-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2">
          {isProcessing ? 'A Processar...' : <>{op === 'add' ? <PlusCircle /> : <MinusCircle />} Confirmar Alteração</>}
        </button>
      </div>
    </div>
  );
}