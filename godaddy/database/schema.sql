-- Run in the existing Punya database. Non-destructive initial migration.
CREATE TABLE IF NOT EXISTS punya_enquiries (
 id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
 request_id CHAR(36) CHARACTER SET ascii NOT NULL UNIQUE,
 reference CHAR(20) CHARACTER SET ascii NOT NULL UNIQUE,
 service_key VARCHAR(200) NOT NULL,
 customer_name VARCHAR(120) NOT NULL,
 customer_phone VARCHAR(25) NOT NULL,
 travel_date DATE NULL,
 travellers SMALLINT UNSIGNED NOT NULL,
 hotel_preference VARCHAR(80) NOT NULL,
 pickup_location VARCHAR(200) NOT NULL DEFAULT '',
 payload_hash CHAR(64) CHARACTER SET ascii NOT NULL,
 status ENUM('new','reviewing','quoted','confirmed','cancelled','closed') NOT NULL DEFAULT 'new',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
 INDEX punya_enquiries_status_created (status,created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS punya_status_history (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 enquiry_id BIGINT UNSIGNED NOT NULL,
 status VARCHAR(30) NOT NULL,
 note VARCHAR(500) NULL,
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT punya_history_enquiry_fk FOREIGN KEY(enquiry_id) REFERENCES punya_enquiries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS punya_quotations (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 enquiry_id BIGINT UNSIGNED NOT NULL,
 amount DECIMAL(12,2) NOT NULL,
 currency CHAR(3) NOT NULL DEFAULT 'INR',
 terms TEXT NOT NULL,
 status ENUM('draft','sent','accepted','expired','declined') NOT NULL DEFAULT 'draft',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT punya_quote_enquiry_fk FOREIGN KEY(enquiry_id) REFERENCES punya_enquiries(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS punya_bookings (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 enquiry_id BIGINT UNSIGNED NOT NULL UNIQUE,
 quotation_id BIGINT UNSIGNED NOT NULL,
 status ENUM('confirmed','in_progress','completed','cancelled') NOT NULL DEFAULT 'confirmed',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT punya_booking_enquiry_fk FOREIGN KEY(enquiry_id) REFERENCES punya_enquiries(id),
 CONSTRAINT punya_booking_quote_fk FOREIGN KEY(quotation_id) REFERENCES punya_quotations(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS punya_payments (
 id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 booking_id BIGINT UNSIGNED NOT NULL,
 amount DECIMAL(12,2) NOT NULL,
 currency CHAR(3) NOT NULL DEFAULT 'INR',
 transaction_reference VARCHAR(150) NULL UNIQUE,
 status ENUM('pending','received','failed','refunded') NOT NULL DEFAULT 'pending',
 created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT punya_payment_booking_fk FOREIGN KEY(booking_id) REFERENCES punya_bookings(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
