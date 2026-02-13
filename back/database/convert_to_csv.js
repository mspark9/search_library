const fs = require('fs');
const path = require('path');

// library.js 데이터 가져오기
const { data } = require('./library.js');

// CSV 헤더 (영문 컬럼명)
const headers = [
    'library_name',
    'sido_name',
    'sigungu_name',
    'library_type',
    'closed_days',
    'weekday_open_time',
    'weekday_close_time',
    'saturday_open_time',
    'saturday_close_time',
    'holiday_open_time',
    'holiday_close_time',
    'reading_seats',
    'book_count',
    'serial_count',
    'non_book_count',
    'max_loan_books',
    'max_loan_days',
    'address',
    'operating_org',
    'phone_number',
    'land_area',
    'building_area',
    'homepage_url',
    'latitude',
    'longitude',
    'data_date',
    'provider_code',
    'provider_name'
];

// 한글 필드명 매핑
const fieldMapping = {
    '도서관명': 'library_name',
    '시도명': 'sido_name',
    '시군구명': 'sigungu_name',
    '도서관유형': 'library_type',
    '휴관일': 'closed_days',
    '평일운영시작시각': 'weekday_open_time',
    '평일운영종료시각': 'weekday_close_time',
    '토요일운영시작시각': 'saturday_open_time',
    '토요일운영종료시각': 'saturday_close_time',
    '공휴일운영시작시각': 'holiday_open_time',
    '공휴일운영종료시각': 'holiday_close_time',
    '열람좌석수': 'reading_seats',
    '자료수(도서)': 'book_count',
    '자료수(연속간행물)': 'serial_count',
    '자료수(비도서)': 'non_book_count',
    '대출가능권수': 'max_loan_books',
    '대출가능일수': 'max_loan_days',
    '소재지도로명주소': 'address',
    '운영기관명': 'operating_org',
    '도서관전화번호': 'phone_number',
    '부지면적': 'land_area',
    '건물면적': 'building_area',
    '홈페이지주소': 'homepage_url',
    '위도': 'latitude',
    '경도': 'longitude',
    '데이터기준일자': 'data_date',
    '제공기관코드': 'provider_code',
    '제공기관명': 'provider_name'
};

// CSV 값 이스케이프 처리
function escapeCSV(value) {
    if (value === null || value === undefined || value === '') {
        return '';
    }
    const str = String(value);
    // 쉼표, 따옴표, 줄바꿈이 포함된 경우 따옴표로 감싸기
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes('\r')) {
        return '"' + str.replace(/"/g, '""') + '"';
    }
    return str;
}

// 레코드를 CSV 행으로 변환
function recordToCSVRow(record) {
    return headers.map(header => {
        // 한글 키 찾기
        const koreanKey = Object.keys(fieldMapping).find(k => fieldMapping[k] === header);
        const value = record[koreanKey] || '';
        return escapeCSV(value);
    }).join(',');
}

// CSV 생성
const csvLines = [headers.join(',')];

data.records.forEach(record => {
    csvLines.push(recordToCSVRow(record));
});

const csvContent = csvLines.join('\n');

// 파일 저장
const outputPath = path.join(__dirname, 'library_data.csv');
fs.writeFileSync(outputPath, '\ufeff' + csvContent, 'utf8'); // BOM 추가 (한글 호환)

console.log(`CSV 파일 생성 완료: ${outputPath}`);
console.log(`총 ${data.records.length}개의 레코드가 저장되었습니다.`);
