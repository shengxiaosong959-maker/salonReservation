import { Router } from 'express';

import {
    getColorSelection,
    UpdateEmployee,
    UpdateUser,
    getNewColorSelection,
    CreateEmployeeAccount,
    deleteEmployee,
    updateSalonInfo,
    getSalonInfo
} from '../controllers/SettingController.js';

const router = Router();


router.get('/UserSetting', getColorSelection);

router.put('/UserSetting/Employee', UpdateEmployee);

router.put('/UserSetting/User', UpdateUser);

router.get('/AddEmployee' , getNewColorSelection);

router.put('/AddNewEmployee' , CreateEmployeeAccount)

router.put('/AddNewEmployee/:staffId', deleteEmployee);

router.put('/UpdateSalonInfo', updateSalonInfo);

router.get('/UpdateSalonInfo/:salonId', getSalonInfo);


export default router;