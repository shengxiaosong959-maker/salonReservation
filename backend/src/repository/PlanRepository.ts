import { pool } from '../db/pool.js';
import type { EmployeeInfo } from '../types/type.js';


// プラン一覧取得
export const getPlans = async (salon_id: string) => {

  const result = await pool.query(
    `SELECT
       id,
       name,
       price
     FROM plans
     WHERE salon_id = $1
     ORDER BY id`,
    [salon_id]
  );

  return result.rows;
};