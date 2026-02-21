import { TicketCard } from './components/TicketCard';
import { BookingModal } from './components/BookingModal';
import { TicketPurchase } from './components/TicketPurchase';
import { Toaster, toast } from 'sonner'; // Removed version from import
import { ClientLogin } from './components/auth/ClientLogin';
import { ClientRegister } from './components/auth/ClientRegister';
import { AdminLogin } from './components/auth/AdminLogin';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { Shield, User, ArrowLeft } from 'lucide-react';

import React, { createContext, useContext, useState, useEffect } from 'react';

// Define what's in our "cloud"
interface AppContextType {
  totalRevenue: number;
  fetchRevenue: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [totalRevenue, setTotalRevenue] = useState(0);

  const fetchRevenue = async () => {
    try {
      // You can create a new webhook in n8n specifically for financial stats
      const response = await fetch('http://193.136.11.144:5614/webhook/Get_Revenue');
      const data = await response.json();
      setTotalRevenue(data.total || 0);
    } catch (error) {
      console.error("Revenue fetch failed", error);
    }
  };

  return (
    <AppContext.Provider value={{ totalRevenue, fetchRevenue }}>
      {children}
    </AppContext.Provider>
  );
};

// Custom hook to use the data easily
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};

// --- Interfaces (Keep these as they are) ---
export interface TicketType { type: 'geral' | 'vip'; price: number; available: number; }
export interface Room { id: string; name: string; icon: string; dj: string; genre: string; capacity: number; }
export interface CheckIn { roomId: string; roomName: string; timestamp: number; dj: string; }
export interface Event {
  id: string; title: string; date: string; time: string; location: string;
  price: number; image: string; category: string; availableTickets: number;
  dressCode?: string; ticketTypes: TicketType[]; isMultiRoom?: boolean; rooms?: Room[];
}
export interface Ticket {
  id: string; eventId: string; eventTitle: string; date: string; time: string;
  location: string; quantity: number; total: number; purchaseDate: string;
  ticketType: 'geral' | 'vip'; dressCode?: string; email: string;
  paymentMethod: 'mbway' | 'multibanco' | 'cartao';
  paymentDetails?: { phone?: string; cardNumber?: string; multibancoRef?: string; };
  checkIns?: CheckIn[]; isMultiRoom?: boolean;
}

// --- Mock Data ---
const mockEvents: Event[] = [
  {
    id: 'regular-1',
    title: 'Sexta à Noite - 4 Salas',
    date: '2025-12-05',
    time: '23:00',
    location: 'Discoteca Luxe',
    price: 24.60,
    image: 'discoteca_image.jpg',
    category: 'Regular',
    availableTickets: 500,
    dressCode: 'Casual',
    isMultiRoom: true,
    ticketTypes: [
      { type: 'geral', price: 24.60, available: 350 },
      { type: 'vip', price: 49.20, available: 150 }
    ],
    rooms: [
      { id: 'sala1', name: 'Sala 1 - House', icon: '🎵', dj: 'DJ Marcus', genre: 'House', capacity: 200 },
      { id: 'sala2', name: 'Sala 2 - Hip Hop', icon: '🎤', dj: 'DJ Beatz', genre: 'Hip Hop', capacity: 150 },
      { id: 'sala3', name: 'Sala 3 - Electro', icon: '⚡', dj: 'DJ Voltage', genre: 'Electronic', capacity: 150 },
      { id: 'sala4', name: 'Sala 4 - Pop/Top40', icon: '🎸', dj: 'DJ Sarah', genre: 'Pop', capacity: 100 }
    ]
  }
];

type Page = 'landing' | 'clientLogin' | 'clientRegister' | 'adminLogin' | 'clientApp' | 'adminDashboard';

