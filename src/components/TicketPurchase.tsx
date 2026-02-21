import { useState } from 'react';
import { Ticket as TicketIcon, User, Star, Plus, Minus, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

export function TicketPurchase() {
  const [ticketType, setTicketType] = useState<'STANDARD' | 'VIP'>('STANDARD');
  const [quantity, setQuantity] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleConfirmarCompra = async () => {
    setIsProcessing(true);
    
    try {
      // Replace 'YOUR_N8N_WEBHOOK_URL' with your actual link later
      const response = await fetch('YOUR_N8N_WEBHOOK_URL', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ticket_type: ticketType,
          quantity: quantity,
          timestamp: new Date().toISOString(),
          // You can add product_id here if you already have them
          product_id: ticketType === 'STANDARD' ? '218271400' : '218271401'
        })
      });

      if (!response.ok) throw new Error('Erro na rede');

      console.log(`${quantity}x Bilhete ${ticketType} reservado com sucesso.`);
      toast.success('Compra confirmada!', {
        description: `${quantity}x Bilhete ${ticketType} reservado com sucesso.`
      });
    } catch (error) {
      toast.error('Erro ao processar compra', {
        description: 'Não foi possível contactar o servidor.'
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white text-center">
        <TicketIcon className="w-12 h-12 mx-auto mb-2 opacity-90" />
        <h2 className="text-2xl font-bold text-white">Reserva de Bilhetes</h2>
        <p className="text-purple-100 text-sm">Escolha o seu acesso para o evento</p>
      </div>

      <div className="p-8 space-y-8">
        {/* Type Selector */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">Tipo de Acesso</label>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setTicketType('STANDARD')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                ticketType === 'STANDARD' 
                ? 'border-purple-600 bg-purple-50 text-purple-600' 
                : 'border-gray-100 text-gray-400 hover:border-gray-200'
              }`}
            >
              <User className="w-6 h-6" />
              <span className="font-bold">Standard</span>
            </button>

            <button
              onClick={() => setTicketType('VIP')}
              className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all ${
                ticketType === 'VIP' 
                ? 'border-yellow-500 bg-yellow-50 text-yellow-600' 
                : 'border-gray-100 text-gray-400 hover:border-gray-200'
              }`}
            >
              <Star className="w-6 h-6" />
              <span className="font-bold">VIP</span>
            </button>
          </div>
        </div>

        {/* Quantity Selector */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3 text-center">Quantidade</label>
          <div className="flex items-center justify-center gap-6">
            <button 
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
            >
              <Minus className="w-6 h-6" />
            </button>
            
            <span className="text-3xl font-bold text-gray-800 min-w-[40px] text-center">
              {quantity}
            </span>

            <button 
              onClick={() => setQuantity(quantity + 1)}
              className="p-2 rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200"
            >
              <Plus className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="pt-4">
          <button
            onClick={handleConfirmarCompra}
            disabled={isProcessing}
            className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-xl font-bold shadow-lg hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isProcessing ? (
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                Confirmar Compra
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}