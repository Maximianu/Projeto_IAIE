import { X } from 'lucide-react';
import { Ticket } from '../App';
import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

interface QRCodeModalProps {
  ticket: Ticket;
  onClose: () => void;
}

export function QRCodeModal({ ticket, onClose }: QRCodeModalProps) {
  const [qrCodeUrl, setQrCodeUrl] = useState<string>('');

  useEffect(() => {
    const generateQRCode = async () => {
      try {
        // Create a JSON string with ticket information
        const ticketData = JSON.stringify({
          id: ticket.id,
          eventId: ticket.eventId,
          eventTitle: ticket.eventTitle,
          date: ticket.date,
          time: ticket.time,
          ticketType: ticket.ticketType,
          quantity: ticket.quantity,
          email: ticket.email
        });

        // Generate QR code as data URL
        const url = await QRCode.toDataURL(ticketData, {
          width: 300,
          margin: 2,
          color: {
            dark: '#7c3aed', // purple-600
            light: '#ffffff'
          }
        });
        setQrCodeUrl(url);
      } catch (err) {
        console.error('Error generating QR code:', err);
      }
    };

    generateQRCode();
  }, [ticket]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT', { 
      day: '2-digit', 
      month: 'long', 
      year: 'numeric' 
    });
  };

  const getTicketTypeLabel = (type: 'geral' | 'vip') => {
    switch (type) {
      case 'geral':
        return 'Entrada Geral';
      case 'vip':
        return 'VIP';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-gray-900">Código QR do Bilhete</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="text-center mb-6">
            <h3 className="text-gray-900 mb-2">{ticket.eventTitle}</h3>
            <p className="text-gray-600 text-sm">{formatDate(ticket.date)} às {ticket.time}</p>
            <p className="text-purple-600 text-sm mt-1">{getTicketTypeLabel(ticket.ticketType)}</p>
          </div>

          {/* QR Code */}
          <div className="flex justify-center mb-6">
            {qrCodeUrl ? (
              <img 
                src={qrCodeUrl} 
                alt="QR Code do Bilhete" 
                className="w-64 h-64 border-4 border-purple-600 rounded-lg"
              />
            ) : (
              <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center">
                <p className="text-gray-500">Gerando QR Code...</p>
              </div>
            )}
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-4">
            <p className="text-purple-800 text-sm text-center">
              Apresente este QR Code na entrada do evento
            </p>
          </div>

          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>ID do Bilhete:</span>
              <span className="text-gray-900">{ticket.id}</span>
            </div>
            <div className="flex justify-between">
              <span>Quantidade:</span>
              <span className="text-gray-900">{ticket.quantity} bilhete(s)</span>
            </div>
            <div className="flex justify-between">
              <span>Email:</span>
              <span className="text-gray-900">{ticket.email}</span>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="w-full mt-6 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}