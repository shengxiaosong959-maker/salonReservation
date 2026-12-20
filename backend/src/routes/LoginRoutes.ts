import { Router } from 'express';
import { LoginControll , reEmployee } from '../controllers/LoginController.js';

const router = Router();

router.post('/Login', LoginControll);

router.get('/users/reEmployee', reEmployee);

export default router;