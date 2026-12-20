
import 'dotenv/config';
import express from 'express';
import reservationRoutes from './routes/reservationRoutes.js';
import LoginRoutes from './routes/LoginRoutes.js';
import SettingRoutes from './routes/SettingRoutes.js';
import cors from 'cors';
import { initializeTables } from './db/initializeTables.js';

const app = express();

const PORT = process.env.PORT || 3000;

// 許可するフロントエンドのURL
const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL
].filter((origin): origin is string => Boolean(origin));

// CORS設定
app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());

// 予約関連のルート
app.use('/api/reservations', reservationRoutes);

// ログイン関連のルート
app.use('/api', LoginRoutes);

// セッティング関連のルート
app.use('/api/users', SettingRoutes);

// テストAPI
app.post('/api/test', (req, res) => {
  console.log(req.body);
  res.json({
    message: 'データを受信しました',
    receivedData: req.body
  });
});

// 疎通確認用API
app.get('/api/health', (_req, res) => {
  res.json({ message: 'Hello World' });
});

// DB初期化後にサーバーを起動
await initializeTables();

app.listen(PORT, () => {
  console.log(`Server running at port ${PORT}`);
});
