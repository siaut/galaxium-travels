from models import Base, User, Flight, Booking
from db import engine, SessionLocal
from datetime import datetime, timedelta
import random

def seed():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    # Add demo users
    users = [
        User(name="Alice", email="alice@example.com"),
        User(name="Bob", email="bob@example.com"),
        User(name="Charlie", email="charlie@galaxium.com"),
        User(name="Diana", email="diana@moonmail.com"),
        User(name="Eve", email="eve@marsmail.com"),
        User(name="Frank", email="frank@venusmail.com"),
        User(name="Grace", email="grace@jupiter.com"),
        User(name="Heidi", email="heidi@europa.com"),
        User(name="Ivan", email="ivan@asteroidbelt.com"),
        User(name="Judy", email="judy@pluto.com"),
    ]
    db.add_all(users)
    db.commit()
    # Add demo flights
    flights_data = [
        {"origin": "Earth", "destination": "Mars", "departure_time": "2099-01-01T09:00:00Z", "arrival_time": "2099-01-01T17:00:00Z", "base_price": 1000000, "econ_seats": 8, "biz_seats": 4, "gal_seats": 2},
        {"origin": "Earth", "destination": "Moon", "departure_time": "2099-01-02T10:00:00Z", "arrival_time": "2099-01-02T14:00:00Z", "base_price": 500000, "econ_seats": 10, "biz_seats": 4, "gal_seats": 2},
        {"origin": "Mars", "destination": "Earth", "departure_time": "2099-01-03T12:00:00Z", "arrival_time": "2099-01-03T20:00:00Z", "base_price": 950000, "econ_seats": 12, "biz_seats": 4, "gal_seats": 2},
        {"origin": "Venus", "destination": "Earth", "departure_time": "2099-01-04T08:00:00Z", "arrival_time": "2099-01-04T18:00:00Z", "base_price": 1200000, "econ_seats": 6, "biz_seats": 2, "gal_seats": 1},
        {"origin": "Jupiter", "destination": "Europa", "departure_time": "2099-01-05T15:00:00Z", "arrival_time": "2099-01-05T19:00:00Z", "base_price": 2000000, "econ_seats": 5, "biz_seats": 2, "gal_seats": 1},
        {"origin": "Earth", "destination": "Venus", "departure_time": "2099-01-06T07:00:00Z", "arrival_time": "2099-01-06T15:00:00Z", "base_price": 1100000, "econ_seats": 8, "biz_seats": 3, "gal_seats": 1},
        {"origin": "Moon", "destination": "Mars", "departure_time": "2099-01-07T11:00:00Z", "arrival_time": "2099-01-07T19:00:00Z", "base_price": 800000, "econ_seats": 10, "biz_seats": 4, "gal_seats": 2},
        {"origin": "Mars", "destination": "Jupiter", "departure_time": "2099-01-08T13:00:00Z", "arrival_time": "2099-01-08T23:00:00Z", "base_price": 2500000, "econ_seats": 6, "biz_seats": 2, "gal_seats": 1},
        {"origin": "Europa", "destination": "Earth", "departure_time": "2099-01-09T09:00:00Z", "arrival_time": "2099-01-09T21:00:00Z", "base_price": 3000000, "econ_seats": 6, "biz_seats": 2, "gal_seats": 1},
        {"origin": "Earth", "destination": "Pluto", "departure_time": "2099-01-10T06:00:00Z", "arrival_time": "2099-01-11T06:00:00Z", "base_price": 5000000, "econ_seats": 4, "biz_seats": 2, "gal_seats": 1},
    ]
    flights = []
    for f in flights_data:
        econ_p = f["base_price"]
        biz_p = int(f["base_price"] * 1.5)
        gal_p = int(f["base_price"] * 2.5)
        total_seats = f["econ_seats"] + f["biz_seats"] + f["gal_seats"]
        flights.append(Flight(
            origin=f["origin"],
            destination=f["destination"],
            departure_time=f["departure_time"],
            arrival_time=f["arrival_time"],
            price=econ_p,
            seats_available=total_seats,
            economy_price=econ_p,
            business_price=biz_p,
            galaxium_price=gal_p,
            economy_seats_available=f["econ_seats"],
            business_seats_available=f["biz_seats"],
            galaxium_seats_available=f["gal_seats"],
        ))
    db.add_all(flights)
    db.commit()
    # Add demo bookings
    users = db.query(User).all()
    flights_db = db.query(Flight).all()
    statuses = ["booked", "cancelled", "completed"]
    seat_classes = ["economy", "business", "galaxium"]
    bookings = []
    now = datetime.utcnow()
    for i in range(20):
        user = random.choice(users)
        flight_item = random.choice(flights_db)
        status = random.choice(statuses)
        s_class = random.choice(seat_classes)
        if s_class == "business":
            price = flight_item.business_price
        elif s_class == "galaxium":
            price = flight_item.galaxium_price
        else:
            price = flight_item.economy_price
        booking_time = (now - timedelta(days=random.randint(0, 30), hours=random.randint(0, 23))).isoformat() + "Z"
        bookings.append(Booking(
            user_id=user.user_id,
            flight_id=flight_item.flight_id,
            status=status,
            booking_time=booking_time,
            seat_class=s_class,
            price=price
        ))
    db.add_all(bookings)
    db.commit()
    db.close()
    print("Database seeded with elaborate demo data!")

if __name__ == "__main__":
    seed() 