export default function App() {
  // 1. All State Definitions
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [user, setUser] = useState<{ email: string; name: string; role: 'client' | 'admin' } | null>(null);
  const [events, setEvents] = useState<Event[]>(mockEvents); // State for dynamic stock
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [myTickets, setMyTickets] = useState<Ticket[]>([]);
  const [activeTab, setActiveTab] = useState<'events' | 'myTickets'>('events');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');
  const [allTickets, setAllTickets] = useState<Ticket[]>([]);
  const [warehouses, setWarehouses] = useState<any[]>([]);

  const categories = ['Todos', 'Regular', 'Temática', 'Latina', 'VIP', 'Electrónica'];

  // Fetch the warehouses from n8n
  useEffect(() => {
    const fetchWarehouses = async () => {
      try {
        const response = await fetch('http://193.136.11.144:5614/webhook/GetAll_Warehouse');
        const data = await response.json();
        setWarehouses(data);
      } catch (error) {
        console.error("Error fetching warehouses:", error);
      }
    };
    fetchWarehouses();
  }, []);

  // 2. Dynamic Stock Fetch Logic
  useEffect(() => {
    const fetchStock = async () => {
      try {
        const response = await fetch('http://193.136.11.144:5614/webhook/Stock');
        if (!response.ok) throw new Error('CORS or Server Error');
        
        const data = await response.json();

        if (data && typeof data === 'object') {
          setEvents(prevEvents => prevEvents.map(event => ({
            ...event,
            availableTickets: (data.Standard || 0) + (data.Vip || 0),
            ticketTypes: event.ticketTypes.map(tt => ({
              ...tt,
              // Map 'Standard' to 'geral' and 'Vip' to 'vip'
              available: tt.type === 'geral' ? (data.Standard || 0) : (data.Vip || 0)
            }))
          })));
        }
      } catch (error) {
        console.error("Fetch error:", error);
      }
    };
    fetchStock();
    
    // Optional: Set an interval to refresh stock every 30 seconds
    const interval = setInterval(fetchStock, 30000);
    return () => clearInterval(interval);
  }, []);

  // 3. Derived State (Filtered Events)
  const filteredEvents = selectedCategory === 'Todos' 
    ? events 
    : events.filter(event => event.category === selectedCategory);

  // 4. Action Handlers
  const handleClientLogin = (email: string, name: string) => {
    setUser({ email, name, role: 'client' });
    setCurrentPage('clientApp');
  };
  
  const handleBooking = async (eventId: string, quantity: number, ticketType: 'geral' | 'vip') => {
    try {
      const qty = quantity;
      const type = ticketType;
      const response = await fetch('http://193.136.11.144:5614/webhook/Comprar_bilhetes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId, qty, ticketType })
      });

      if (response.ok) {
        // --- CRITICAL: Update the UI state immediately ---
        setEvents(prevEvents => prevEvents.map(event => {
          if (event.id === eventId) {
            return {
              ...event,
              // Reduce total stock
              availableTickets: event.availableTickets - quantity,
              // Reduce specific ticket type stock
              ticketTypes: event.ticketTypes.map(tt => 
                tt.type === ticketType 
                  ? { ...tt, available: tt.available - quantity } 
                  : tt
              )
            };
          }
          return event;
        }));

        console.log(`${quantity}x Bilhete ${ticketType} reservado com sucesso.`);
        toast.success('Compra confirmada!', {
          description: `${quantity}x Bilhete ${ticketType} reservado com sucesso.`
        });
        
        setSelectedEvent(null); // Close modal
      }
    } catch (error) {
      toast.error('Erro ao processar compra');
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('landing');
  };

  // --- Render Logic (Simplified for brevity) ---
  if (currentPage === 'landing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900">
        <Toaster position="top-right" />
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-white text-4xl mb-8">🎫 Discoteca Luxe</h1>
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-xl">
              <User className="mx-auto w-12 h-12 text-purple-600 mb-4" />
              <h2 className="text-2xl font-bold mb-4">Cliente</h2>
              <button onClick={() => setCurrentPage('clientLogin')} className="w-full py-3 bg-purple-600 text-white rounded-lg">Entrar</button>
            </div>
            <div className="bg-white p-8 rounded-2xl shadow-xl">
              <Shield className="mx-auto w-12 h-12 text-red-600 mb-4" />
              <h2 className="text-2xl font-bold mb-4">Admin</h2>
              <button onClick={() => setCurrentPage('adminLogin')} className="w-full py-3 bg-red-600 text-white rounded-lg">Entrar</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 1. Get the current stock from the state
  const currentEvent = events[0]; // Assuming your main event is the first one
  const standardStock = currentEvent.ticketTypes.find(t => t.type === 'geral')?.available || 0;
  const vipStock = currentEvent.ticketTypes.find(t => t.type === 'vip')?.available || 0;

  // 2. Perform your requested calculations
  const totalCheckIns = (500 - standardStock) + (100 - vipStock);
  const totalTicketsSold = 600 - standardStock - vipStock;

  // Average Price: ((SoldGeral * PriceGeral) + (SoldVip * PriceVip)) / TotalSold
  const revenueGeral = (500 - standardStock) * 24.60;
  const revenueVip = (100 - vipStock) * 49.20;
  const totalRevenue = revenueGeral + revenueVip;
  const averagePrice = totalTicketsSold > 0 ? totalRevenue / totalTicketsSold : 0;

  // Rooms: Based on your n8n execution showing 4 warehouse items
  // Total warehouses from n8n (e.g., 4) minus 2 (standard and vip slots)
  const totalRooms = warehouses.length > 0 ? Math.max(0, warehouses.length - 2) : 0;


  if (currentPage === 'clientLogin') return <ClientLogin onLogin={handleClientLogin} onBack={() => setCurrentPage('landing')} onSwitchToRegister={() => setCurrentPage('clientRegister')} />;
  if (currentPage === 'adminLogin') return <AdminLogin onLogin={(e, n) => { setUser({email: e, name: n, role: 'admin'}); setCurrentPage('adminDashboard'); }} onBack={() => setCurrentPage('landing')} />;
  if (currentPage === 'adminDashboard') {
    return (
      <AdminDashboard 
        tickets={myTickets}
        stats={{
          checkIns: totalCheckIns,
          rooms: totalRooms, // This is now dynamic (e.g., 4 - 2 = 2)
          avgPrice: averagePrice,
          revenue: totalRevenue
        }}
        onLogout={() => setCurrentPage('landing')} 
        //onCheckIn={handleCheckIn}
      />
    );
  }


  // Client App Main View
  return (
    // Alterado de 'bg-gray-50' para o gradiente vermelho escuro
  //<div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
    <div className="min-h-screen bg-gradient-to-br from-gray-900">
      
      <Toaster position="top-right" />
      
      {/* Header com fundo semi-transparente para combinar com o novo fundo */}
      <header className="bg-black/30 backdrop-blur-md border-b border-red-800/50 p-6 flex justify-between items-center">
        <h1 className="text-white font-bold flex items-center gap-2">
          <span className="text-2xl">🎫</span> Discoteca Luxe
        </h1>
        <button 
          onClick={handleLogout} 
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors shadow-lg shadow-red-900/20"
        >
          Sair
        </button>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map(event => (
            <TicketCard 
              key={event.id} 
              event={event} 
              onBook={() => setSelectedEvent(event)} 
            />
          ))}
        </div>
      </main>

      {selectedEvent && (
        <BookingModal
          event={events.find(e => e.id === selectedEvent.id)!} 
          onClose={() => setSelectedEvent(null)}
          onConfirm={handleBooking}
        />
      )}
    </div>
  );
  
}
