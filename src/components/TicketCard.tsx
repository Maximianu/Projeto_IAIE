import {
  Calendar,
  MapPin,
  Clock,
  Ticket,
  Shirt,
} from "lucide-react";
import { Event } from "../App";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface TicketCardProps {
  event: Event;
  onBook: () => void;
}

export function TicketCard({ event, onBook }: TicketCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const minPrice = Math.min(
    ...event.ticketTypes.map((t) => t.price),
  );

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300">
      <div className="relative h-48 overflow-hidden">
        <ImageWithFallback
          src={event.image}
          alt={event.title}
          className="w-full h-full object-cover transform hover:scale-110 transition-transform duration-300"
        />
        <div className="absolute top-3 right-3 bg-purple-600 text-white px-3 py-1 rounded-full text-sm">
          {event.category}
        </div>
      </div>

      <div className="p-5">
        <h3 className="text-gray-900 mb-3">{event.title}</h3>

        <div className="space-y-2 mb-4">
          <div className="flex items-center text-gray-600 text-sm">
            <Calendar className="w-4 h-4 mr-2 text-purple-600" />
            {formatDate(event.date)}
          </div>

          <div className="flex items-center text-gray-600 text-sm">
            <Clock className="w-4 h-4 mr-2 text-purple-600" />
            {event.time}
          </div>

          <div className="flex items-center text-gray-600 text-sm">
            <MapPin className="w-4 h-4 mr-2 text-purple-600" />
            {event.location}
          </div>

          {event.dressCode && (
            <div className="flex items-center text-gray-600 text-sm">
              <Shirt className="w-4 h-4 mr-2 text-purple-600" />
              {event.dressCode}
            </div>
          )}

          <div className="flex items-center text-gray-600 text-sm">
            <Ticket className="w-4 h-4 mr-2 text-purple-600" />
            {event.availableTickets} bilhetes disponíveis
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <div className="mb-3">
            <p className="text-gray-500 text-sm">A partir de</p>
            <p className="text-purple-600">
              €{minPrice.toFixed(2)}
            </p>
          </div>

          <button
            onClick={onBook}
            className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
          >
            Comprar
          </button>
        </div>
      </div>
    </div>
  );
}