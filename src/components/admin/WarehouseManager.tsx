import { useState, useEffect } from 'react';
import { Package, ArrowRight, CheckCircle2, User, Star } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

// Replace these with your actual Moloni Child Product IDs
const TICKET_IDS = {
  STANDARD: '218271400', 
  VIP: '220713500'
};

interface Warehouse {
  title: string;
  warehouse_id: string;
}

export function WarehouseManager() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [origem, setOrigem] = useState<string>('');
  const [destino, setDestino] = useState<string>('');
  const [origem_cod, setOrigem_cod] = useState<string>('');
  const [destino_cod, setDestino_cod] = useState<string>('');
  const [ticketType, setTicketType] = useState<'STANDARD' | 'VIP'>('STANDARD');
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    fetchWarehouses();
  }, []);

  const fetchWarehouses = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('http://193.136.11.144:5614/webhook/GetAll_Warehouse');
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      const data = await response.json();
      setWarehouses(data);
      // Inside fetchWarehouses
      if (data.length >= 2) {
        setOrigem(data[0].warehouse_id);
        setOrigem_cod(data[0].code);
        
        setDestino(data[1].warehouse_id); // Start with different destination
        setDestino_cod(data[1].code);
      }
    } catch (error) {
      toast.error('Erro ao carregar warehouses');
    } finally {
      setIsLoading(false);
    }
  };

  const handleOrigemChange = (id: string) => {
    // Convert string ID to Number for comparison
    const warehouse = warehouses.find(w => Number(w.warehouse_id) === Number(id));
    if (warehouse) {
      setOrigem(id);
      setOrigem_cod((warehouse as any).code); // Use as any if 'code' isn't in your Interface
    }
  };

  const handleDestinoChange = (id: string) => {
    // Convert string ID to Number for comparison
    const warehouse = warehouses.find(w => Number(w.warehouse_id) === Number(id));
    if (warehouse) {
      setDestino(id);
      setDestino_cod((warehouse as any).code);
    }
  };

  const handleMove = async () => {
    if (origem === destino) {
      toast.error('Origem e destino não podem ser iguais');
      return;
    }

    setIsProcessing(true);
    try {
      const response = await fetch('http://193.136.11.144:5614/webhook/Move_Between_Warehouses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origem,
          origem_cod,
          destino,
          destino_cod,
          product_id: TICKET_IDS[ticketType] // Automatically sends the correct ID
        })
      });

      if (!response.ok) throw new Error('Erro no servidor');
      toast.success(`${ticketType} movido com sucesso!`);
    } catch (error) {
      toast.error('Erro ao processar movimento');
    } finally {
      setIsProcessing(false);
    }
  };

  if (isLoading) return <div className="p-8 text-center">A carregar...</div>;

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Package className="w-8 h-8 text-purple-600" />
        <h2 className="text-2xl font-bold text-gray-800">Controlo de Acessos</h2>
      </div>

      {/* Ticket Type Selector */}
      <div className="mb-8">
        <label className="block text-sm font-medium text-gray-700 mb-3">Tipo de Bilhete</label>
        <div className="flex p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => setTicketType('STANDARD')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all ${
              ticketType === 'STANDARD' ? 'bg-white shadow-md text-purple-600' : 'text-gray-500'
            }`}
          >
            <User className="w-4 h-4" /> Standard
          </button>
          <button
            onClick={() => setTicketType('VIP')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg transition-all ${
              ticketType === 'VIP' ? 'bg-purple-600 text-white shadow-md' : 'text-gray-500'
            }`}
          >
            <Star className="w-4 h-4" /> VIP
          </button>
        </div>
      </div>

      {/* Warehouse Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">De: (Origem)</label>
          <select 
            value={origem} // Added to link to state
            onChange={(e) => handleOrigemChange(e.target.value)} 
            className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-purple-500 outline-none"
          >
            {warehouses.map(w => (
              <option key={w.warehouse_id} value={w.warehouse_id}>
                {w.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Para: (Destino)</label>
          <select 
            value={destino} // Added to link to state
            onChange={(e) => handleDestinoChange(e.target.value)}
            className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-purple-500 outline-none"
          >
            {warehouses.map(w => (
              <option key={w.warehouse_id} value={w.warehouse_id}>
                {w.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        onClick={handleMove}
        disabled={isProcessing}
        className="w-full py-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
      >
        {isProcessing ? 'A Processar...' : <><CheckCircle2 /> Confirmar Entrada</>}
      </button>
    </div>
  );
}