-- ========================================================
-- PARKORA SEED DATA
-- Fictional Seed Data for Parking Marketplace Demonstration
-- Password for all demo accounts: 'password123'
-- Hash generated via bcrypt: $2a$10$F7nJSSvgVtX0OaJ1NrWZ7eek.662gYVLajmPV7xzUeOkpPzDjwAKu
-- ========================================================

-- Users: Apartment Space Owners and Car Owners
INSERT INTO users (id, full_name, email, phone, password_hash, role) VALUES
(1, 'Priya Sundaram', 'spaceowner@parkora.com', '+91 98765 12345', '$2a$10$F7nJSSvgVtX0OaJ1NrWZ7eek.662gYVLajmPV7xzUeOkpPzDjwAKu', 'space_owner'),
(2, 'Arjun Verma', 'carowner@parkora.com', '+91 98765 43210', '$2a$10$F7nJSSvgVtX0OaJ1NrWZ7eek.662gYVLajmPV7xzUeOkpPzDjwAKu', 'car_owner'),
(3, 'Vikramaditya Singhania', 'vikram@parkora.com', '+91 98200 11223', '$2a$10$F7nJSSvgVtX0OaJ1NrWZ7eek.662gYVLajmPV7xzUeOkpPzDjwAKu', 'space_owner'),
(4, 'Ananya Deshmukh', 'ananya@parkora.com', '+91 99300 44556', '$2a$10$F7nJSSvgVtX0OaJ1NrWZ7eek.662gYVLajmPV7xzUeOkpPzDjwAKu', 'car_owner');

-- Parking Spaces
INSERT INTO parking_spaces (id, owner_id, title, description, address, locality, city, postal_code, latitude, longitude, space_type, car_size_suitability, facilities, is_active, verified, permission_declared, image_urls) VALUES
(1, 1, 'Prestige Ozone Underground Bay B-12', 'Secured basement parking with 24/7 security guard, CCTV coverage, automated boom barrier entry, and high ceilings suitable for premium sedans and SUVs.', 'Prestige Ozone, Varthur Road, Whitefield', 'Whitefield', 'Bengaluru', '560066', 12.9698000, 77.7499000, 'basement', 'all', '["24/7 Security", "CCTV Surveillance", "Automated Boom Barrier", "Covered", "EV Fast Charging"]', 1, 1, 1, '["/images/parking/prestige_ozone_bay.jpg", "/images/parking/bandra_west_basement.jpg"]'),

(2, 1, 'Indiranagar 100ft Road Covered Slot P-4', 'Reserved covered stilt parking located just 150m off 100ft road. Private gated residential compound with keycard access.', 'Defence Colony, 100 Feet Road, Indiranagar', 'Indiranagar', 'Bengaluru', '560038', 12.9784000, 77.6408000, 'covered', 'all', '["Covered", "24/7 Security", "CCTV Surveillance", "Wheelchair Accessible"]', 1, 1, 1, '["/images/parking/indiranagar_covered.jpg", "/images/parking/bkc_signature_covered.jpg"]'),

(3, 3, 'Bandra West Horizon Heights Bay 03', 'Prime residential parking in sea-facing apartment tower with biometric access, high-speed EV wallbox charger and wide vehicle clearance.', 'Perry Cross Road, Bandra West', 'Bandra West', 'Mumbai', '400050', 19.0596000, 72.8295000, 'basement', 'sedan', '["EV Fast Charging", "Biometric Access", "24/7 Security", "CCTV Surveillance", "Valet Assist"]', 1, 1, 1, '["/images/parking/bandra_west_basement.jpg", "/images/parking/bkc_signature_covered.jpg"]'),

(4, 3, 'Koramangala 4th Block Stilt Slot S-09', 'Quiet cul-de-sac residential stilt parking with wide ramp, motion-sensor LED lighting, and direct street egress.', '17th Main, 4th Block, Koramangala', 'Koramangala', 'Bengaluru', '560034', 12.9345000, 77.6265000, 'stilt', 'all', '["Covered", "CCTV Surveillance", "24/7 Security"]', 1, 1, 1, '["/images/parking/koramangala_stilt.jpg", "/images/parking/indiranagar_covered.jpg"]'),

(5, 1, 'HSR Layout Sector 2 Open Paved Lot', 'Dedicated secure paved driveway spot with automated sensor gate and perimeter CCTV. Perfect for compact cars and executive sedans.', '27th Main, Sector 2, HSR Layout', 'HSR Layout', 'Bengaluru', '560102', 12.9116000, 77.6389000, 'open', 'all', '["CCTV Surveillance", "Sensor Gate", "Well Lit"]', 1, 1, 1, '["/images/parking/hsr_layout_driveway.jpg", "/images/parking/hsr_layout_open.jpg"]'),

