import { useState } from 'react';
import { DoorOpen, Users, Clock, TrendingUp } from 'lucide-react';
import { Ticket } from '../../App';

interface EntranceControlProps {
  tickets: Ticket[];
}

interface RoomStats {
  id: string;
  name: string;
  icon: string;
  total: number;
  vip: number;
  geral: number;
  dj?: string;
}

export function EntranceControl({ tickets }: EntranceControlProps) {
  const [selectedRoom, setSelectedRoom] = useState<string>('all');

  // Get all check-ins
  const allCheckIns = tickets.flatMap(ticket => 
    (ticket.checkIns || []).map(checkIn => ({
      ...checkIn,
      ticketId: ticket.id,
      ticketType: ticket.ticketType,
      quantity: ticket.quantity
    }))
  );

  // Group check-ins by room
  const roomStatsMap = allCheckIns.reduce((acc, checkIn) => {
    if (!acc[checkIn.roomId]) {
      acc[checkIn.roomId] = {
        id: checkIn.roomId,
        name: checkIn.roomName,
        icon: '🎵',
        total: 0,
        vip: 0,
        geral: 0,
        dj: checkIn.dj
      };
    }
    acc[checkIn.roomId].total += 1;
    if (checkIn.ticketType === 'vip') {
      acc[checkIn.roomId].vip += 1;
    } else {
      acc[checkIn.roomId].geral += 1;
    }
    return acc;
  }, {} as Record<string, RoomStats>);

  const roomStats = Object.values(roomStatsMap);

  const totalCheckedIn = allCheckIns.length;
  const totalPending = tickets.reduce((sum, t) => sum + t.quantity, 0) - totalCheckedIn;

  const getRecentEntries = () => {
    return allCheckIns
      .sort((a, b) => b.timestamp - a.timestamp)
      .slice(0, 15)
      .map(checkIn => {
        const ticket = tickets.find(t => t.id === checkIn.ticketId);
        return {
          ...checkIn,
          ticket
        };
      })
      .filter(entry => entry.ticket);
  };

  const recentEntries = getRecentEntries();

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return 'N/A';
    const date = new Date(timestamp);
    return date.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT', { 
      day: '2-digit', 
      month: 'short'
    });
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-2">Total de Entradas</p>
              <p className="text-gray-900">{totalCheckedIn}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Users className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-2">Entradas Pendentes</p>
              <p className="text-gray-900">{totalPending}</p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Room Statistics */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-gray-900 mb-6 flex items-center gap-2">
          <DoorOpen className="w-6 h-6" />
          Ocupação por Sala
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {roomStats.map(room => (
            <div
              key={room.id}
              className="border-2 border-gray-200 rounded-lg p-4 hover:border-purple-400 transition-colors cursor-pointer"
              onClick={() => setSelectedRoom(room.id)}
            >
              <div className="text-center mb-3">
                <div className="text-4xl mb-2">{room.icon}</div>
                <h3 className="text-gray-900 text-sm">{room.name}</h3>
                {room.dj && (
                  <p className="text-gray-600 text-xs mt-1">DJ: {room.dj}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600 text-sm">Total:</span>
                  <span className="text-gray-900">{room.total}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-yellow-600 text-sm">VIP:</span>
                  <span className="text-yellow-600">{room.vip}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-purple-600 text-sm">Geral:</span>
                  <span className="text-purple-600">{room.geral}</span>
                </div>
              </div>

              {room.total > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-center gap-1 text-green-600 text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>Ativo</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Recent Entries */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-gray-900 mb-6">Últimas Entradas</h2>

        {recentEntries.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            Nenhuma entrada registrada ainda
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-gray-700 text-xs uppercase">Hora</th>
                  <th className="px-4 py-3 text-left text-gray-700 text-xs uppercase">Evento</th>
                  <th className="px-4 py-3 text-left text-gray-700 text-xs uppercase">Email</th>
                  <th className="px-4 py-3 text-left text-gray-700 text-xs uppercase">Sala</th>
                  <th className="px-4 py-3 text-left text-gray-700 text-xs uppercase">Tipo</th>
                  <th className="px-4 py-3 text-left text-gray-700 text-xs uppercase">Qtd</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {recentEntries.map((entry, idx) => {
                  if (!entry.ticket) return null;
                  return (
                    <tr key={`${entry.ticketId}-${idx}`} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-900 text-sm">
                        {formatTime(entry.timestamp)}
                      </td>
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-gray-900 text-sm">{entry.ticket.eventTitle}</p>
                          <p className="text-gray-500 text-xs">{formatDate(entry.ticket.date)}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-sm">{entry.ticket.email}</td>
                      <td className="px-4 py-3">
                        <div>
                          <div className="text-gray-600 text-sm">{entry.roomName}</div>
                          <div className="text-gray-500 text-xs">DJ: {entry.dj}</div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs ${
                            entry.ticket.ticketType === 'vip'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-purple-100 text-purple-800'
                          }`}
                        >
                          {entry.ticket.ticketType === 'vip' ? 'VIP' : 'Geral'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-gray-900 text-sm">{entry.ticket.quantity}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}