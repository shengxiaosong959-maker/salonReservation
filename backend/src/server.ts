import express from 'express';
import reservationRoutes from './routes/reservationRoutes.js';
import LoginRoutes from './routes/LoginRoutes.js'; // 追加
import SettingRoutes from './routes/SettingRoutes.js'; // 追加
import cors from 'cors';
import { initializeTables } from './db/initializeTables.js';

await initializeTables();

const app = express();
const PORT = 3000;

app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json());

// 予約関連のルート
app.use('/api/reservations', reservationRoutes);

// ログイン関連のルート
app.use('/api', LoginRoutes); // 追加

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

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});