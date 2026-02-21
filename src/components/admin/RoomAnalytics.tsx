import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { TrendingUp, Users, Clock, Zap } from 'lucide-react';
import { Ticket } from '../../App';

interface RoomAnalyticsProps {
  tickets: Ticket[];
}

export function RoomAnalytics({ tickets }: RoomAnalyticsProps) {
  // Get all check-ins from all tickets
  const allCheckIns = tickets.flatMap(ticket => 
    (ticket.checkIns || []).map(checkIn => ({
      ...checkIn,
      ticketId: ticket.id,
      ticketType: ticket.ticketType
    }))
  );

  // Group by room
  const roomStats = allCheckIns.reduce((acc, checkIn) => {
    if (!acc[checkIn.roomId]) {
      acc[checkIn.roomId] = {
        roomId: checkIn.roomId,
        roomName: checkIn.roomName,
        dj: checkIn.dj,
        total: 0,
        vip: 0,
        geral: 0,
        checkIns: []
      };
    }
    acc[checkIn.roomId].total += 1;
    if (checkIn.ticketType === 'vip') {
      acc[checkIn.roomId].vip += 1;
    } else {
      acc[checkIn.roomId].geral += 1;
    }
    acc[checkIn.roomId].checkIns.push(checkIn);
    return acc;
  }, {} as Record<string, any>);

  const roomStatsArray = Object.values(roomStats);

  // Get hourly distribution
  const getHourlyDistribution = () => {
    const hourlyData: Record<string, any> = {};
    
    allCheckIns.forEach(checkIn => {
      const hour = new Date(checkIn.timestamp).getHours();
      if (!hourlyData[hour]) {
        hourlyData[hour] = {
          hour: `${hour}:00`,
          total: 0,
          rooms: {}
        };
      }
      hourlyData[hour].total += 1;
      if (!hourlyData[hour].rooms[checkIn.roomId]) {
        hourlyData[hour].rooms[checkIn.roomId] = 0;
      }
      hourlyData[hour].rooms[checkIn.roomId] += 1;
    });

    return Object.values(hourlyData).sort((a: any, b: any) => 
      parseInt(a.hour) - parseInt(b.hour)
    );
  };

  const hourlyData = getHourlyDistribution();

  // Chart data for room comparison
  const roomComparisonData = roomStatsArray.map(room => ({
    name: room.roomName.replace(/Sala \d+ - /, ''),
    Total: room.total,
    VIP: room.vip,
    Geral: room.geral
  }));

  // Get peak hours by room
  const getPeakHoursByRoom = () => {
    const roomHours: Record<string, Record<number, number>> = {};
    
    allCheckIns.forEach(checkIn => {
      const hour = new Date(checkIn.timestamp).getHours();
      if (!roomHours[checkIn.roomId]) {
        roomHours[checkIn.roomId] = {};
      }
      roomHours[checkIn.roomId][hour] = (roomHours[checkIn.roomId][hour] || 0) + 1;
    });

    return Object.entries(roomHours).map(([roomId, hours]) => {
      const peakHour = Object.entries(hours).sort(([, a], [, b]) => b - a)[0];
      const roomInfo = roomStatsArray.find(r => r.roomId === roomId);
      return {
        roomId,
        roomName: roomInfo?.roomName || roomId,
        dj: roomInfo?.dj || 'N/A',
        peakHour: peakHour ? parseInt(peakHour[0]) : 0,
        peakCount: peakHour ? peakHour[1] : 0
      };
    });
  };

  const peakHours = getPeakHoursByRoom();

  // Top performing rooms
  const topRooms = [...roomStatsArray]
    .sort((a, b) => b.total - a.total)
    .slice(0, 4);

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-2">Total Check-ins</p>
              <p className="text-gray-900">{allCheckIns.length}</p>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <Users className="w-8 h-8 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-2">Salas Ativas</p>
              <p className="text-green-600">{roomStatsArray.length}</p>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <Zap className="w-8 h-8 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-2">Média por Sala</p>
              <p className="text-purple-600">
                {roomStatsArray.length > 0 
                  ? Math.round(allCheckIns.length / roomStatsArray.length)
                  : 0}
              </p>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <TrendingUp className="w-8 h-8 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm mb-2">Sala Mais Popular</p>
              <p className="text-yellow-600 text-sm">
                {topRooms[0]?.roomName.replace(/Sala \d+ - /, '') || 'N/A'}
              </p>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <Users className="w-8 h-8 text-yellow-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Room Comparison Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-gray-900 mb-6">Comparação de Afluência por Sala</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={roomComparisonData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip 
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
            />
            <Legend />
            <Bar dataKey="Total" fill="#7c3aed" name="Total" />
            <Bar dataKey="VIP" fill="#eab308" name="VIP" />
            <Bar dataKey="Geral" fill="#3b82f6" name="Geral" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Hourly Distribution */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-gray-900 mb-6">Distribuição Horária de Entradas</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={hourlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip 
              contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb' }}
            />
            <Legend />
            <Line type="monotone" dataKey="total" stroke="#7c3aed" name="Total de Entradas" strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Top Performing Rooms */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-gray-900 mb-6">Top 4 Salas por Afluência</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {topRooms.map((room, index) => (
            <div 
              key={room.roomId}
              className={`border-2 rounded-lg p-4 ${
                index === 0 
                  ? 'border-yellow-400 bg-yellow-50' 
                  : 'border-gray-200'
              }`}
            >
              {index === 0 && (
                <div className="text-center mb-2">
                  <span className="text-2xl">🏆</span>
                </div>
              )}
              <h3 className="text-gray-900 text-center mb-2">
                {room.roomName}
              </h3>
              <p className="text-gray-600 text-sm text-center mb-3">
                DJ: {room.dj}
              </p>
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
                  <span className="text-blue-600 text-sm">Geral:</span>
                  <span className="text-blue-600">{room.geral}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Peak Hours by Room */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h2 className="text-gray-900 mb-6">Horários de Pico por Sala</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase">Sala</th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase">DJ</th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase">Horário de Pico</th>
                <th className="px-6 py-3 text-left text-gray-700 text-xs uppercase">Entradas no Pico</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {peakHours.map(room => (
                <tr key={room.roomId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-900">{room.roomName}</td>
                  <td className="px-6 py-4 text-gray-600">{room.dj}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-purple-600" />
                      <span className="text-gray-900">{room.peakHour}:00 - {room.peakHour + 1}:00</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex px-3 py-1 rounded-full text-sm bg-purple-100 text-purple-800">
                      {room.peakCount} entradas
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 border-2 border-purple-200 rounded-xl p-6">
        <h3 className="text-purple-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Recomendações de Gestão
        </h3>
        <ul className="space-y-2 text-purple-800 text-sm">
          {topRooms[0] && (
            <li>
              ✨ <strong>{topRooms[0].roomName}</strong> é a sala mais popular. Considere investir em melhorias de iluminação e som.
            </li>
          )}
          {peakHours[0] && (
            <li>
              ⏰ O horário de pico é às <strong>{peakHours[0].peakHour}:00</strong>. Garanta staff adicional neste período.
            </li>
          )}
          {roomStatsArray.length > 0 && roomStatsArray.some(r => r.total < 10) && (
            <li>
              💡 Algumas salas têm baixa afluência. Considere DJs mais conhecidos ou mudanças na decoração.
            </li>
          )}
          {topRooms[0] && topRooms[0].vip > topRooms[0].geral && (
            <li>
              💎 Alta proporção de VIP em {topRooms[0].roomName}. Considere criar mais áreas VIP.
            </li>
          )}
        </ul>
      </div>
    </div>
  );
}
