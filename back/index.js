const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const searchRoute = require('./routes/getSearchRoute');
const nearbyRoute = require('./routes/getNearbyRoute');
const startServer = require('./routes/listenRoute');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// 라우트 연결
app.use('/api/libraries', searchRoute);
app.use('/api/libraries', nearbyRoute);

// 서버 시작
startServer(app, PORT);
