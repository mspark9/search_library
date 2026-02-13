# Google Colab에서 실행할 도서관 데이터 PostgreSQL 입력 코드
# 필요한 라이브러리 설치
# !pip install psycopg2-binary tqdm

import psycopg2
import csv
from tqdm import tqdm
from google.colab import files

# 1. CSV 파일 업로드
print("CSV 파일을 업로드해주세요...")
uploaded = files.upload()
csv_filename = list(uploaded.keys())[0]
print(f"업로드된 파일: {csv_filename}")

# 2. PostgreSQL 연결 설정
DB_CONFIG = {
    'host': 'your_host',        # 예: 'localhost' 또는 IP 주소
    'port': '5432',
    'database': 'your_database',
    'user': 'your_username',
    'password': 'your_password'
}

# 3. 데이터베이스 연결
conn = psycopg2.connect(**DB_CONFIG)
cursor = conn.cursor()
print("데이터베이스 연결 성공!")

# 4. 테이블 생성 (이미 존재하면 삭제 후 재생성)
create_table_sql = """
DROP TABLE IF EXISTS library;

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

CREATE INDEX idx_library_sido ON library(sido_name);
CREATE INDEX idx_library_sigungu ON library(sigungu_name);
CREATE INDEX idx_library_type ON library(library_type);
CREATE INDEX idx_library_location ON library(latitude, longitude);
"""

cursor.execute(create_table_sql)
conn.commit()
print("테이블 생성 완료!")

# 5. INSERT 쿼리
insert_sql = """
INSERT INTO library (
    library_name, sido_name, sigungu_name, library_type, closed_days,
    weekday_open_time, weekday_close_time, saturday_open_time, saturday_close_time,
    holiday_open_time, holiday_close_time, reading_seats, book_count, serial_count,
    non_book_count, max_loan_books, max_loan_days, address, operating_org,
    phone_number, land_area, building_area, homepage_url, latitude, longitude,
    data_date, provider_code, provider_name
) VALUES (
    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
    %s, %s, %s, %s, %s, %s, %s, %s, %s, %s,
    %s, %s, %s, %s, %s, %s, %s, %s
)
"""

# 6. 값 변환 함수
def convert_value(value, data_type):
    """빈 문자열을 None으로 변환하고, 타입에 맞게 변환"""
    if value == '' or value is None:
        return None

    if data_type == 'int':
        try:
            return int(value)
        except ValueError:
            return None
    elif data_type == 'float':
        try:
            return float(value)
        except ValueError:
            return None
    elif data_type == 'time':
        # 시간 형식 검증
        if ':' in value:
            return value
        return None
    elif data_type == 'date':
        # 날짜 형식 검증
        if '-' in value:
            return value
        return None
    else:
        return value

# 7. CSV 파일 읽기 및 데이터 입력
with open(csv_filename, 'r', encoding='utf-8-sig') as f:
    reader = csv.DictReader(f)
    rows = list(reader)

print(f"총 {len(rows)}개의 레코드를 입력합니다...")

success_count = 0
error_count = 0

for row in tqdm(rows, desc="데이터 입력 중"):
    try:
        values = (
            convert_value(row['library_name'], 'str'),
            convert_value(row['sido_name'], 'str'),
            convert_value(row['sigungu_name'], 'str'),
            convert_value(row['library_type'], 'str'),
            convert_value(row['closed_days'], 'str'),
            convert_value(row['weekday_open_time'], 'time'),
            convert_value(row['weekday_close_time'], 'time'),
            convert_value(row['saturday_open_time'], 'time'),
            convert_value(row['saturday_close_time'], 'time'),
            convert_value(row['holiday_open_time'], 'time'),
            convert_value(row['holiday_close_time'], 'time'),
            convert_value(row['reading_seats'], 'int'),
            convert_value(row['book_count'], 'int'),
            convert_value(row['serial_count'], 'int'),
            convert_value(row['non_book_count'], 'int'),
            convert_value(row['max_loan_books'], 'int'),
            convert_value(row['max_loan_days'], 'int'),
            convert_value(row['address'], 'str'),
            convert_value(row['operating_org'], 'str'),
            convert_value(row['phone_number'], 'str'),
            convert_value(row['land_area'], 'float'),
            convert_value(row['building_area'], 'float'),
            convert_value(row['homepage_url'], 'str'),
            convert_value(row['latitude'], 'float'),
            convert_value(row['longitude'], 'float'),
            convert_value(row['data_date'], 'date'),
            convert_value(row['provider_code'], 'str'),
            convert_value(row['provider_name'], 'str')
        )
        cursor.execute(insert_sql, values)
        success_count += 1
    except Exception as e:
        error_count += 1
        print(f"\n오류 발생: {e}")
        print(f"문제 데이터: {row['library_name']}")

# 8. 커밋 및 연결 종료
conn.commit()
cursor.close()
conn.close()

print(f"\n입력 완료!")
print(f"성공: {success_count}개")
print(f"실패: {error_count}개")
