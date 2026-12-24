import { useState, useEffect } from 'react';
import type { Flight, SeatClass } from '../../types';
import { Modal, Button } from '../common';
import { Plane, Calendar, Clock, DollarSign, Shield, Sparkles, Crown, Check } from 'lucide-react';
import { formatCurrency, formatDate, calculateDuration } from '../../utils/formatters';
import { bookFlight, isErrorResponse } from '../../services/api';
import { useUser } from '../../hooks/useUser';
import toast from 'react-hot-toast';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  flight: Flight | null;
  onSuccess: () => void;
}

export const BookingModal = ({ isOpen, onClose, flight, onSuccess }: BookingModalProps) => {
  const { user } = useUser();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState<SeatClass>('economy');

  const economyPrice = flight ? (flight.economy_price || flight.price) : 0;
  const businessPrice = flight ? (flight.business_price || Math.round(flight.price * 1.5)) : 0;
  const galaxiumPrice = flight ? (flight.galaxium_price || Math.round(flight.price * 2.5)) : 0;

  const economySeats = flight ? (flight.economy_seats_available ?? flight.seats_available) : 0;
  const businessSeats = flight ? (flight.business_seats_available ?? 0) : 0;
  const galaxiumSeats = flight ? (flight.galaxium_seats_available ?? 0) : 0;

  useEffect(() => {
    if (flight) {
      if (economySeats > 0) {
        setSelectedClass('economy');
      } else if (businessSeats > 0) {
        setSelectedClass('business');
      } else if (galaxiumSeats > 0) {
        setSelectedClass('galaxium');
      } else {
        setSelectedClass('economy');
      }
    }
  }, [flight]);

  if (!flight) return null;

  const seatClasses = [
    {
      id: 'economy' as SeatClass,
      name: 'Economy Class',
      icon: Shield,
      price: economyPrice,
      seats: economySeats,
      description: 'Standard cosmic seating with atmospheric cabin view',
      color: 'border-blue-500/40 text-blue-400 bg-blue-500/10',
      activeColor: 'border-blue-500 bg-blue-500/20 shadow-[0_0_15px_rgba(59,130,246,0.25)]',
    },
    {
      id: 'business' as SeatClass,
      name: 'Business Class',
      icon: Sparkles,
      price: businessPrice,
      seats: businessSeats,
      description: 'Priority warp-boarding, extra legroom & cosmic refreshments',
      color: 'border-purple-500/40 text-purple-400 bg-purple-500/10',
      activeColor: 'border-purple-500 bg-purple-500/20 shadow-[0_0_15px_rgba(168,85,247,0.25)]',
    },
    {
      id: 'galaxium' as SeatClass,
      name: 'Galaxium Class',
      icon: Crown,
      price: galaxiumPrice,
      seats: galaxiumSeats,
      description: 'VIP zero-G panoramic suite, hyper-lounge & premier amenities',
      color: 'border-amber-500/40 text-amber-400 bg-amber-500/10',
      activeColor: 'border-amber-500 bg-amber-500/20 shadow-[0_0_15px_rgba(245,158,11,0.25)]',
    },
  ];

  const activeOption = seatClasses.find((sc) => sc.id === selectedClass) || seatClasses[0];
  const totalPrice = activeOption.price;

  const handleConfirmBooking = async () => {
    if (!user) {
      toast.error('Please sign in to book a flight');
      return;
    }

    if (activeOption.seats < 1) {
      toast.error(`No seats available in ${activeOption.name}`);
      return;
    }

    setIsLoading(true);

    try {
      const result = await bookFlight({
        user_id: user.user_id,
        name: user.name,
        flight_id: flight.flight_id,
        seat_class: selectedClass,
      });

      if (isErrorResponse(result)) {
        toast.error(result.details || result.error);
        return;
      }

      toast.success(`Flight booked successfully in ${activeOption.name}!`);
      onSuccess();
      onClose();
    } catch (error: any) {
      toast.error(error.details || error.error || 'Failed to book flight');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Confirm Your Booking"
      size="lg"
    >
      <div className="space-y-6">
        {/* Flight Summary */}
        <div className="glass-card p-4 bg-white/5">
          <div className="flex items-center gap-3 mb-4">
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Departure */}
            <div className="flex items-start gap-3">
              <Calendar className="text-cosmic-purple mt-1" size={18} />
              <div>
                <p className="text-xs text-star-white/60">Departure</p>
                <p className="text-star-white font-medium text-sm">
                  {formatDate(flight.departure_time)}
                </p>
              </div>
            </div>

            {/* Arrival */}
            <div className="flex items-start gap-3">
              <Calendar className="text-cosmic-purple mt-1" size={18} />
              <div>
                <p className="text-xs text-star-white/60">Arrival</p>
                <p className="text-star-white font-medium text-sm">
                  {formatDate(flight.arrival_time)}
                </p>
              </div>
            </div>

            {/* Duration */}
            <div className="flex items-start gap-3">
              <Clock className="text-cosmic-purple mt-1" size={18} />
              <div>
                <p className="text-xs text-star-white/60">Duration</p>
                <p className="text-star-white font-medium text-sm">
                  {calculateDuration(flight.departure_time, flight.arrival_time)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Seat Class Selection */}
        <div>
          <h4 className="text-sm font-semibold text-star-white mb-3">
            Select Your Seat Class
          </h4>
          <div className="grid grid-cols-1 gap-3">
            {seatClasses.map((sc) => {
              const Icon = sc.icon;
              const isSelected = selectedClass === sc.id;
              const isAvailable = sc.seats > 0;

              return (
                <button
                  key={sc.id}
                  type="button"
                  disabled={!isAvailable}
                  onClick={() => isAvailable && setSelectedClass(sc.id)}
                  className={`w-full p-4 rounded-xl border text-left transition-all relative ${
                    isSelected
                      ? sc.activeColor
                      : isAvailable
                      ? 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10'
                      : 'border-white/5 bg-white/[0.02] opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${sc.color}`}>
                        <Icon size={20} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-star-white text-base">
                            {sc.name}
                          </h5>
                          {isSelected && (
                            <span className="p-0.5 rounded-full bg-alien-green text-black">
                              <Check size={12} />
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-star-white/70 mt-1">
                          {sc.description}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-lg font-bold text-star-white">
                        {formatCurrency(sc.price)}
                      </p>
                      <p
                        className={`text-xs mt-0.5 font-medium ${
                          isAvailable ? 'text-alien-green' : 'text-red-400'
                        }`}
                      >
                        {isAvailable ? `${sc.seats} seats left` : 'Sold out'}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Passenger Info */}
        {user && (
          <div className="glass-card p-4 bg-white/5">
            <h4 className="text-sm font-semibold text-star-white mb-2">
              Passenger Information
            </h4>
            <p className="text-star-white">{user.name}</p>
            <p className="text-star-white/60 text-sm">{user.email}</p>
          </div>
        )}

        {/* Price Summary */}
        <div className="flex items-center justify-between p-4 glass-card bg-cosmic-gradient rounded-xl">
          <div>
            <div className="flex items-center gap-2">
              <DollarSign className="text-white" size={24} />
              <span className="text-white font-semibold">Total Price</span>
            </div>
            <p className="text-xs text-white/80 mt-0.5">
              Class: <span className="font-medium text-white">{activeOption.name}</span>
            </p>
          </div>
          <span className="text-2xl font-bold text-white">
            {formatCurrency(totalPrice)}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <Button
            variant="secondary"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmBooking}
            isLoading={isLoading}
            disabled={activeOption.seats < 1}
            className="flex-1"
          >
            {activeOption.seats < 1 ? 'Selected Class Sold Out' : 'Confirm Booking'}
          </Button>
        </div>

        <p className="text-xs text-star-white/60 text-center">
          By confirming, you agree to our terms and conditions
        </p>
      </div>
    </Modal>
  );
};

// Made with Bob
