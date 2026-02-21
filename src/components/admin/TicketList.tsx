import { useState } from 'react';
import { Search, Filter, Download, Calendar, MapPin, Mail, CreditCard, CheckCircle, XCircle } from 'lucide-react';
import { Ticket } from '../../App';

interface TicketListProps {
  tickets: Ticket[];
}

export function TicketList({ tickets }: TicketListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'geral' | 'vip'>('all');
  const [filterPayment, setFilterPayment] = useState<'all' | 'mbway' | 'multibanco' | 'cartao'>('all');

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = 
      ticket.eventTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = filterType === 'all' || ticket.ticketType === filterType;
    const matchesPayment = filterPayment === 'all' || ticket.paymentMethod === filterPayment;

    return matchesSearch && matchesType && matchesPayment;
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    });
  };

  const totalRevenue = tickets.reduce((sum, ticket) => sum + ticket.total, 0);
  const totalCheckIns = tickets.reduce((sum, ticket) => sum + (ticket.checkIns?.length || 0), 0);

  const exportToCSV = () => {
    const headers = ['ID', 'Evento', 'Email', 'Data', 'Tipo', 'Quantidade', 'Total', 'Pagamento', 'Check-ins', 'Salas'];
    const rows = tickets.map(ticket => [
      ticket.id,
      ticket.eventTitle,
      ticket.email,
      ticket.date,
      ticket.ticketType,
      ticket.quantity,
      ticket.total,
      ticket.paymentMethod,
      ticket.checkIns?.length || 0,
      ticket.checkIns?.map(ci => ci.roomName).join('; ') || 'Nenhum'
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bilhetes_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <p className="text-gray-600 text-sm mb-2">Total de Bilhetes</p>
          <p className="text-gray-900">{tickets.length}</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <p className="text-gray-600 text-sm mb-2">Receita Total</p>
          <p className="text-green-600">€{totalRevenue.toFixed(2)}</p>
        </div>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <p className="text-gray-600 text-sm mb-2">Check-ins Realizados</p>
          <p className="text-purple-600">
            {totalCheckIns}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar por evento, email ou ID..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>
          </div>

          {/* Type Filter */}
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="all">Todos os tipos</option>
            <option value="geral">Entrada Geral</option>
            <option value="vip">VIP</option>
          </select>

          {/* Payment Filter */}
          <select
            value={filterPayment}
            onChange={(e) => setFilterPayment(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-600"
          >
            <option value="all">Todos os pagamentos</option>
            <option value="mbway">MBWay</option>
            <option value="multibanco">Multibanco</option>
            <option value="cartao">Cartão</option>
          </select>

          {/* Export Button */}
          <button
            onClick={exportToCSV}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            Exportar CSV
          </button>
        </div>
      </div>

      {/* Tickets Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  ID / Evento
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Cliente
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Data
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Qtd
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Pagamento
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Total
                </th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase tracking-wider">
                  Check-ins
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    Nenhum bilhete encontrado
                  </td>
                </tr>
              ) : (
                filteredTickets.map(ticket => (
                  <tr key={ticket.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-gray-900 text-sm">{ticket.eventTitle}</p>
                        <p className="text-gray-500 text-xs">#{ticket.id}</p>
                        {ticket.isMultiRoom && (
                          <span className="inline-flex mt-1 px-2 py-0.5 rounded-full text-xs bg-blue-100 text-blue-800">
                            Multi-Sala
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-900 text-sm">{ticket.email}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 text-sm">{formatDate(ticket.date)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-xs ${
                          ticket.ticketType === 'vip'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-purple-100 text-purple-800'
                        }`}
                      >
                        {ticket.ticketType === 'vip' ? 'VIP' : 'Geral'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-900 text-sm">
                      {ticket.quantity}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-gray-400" />
                        <span className="text-gray-600 text-sm capitalize">{ticket.paymentMethod}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-900">
                      €{ticket.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4">
                      {ticket.checkIns && ticket.checkIns.length > 0 ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1 text-green-600 text-sm">
                            <CheckCircle className="w-4 h-4" />
                            {ticket.checkIns.length} sala(s)
                          </div>
                          <div className="text-xs text-gray-500">
                            {ticket.checkIns.map((ci, idx) => (
                              <div key={idx}>{ci.roomName.replace(/Sala \d+ - /, '')}</div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-gray-400 text-sm">
                          <XCircle className="w-4 h-4" />
                          Pendente
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}