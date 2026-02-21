import { useState } from 'react';
import { X, Plus, Minus, Shirt, CheckCircle } from 'lucide-react';
import { Event } from '../App';

interface BookingModalProps {
  event: Event;
  onClose: () => void;
  // Simplified onConfirm to remove payment details
  onConfirm: (eventId: string, quantity: number, ticketType: 'geral' | 'vip') => void;
}

export function BookingModal({ event, onClose, onConfirm }: BookingModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [selectedTicketType, setSelectedTicketType] = useState<'geral' | 'vip'>(
    event.ticketTypes[0]?.type || 'geral'
  );

  const currentTicketType = event.ticketTypes.find(t => t.type === selectedTicketType);
  // Limits quantity based on actual stock from your state
  const maxQuantity = Math.min(10, currentTicketType?.available || 0);

  const handleIncrease = () => {
    if (quantity < maxQuantity) setQuantity(quantity + 1);
  };

  const handleDecrease = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const total = (currentTicketType?.price || 0) * quantity;

  const handleTicketTypeChange = (type: 'geral' | 'vip') => {
    setSelectedTicketType(type);
    setQuantity(1);
  };

  const getTicketTypeLabel = (type: 'geral' | 'vip') => {
    return type === 'geral' ? 'Entrada Geral' : 'VIP';
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Reservar Bilhetes</h2>
            <p className="text-sm text-gray-500 mt-1">Selecione os seus bilhetes</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Event Brief */}
          <div className="bg-purple-50 rounded-xl p-4">
            <h3 className="font-bold text-purple-900">{event.title}</h3>
            <div className="flex items-center gap-2 mt-1 text-sm text-purple-700">
              <span>{new Date(event.date).toLocaleDateString('pt-PT')}</span>
              <span>•</span>
              <span>{event.time}</span>
            </div>
          </div>

          {/* Ticket Type Selection with Stock Display */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Tipo de Bilhete
            </label>
            <div className="grid grid-cols-1 gap-3">
              {event.ticketTypes.map(ticketType => {
                const isSelected = selectedTicketType === ticketType.type;
                const isSoldOut = ticketType.available === 0;

                return (
                  <button
                    key={ticketType.type}
                    onClick={() => handleTicketTypeChange(ticketType.type)}
                    disabled={isSoldOut}
                    className={`relative p-4 rounded-xl border-2 transition-all text-left group ${
                      isSelected
                        ? 'border-purple-600 bg-purple-50 ring-4 ring-purple-600/10'
                        : 'border-gray-100 hover:border-purple-200 bg-gray-50'
                    } ${isSoldOut ? 'opacity-50 grayscale' : ''}`}
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-bold text-gray-900">
                            {getTicketTypeLabel(ticketType.type)}
                          </p>
                          {isSelected && <CheckCircle className="w-4 h-4 text-purple-600" />}
                        </div>
                        {/* Dynamic Stock Display directly on button */}
                        <p className={`text-xs mt-1 font-medium ${
                          ticketType.available < 10 ? 'text-red-500' : 'text-gray-500'
                        }`}>
                          {isSoldOut ? 'Esgotado' : `${ticketType.available} lugares disponíveis`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-purple-600">
                          {ticketType.price === 0 ? 'Grátis' : `${ticketType.price.toFixed(2)}€`}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector */}
          <div className="space-y-3">
            <label className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
              Quantidade
            </label>
            <div className="flex items-center justify-between bg-gray-50 p-2 rounded-xl border border-gray-100">
              <button
                onClick={handleDecrease}
                disabled={quantity <= 1}
                className="w-12 h-12 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-gray-50 disabled:opacity-30 transition-all"
              >
                <Minus className="w-5 h-5" />
              </button>
              
              <div className="text-2xl font-bold text-gray-900">
                {quantity}
              </div>
              
              <button
                onClick={handleIncrease}
                disabled={quantity >= maxQuantity}
                className="w-12 h-12 rounded-lg bg-purple-600 shadow-lg shadow-purple-200 flex items-center justify-center hover:bg-purple-700 disabled:opacity-30 transition-all"
              >
                <Plus className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Final Summary & Action */}
          <div className="pt-4 border-t border-gray-100">
            <div className="flex justify-between items-end mb-4">
              <span className="text-gray-500">Total a pagar</span>
              <span className="text-3xl font-black text-gray-900">{total.toFixed(2)}€</span>
            </div>
            
            <button
              onClick={() => onConfirm(event.id, quantity, selectedTicketType)}
              className="w-full py-4 bg-gray-900 text-white rounded-xl font-bold text-lg hover:bg-black transition-all shadow-xl shadow-gray-200 active:scale-[0.98]"
            >
              Confirmar Reserva
            </button>
            <p className="text-center text-[10px] text-gray-400 mt-4 uppercase tracking-widest">
              Pagamento processado à entrada do evento
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}