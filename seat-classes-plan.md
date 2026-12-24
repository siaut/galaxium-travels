# Plan: Seat Classes Implementation (Economy, Business, Galaxium)

## Top-Level Overview
Implement three distinct seat classes—**Economy**, **Business**, and **Galaxium**—for Galaxium Travels across the entire booking system. Each flight will have dedicated seat quotas and distinct pricing for each class, while maintaining full backward compatibility with single-price flights and legacy bookings via graceful defaults. Users will be able to view class availability and prices on flights, select their desired class during the booking flow, and view their booked class in their booking history.

---

## Sub-Tasks

### Sub-Task 1: Backend Data Model & Schema Updates (with Backward Compatibility Defaults)
- **Intent**: Extend the SQLAlchemy database models and Pydantic schemas to store and transmit class-specific seat quotas, prices, and booking class information with default fallbacks for existing/legacy data.
- **Expected Outcomes**:
  - `Flight` model includes fields for `economy_price`, `business_price`, `galaxium_price`, `economy_seats_available`, `business_seats_available`, and `galaxium_seats_available`, with base `price` and total `seats_available` retained.
  - `Booking` model includes `seat_class` (defaulting to `'economy'`) and `price` (nullable/defaulting to flight base price).
  - Pydantic schema `FlightOut` exposes class-specific prices and seat availability with fallbacks to base `price` and `seats_available` if class fields are empty.
  - Pydantic schema `BookingRequest` accepts optional `seat_class: Optional[str] = 'economy'`.
  - Pydantic schema `BookingOut` returns `seat_class` (defaulting to `'economy'`) and `price`.
- **Todo List**:
  - [ ] Update `Flight` and `Booking` models in `booking_system_backend/models.py` with default column values.
  - [ ] Update Pydantic schemas (`FlightOut`, `BookingRequest`, `BookingOut`) in `booking_system_backend/schemas.py` with optional defaults for backward compatibility.
- **Relevant Context**:
  - `booking_system_backend/models.py`
  - `booking_system_backend/schemas.py`
- **Status**: `[x] done`

---

### Sub-Task 2: Backend Services, API Logic & Seed Data
- **Intent**: Implement class-specific booking and cancellation logic with default class fallback handling, price calculation, and updated demo data seeding.
- **Expected Outcomes**:
  - `book_flight` defaults to `'economy'` class if `seat_class` is not provided.
  - Quota checks and seat decrements apply to the selected class (and synchronize total `seats_available`).
  - `cancel_booking` restores seat capacity to the corresponding seat class (defaulting to `'economy'` if legacy booking).
  - `seed.py` initializes multi-class quotas, distinct class pricing, and demo bookings with various seat classes.
- **Todo List**:
  - [ ] Update `book_flight` in `booking_system_backend/services/booking.py` to validate seat class (defaulting to `'economy'`), check class quota, decrement class seats, and record class price.
  - [ ] Update `cancel_booking` in `booking_system_backend/services/booking.py` to increment the class-specific seat count upon cancellation with fallback to economy.
  - [ ] Update `booking_system_backend/seed.py` with multi-class quotas and prices for all demo flights and bookings.
- **Relevant Context**:
  - `booking_system_backend/services/booking.py`
  - `booking_system_backend/seed.py`
  - `booking_system_backend/server.py`
- **Status**: `[x] done`

---

### Sub-Task 3: Backend Tests Update
- **Intent**: Update and expand backend test suites to verify seat class booking rules, quota management, error handling, and backward compatibility.
- **Expected Outcomes**:
  - All unit tests and REST API endpoint tests pass, including legacy booking requests (without `seat_class`) and multi-class booking requests.
- **Todo List**:
  - [ ] Update `test_services.py` to test bookings across Economy, Business, and Galaxium classes, class exhaustion, invalid classes, legacy fallback booking, and class-specific cancellations.
  - [ ] Update `test_rest.py` to test `/book` with and without `seat_class` payloads and `/flights` response structure.
  - [ ] Execute pytest test suite to validate all backend test cases.
- **Relevant Context**:
  - `booking_system_backend/tests/test_services.py`
  - `booking_system_backend/tests/test_rest.py`
- **Status**: `[x] done`

---

### Sub-Task 4: Frontend Type Definitions & API Service Updates
- **Intent**: Align frontend TypeScript definitions and API contract with backend changes while supporting legacy fallback fields.
- **Expected Outcomes**:
  - TypeScript types reflect optional/fallback class prices, class seats, booking seat classes, and request contracts without type errors.
- **Todo List**:
  - [ ] Add `SeatClass` type (`'economy' | 'business' | 'galaxium'`) and update `Flight`, `Booking`, and `BookingRequest` interfaces in `booking_system_frontend/src/types/index.ts` with optional class fields.
  - [ ] Verify `booking_system_frontend/src/services/api.ts` passes the updated request structure.
- **Relevant Context**:
  - `booking_system_frontend/src/types/index.ts`
  - `booking_system_frontend/src/services/api.ts`
- **Status**: `[x] done`

---

### Sub-Task 5: Frontend UI Components for Seat Class Selection & Display
- **Intent**: Provide intuitive, cosmic-themed UI for viewing class tiers on flight cards, selecting class during booking, and displaying booked class details, with fallbacks for legacy data.
- **Expected Outcomes**:
  - Flight cards display class options (Economy, Business, Galaxium) with prices and availability badges, falling back to base price if class prices are not present.
  - Booking modal offers a class selector with price updates, feature highlights, sold-out states, and default selection to Economy.
  - My Bookings cards show the booked seat class badge and recorded price (falling back to Economy / base price if legacy).
- **Todo List**:
  - [ ] Update `FlightCard.tsx` to display seat class tiers, prices, and availability indicators with fallbacks.
  - [ ] Update `BookingModal.tsx` to include an interactive seat class selection interface (Economy, Business, Galaxium) that updates total price and handles sold-out tiers.
  - [ ] Update `BookingCard.tsx` to display the booked seat class badge and recorded price with fallback.
  - [ ] Verify frontend build and layout responsiveness across pages.
- **Relevant Context**:
  - `booking_system_frontend/src/components/flights/FlightCard.tsx`
  - `booking_system_frontend/src/components/bookings/BookingModal.tsx`
  - `booking_system_frontend/src/components/bookings/BookingCard.tsx`
  - `booking_system_frontend/src/pages/Flights.tsx`
  - `booking_system_frontend/src/pages/MyBookings.tsx`
- **Status**: `[x] done`
