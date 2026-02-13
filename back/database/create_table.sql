-- 도서관 테이블 생성
CREATE TABLE library (
    id SERIAL PRIMARY KEY,
    library_name VARCHAR(200) NOT NULL,
    sido_name VARCHAR(50),
    sigungu_name VARCHAR(50),
    library_type VARCHAR(50),
    closed_days TEXT,
    weekday_open_time TIME,
    weekday_close_time TIME,
    saturday_open_time TIME,
    saturday_close_time TIME,
    holiday_open_time TIME,
    holiday_close_time TIME,
    reading_seats INTEGER,
    book_count INTEGER,
    serial_count INTEGER,
    non_book_count INTEGER,
    max_loan_books INTEGER,
    max_loan_days INTEGER,
    address VARCHAR(500),
    operating_org VARCHAR(200),
    phone_number VARCHAR(50),
    land_area NUMERIC(12, 2),
    building_area NUMERIC(12, 2),
    homepage_url VARCHAR(500),
    latitude DOUBLE PRECISION,
    longitude DOUBLE PRECISION,
    data_date DATE,
    provider_code VARCHAR(20),
    provider_name VARCHAR(200)
);

-- 인덱스 생성
CREATE INDEX idx_library_sido ON library(sido_name);
CREATE INDEX idx_library_sigungu ON library(sigungu_name);
CREATE INDEX idx_library_type ON library(library_type);
CREATE INDEX idx_library_location ON library(latitude, longitude);