(6, 3, 'BKC Signature Enclave Executive Spot E-1', 'Premium covered parking next to BKC commercial hub. 24/7 manned security, wide bays, clean epoxy flooring, and EV charging station.', 'Near Diamond Bourse, Bandra Kurla Complex', 'BKC', 'Mumbai', '400051', 19.0667000, 72.8683000, 'covered', 'all', '["24/7 Security", "EV Fast Charging", "CCTV Surveillance", "Automated Boom Barrier"]', 1, 1, 1, '["/images/parking/bkc_signature_covered.jpg", "/images/parking/indiranagar_covered.jpg"]');

-- Parking Rates
INSERT INTO parking_rates (parking_space_id, hourly_rate, daily_rate, weekly_rate, monthly_rate, currency) VALUES
(1, 60.00, 420.00, 2400.00, 8500.00, 'INR'),
(2, 75.00, 500.00, 2800.00, 9500.00, 'INR'),
(3, 120.00, 800.00, 4500.00, 16000.00, 'INR'),
(4, 55.00, 380.00, 2200.00, 7800.00, 'INR'),
(5, 40.00, 280.00, 1600.00, 5500.00, 'INR'),
(6, 110.00, 750.00, 4200.00, 14500.00, 'INR');

-- Parking Availability
INSERT INTO parking_availability (parking_space_id, day_of_week, start_time, end_time, is_blocked) VALUES
(1, NULL, '00:00:00', '23:59:59', 0),
(2, NULL, '06:00:00', '23:00:00', 0),
(3, NULL, '00:00:00', '23:59:59', 0),
(4, NULL, '00:00:00', '23:59:59', 0),
(5, NULL, '07:00:00', '22:00:00', 0),
(6, NULL, '00:00:00', '23:59:59', 0);

-- Fictional Seed Bookings
INSERT INTO bookings (id, booking_ref, parking_space_id, car_owner_id, car_reg_number, car_model, driving_license_ref, start_time, end_time, duration_type, duration_value, total_amount, status, additional_instructions) VALUES
(1, 'PRK-2026-8841', 1, 2, 'KA-01-MJ-4491', 'BMW 3 Series Gran Limousine (Silver)', 'DL-0420110055231', '2026-11-29 10:00:00', '2026-11-29 18:00:00', 'hourly', 8, 480.00, 'approved', 'Please inform the security guard at the gate for bay B-12 access.'),
(2, 'PRK-2026-7210', 2, 2, 'KA-01-MJ-4491', 'BMW 3 Series Gran Limousine (Silver)', 'DL-0420110055231', '2026-11-25 09:00:00', '2026-11-25 17:00:00', 'hourly', 8, 600.00, 'completed', 'Parked smoothly. Clean garage.'),
(3, 'PRK-2026-3392', 1, 4, 'MH-02-CB-1902', 'Mercedes C-Class (Grey)', 'DL-1420160098412', '2026-12-01 08:00:00', '2026-12-03 20:00:00', 'daily', 3, 1260.00, 'pending', 'Need overnight charging for 2 days.');

-- Fictional Seed Transactions
INSERT INTO transactions (id, transaction_ref, booking_id, user_id, amount, payment_method, payment_status, payment_details) VALUES
(1, 'TXN-PRK-892173491', 2, 2, 600.00, 'demo_upi', 'success', '{"vpa":"arjun@okaxis","provider":"Demo UPI Gateway","ref":"UPI-77182901"}');

-- Fictional Seed Notifications
INSERT INTO notifications (id, user_id, type, title, message, link, is_read) VALUES
(1, 1, 'booking_request', 'New Booking Request', 'Ananya Deshmukh requested 3 days parking at Prestige Ozone Underground Bay B-12.', '/dashboard/owner', 0),
(2, 2, 'booking_approved', 'Booking Approved!', 'Priya Sundaram approved your booking for Prestige Ozone Bay B-12. Proceed to Demo Payment.', '/checkout/1', 0);

-- Fictional Seed Enquiries
INSERT INTO enquiries (id, category, name, email, phone, subject, message, status) VALUES
(1, 'apartment_owner', 'Rajesh Kulkarni', 'rajesh@example.com', '+91 98450 11223', 'Listing 3 basement slots in apartment society', 'Hello, our RWA has approved renting out 3 visitor slots for verified neighbours. How does verification work?', 'new'),
(2, 'car_owner', 'Sneha Rao', 'sneha@example.com', '+91 98451 99887', 'Monthly EV charging pass question', 'Do all basement slots listed with EV charging include electricity in the hourly rate?', 'new');
