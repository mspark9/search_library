const express = require('express');
const router = express.Router();
const { data } = require('../database/library');

// 도서관 검색 API
router.get('/search', (req, res) => {
  const { name } = req.query;

  if (!name) {
    return res.json([]);
  }

  const results = data.records.filter(library =>
    library.도서관명.includes(name)
  ).map(library => ({
    name: library.도서관명,
    address: library.소재지도로명주소,
    lat: parseFloat(library.위도),
    lng: parseFloat(library.경도),
    type: library.도서관유형,
    phone: library.도서관전화번호,
    weekdayHours: `${library.평일운영시작시각} - ${library.평일운영종료시각}`,
    saturdayHours: `${library.토요일운영시작시각} - ${library.토요일운영종료시각}`,
    holidayHours: `${library.공휴일운영시작시각} - ${library.공휴일운영종료시각}`,
    closedDays: library.휴관일,
    homepage: library.홈페이지주소
  }));

  res.json(results);
});

module.exports = router;
