import { pool } from '../db/pool.js';
import type { EmployeeInfo } from '../types/type.js';

// ログインユーザーの従業員情報を取得
export const getEmployee = async (employeeId: string): Promise<EmployeeInfo | null> => {

  const result = await pool.query(
    `
    SELECT
      e.id AS id,
      e.name AS "employeeName",
      p.name AS permission,
      s.id AS "salonId",
      s.name AS "salonName",
      COUNT(b.id)::INTEGER AS "bedCount"

    FROM employees e

    JOIN salons s
      ON e.salon_id = s.id

    JOIN permissions p
      ON e.permission_id = p.id

    LEFT JOIN beds b
      ON s.id = b.salon_id

    WHERE e.id = $1

    GROUP BY
      e.id,
      e.name,
      p.name,
      s.id,
      s.name
    `,
    [employeeId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as EmployeeInfo;
};



