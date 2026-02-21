import { useState } from 'react';
import { Settings, PlusCircle, MinusCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

const TICKET_IDS = {
  STANDARD: '218271400',
  VIP: '220713500'
};

export function StockController() {
  const [ticketType, setTicketType] = useState<'STANDARD' | 'VIP'>('STANDARD');
  const [qty, setQty] = useState<string>('0');
  const [op, setOp] = useState<'add' | 'sub'>('add');
  const [isProcessing, setIsProcessing] = useState(false);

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

      if (!response.ok) throw new Error();
      toast.success(`Stock atualizado: ${op === 'add' ? '+' : '-'}${qty} em ${ticketType}`);
    } catch (error) {
      toast.error('Erro ao comunicar com o Moloni');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Settings className="w-8 h-8 text-purple-600" />
        <h2 className="text-2xl font-bold text-gray-800">Ajustar Inventário</h2>
      </div>

      <div className="space-y-6">
        {/* Ticket Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Tipo de Bilhete</label>
          <div className="flex p-1 bg-gray-100 rounded-xl">
            {Object.keys(TICKET_IDS).map((type) => (
              <button
                key={type}
                onClick={() => setTicketType(type as any)}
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
          {/* Operation Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Operação</label>
            <select 
              value={op} 
              onChange={(e) => setOp(e.target.value as any)}
              className="w-full p-3 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-purple-500"
            >
              <option value="add">Adicionar Stock (+)</option>
              <option value="sub">Remover Stock (-)</option>
            </select>
          </div>

          {/* Quantity Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade</label>
            <input 
              type="number" 
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full p-3 border rounded-lg bg-gray-50"
              placeholder="0"
            />
          </div>
        </div>

        <button
          onClick={handleStockUpdate}
          disabled={isProcessing}
          className="w-full py-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
        >
          {isProcessing ? 'A Processar...' : (
            <>{op === 'add' ? <PlusCircle /> : <MinusCircle />} Atualizar Stock no Moloni</>
          )}
        </button>
      </div>
    </div>
  );
}