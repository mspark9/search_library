const express = require('express');
const router = express.Router();
const { data } = require('../database/library');

// 위치 기반 도서관 검색 API
router.get('/nearby', (req, res) => {
  const { lat, lng, radius = 5 } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: '위도와 경도가 필요합니다.' });
  }

  const userLat = parseFloat(lat);
  const userLng = parseFloat(lng);
  const maxRadius = parseFloat(radius);

  // 거리 계산 함수 (Haversine formula)
  const getDistance = (lat1, lng1, lat2, lng2) => {
    const R = 6371; // 지구 반경 (km)
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const results = data.records
    .map(library => {
      const libLat = parseFloat(library.위도);
      const libLng = parseFloat(library.경도);
      if (isNaN(libLat) || isNaN(libLng)) return null;

      const distance = getDistance(userLat, userLng, libLat, libLng);
      return {
        name: library.도서관명,
        address: library.소재지도로명주소,
        lat: libLat,
        lng: libLng,
        type: library.도서관유형,
        phone: library.도서관전화번호,
        weekdayHours: `${library.평일운영시작시각} - ${library.평일운영종료시각}`,
        saturdayHours: `${library.토요일운영시작시각} - ${library.토요일운영종료시각}`,
        holidayHours: `${library.공휴일운영시작시각} - ${library.공휴일운영종료시각}`,
        closedDays: library.휴관일,
        homepage: library.홈페이지주소,
        distance: distance
      };
    })
    .filter(lib => lib && lib.distance <= maxRadius)
    .sort((a, b) => a.distance - b.distance);

  res.json(results);
});

module.exports = router;
