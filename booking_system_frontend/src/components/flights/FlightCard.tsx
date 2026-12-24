import type { Flight } from '../../types';
import { Card, Button } from '../common';
import { Plane, Clock, DollarSign, Users, Sparkles, Shield, Crown } from 'lucide-react';
import { formatCurrency, formatDate, formatTime, calculateDuration } from '../../utils/formatters';
import { motion } from 'framer-motion';

interface FlightCardProps {
  flight: Flight;
  onBook: (flight: Flight) => void;
}

export const FlightCard = ({ flight, onBook }: FlightCardProps) => {
  const isLowSeats = flight.seats_available <= 2;
  const isSoldOut = flight.seats_available === 0;

  const economyPrice = flight.economy_price || flight.price;
  const businessPrice = flight.business_price || Math.round(flight.price * 1.5);
  const galaxiumPrice = flight.galaxium_price || Math.round(flight.price * 2.5);

  const economySeats = flight.economy_seats_available ?? flight.seats_available;
  const businessSeats = flight.business_seats_available ?? 0;
  const galaxiumSeats = flight.galaxium_seats_available ?? 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full flex flex-col">
        {/* Route Header */}
        <div className="flex items-center justify-between mb-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cosmic-gradient">
              <Plane className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-star-white">
                {flight.origin} → {flight.destination}
              </h3>
              <p className="text-sm text-star-white/60">
                Flight #{flight.flight_id}
              </p>
            </div>
          </div>
        </div>

        {/* Flight Details */}
        <div className="space-y-4 mb-6 flex-1">
          {/* Departure & Arrival */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-star-white/60 mb-1">Departure</p>
              <p className="text-sm font-medium text-star-white">
                {formatDate(flight.departure_time, 'MMM dd, yyyy')}
              </p>
              <p className="text-lg font-bold text-cosmic-purple">
                {formatTime(flight.departure_time)}
              </p>
            </div>
            <div>
              <p className="text-xs text-star-white/60 mb-1">Arrival</p>
              <p className="text-sm font-medium text-star-white">
                {formatDate(flight.arrival_time, 'MMM dd, yyyy')}
              </p>
              <p className="text-lg font-bold text-cosmic-purple">
                {formatTime(flight.arrival_time)}
              </p>
            </div>
          </div>

          {/* Duration */}
          <div className="flex items-center gap-2 text-star-white/70">
            <Clock size={16} />
            <span className="text-sm">
              Duration: {calculateDuration(flight.departure_time, flight.arrival_time)}
            </span>
          </div>

          {/* Seat Classes Tier Summary */}
          <div className="pt-2 border-t border-white/10">
            <p className="text-xs font-semibold text-star-white/70 mb-2 uppercase tracking-wider">
              Classes & Pricing
            </p>
            <div className="grid grid-cols-3 gap-2">
              {/* Economy */}
              <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-blue-400 font-medium mb-1">
                  <Shield size={12} />
                  <span>Economy</span>
                </div>
                <p className="text-xs font-bold text-star-white">
                  {formatCurrency(economyPrice)}
                </p>
                <p className={`text-[10px] mt-0.5 ${economySeats > 0 ? 'text-star-white/60' : 'text-red-400 font-semibold'}`}>
                  {economySeats > 0 ? `${economySeats} left` : 'Sold out'}
                </p>
              </div>

              {/* Business */}
              <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-purple-400 font-medium mb-1">
                  <Sparkles size={12} />
                  <span>Business</span>
                </div>
                <p className="text-xs font-bold text-star-white">
                  {formatCurrency(businessPrice)}
                </p>
                <p className={`text-[10px] mt-0.5 ${businessSeats > 0 ? 'text-star-white/60' : 'text-red-400 font-semibold'}`}>
                  {businessSeats > 0 ? `${businessSeats} left` : 'Sold out'}
                </p>
              </div>

              {/* Galaxium */}
              <div className="p-2 rounded-lg bg-white/5 border border-white/10 text-center">
                <div className="flex items-center justify-center gap-1 text-xs text-amber-400 font-medium mb-1">
                  <Crown size={12} />
                  <span>Galaxium</span>
                </div>
                <p className="text-xs font-bold text-star-white">
                  {formatCurrency(galaxiumPrice)}
                </p>
                <p className={`text-[10px] mt-0.5 ${galaxiumSeats > 0 ? 'text-star-white/60' : 'text-red-400 font-semibold'}`}>
                  {galaxiumSeats > 0 ? `${galaxiumSeats} left` : 'Sold out'}
                </p>
              </div>
            </div>
          </div>

          {/* Starting Price & Total Seats Available */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1">
              <DollarSign size={16} className="text-alien-green" />
              <span className="text-xs text-star-white/60">From</span>
              <span className="text-xl font-bold text-star-white">
                {formatCurrency(economyPrice)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <Users size={16} className={isLowSeats ? 'text-solar-orange' : 'text-star-white/70'} />
              <span className={`text-xs ${isLowSeats ? 'text-solar-orange font-semibold' : 'text-star-white/70'}`}>
                {isSoldOut ? 'Sold Out' : `${flight.seats_available} total seats`}
              </span>
            </div>
          </div>
        </div>

        {/* Book Button */}
        <Button
          onClick={() => onBook(flight)}
          disabled={isSoldOut}
          className="w-full"
        >
          {isSoldOut ? 'Sold Out' : 'Select Class & Book'}
        </Button>
      </Card>
    </motion.div>
  );
};

// Made with Bob
