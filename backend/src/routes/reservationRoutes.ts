import { Router } from 'express';
import { addReservation , UpdateReservation , getReservation , deleteReservation , GetUsers , GetPlans } from '../controllers/ReservationController.js';
import { getColorSelection } from '../controllers/SettingController.js';
import { LoginControll } from '../controllers/LoginController.js';


const router = Router();
//予約関連
router.get('/Calendar', getReservation);
router.post('/Calendar', addReservation);
router.put('/Calendar/:id', UpdateReservation);
router.delete('/Calendar/:id', deleteReservation);

// スタッフ一覧取得
router.get('/employees', GetUsers);

// プラン一覧取得
router.get('/plans', GetPlans);

// 色一覧取得
router.get('/colors/:id', getColorSelection);


export default router;