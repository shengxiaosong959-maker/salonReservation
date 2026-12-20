import { pool } from '../db/pool.js';
import type { EmployeeInfo } from '../types/type.js';


//従業員情報取得
export const getEmployee = async (userId: string): Promise<EmployeeInfo | null> => {

  const result = await pool.query(
    `
    SELECT
      e.id AS id,
      e.name AS "employeeName",
      p.name AS permission,
      s.id AS "salonId",
      s.name AS "salonName",
      COUNT(b.id)::INTEGER AS "bedCount",
      c.color_code AS color

    FROM employees e

    JOIN salons s
      ON e.salon_id = s.id

    JOIN permissions p
      ON e.permission_id = p.id

    JOIN colors c
      ON e.color_id = c.id

    LEFT JOIN beds b
      ON s.id = b.salon_id

    WHERE e.user_id = $1

    GROUP BY
      e.id,
      e.name,
      p.name,
      s.id,
      s.name,
      c.color_code
    `,
    [userId]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as EmployeeInfo;
};

// スタッフ一覧取得
export const getUsers = async (salon_id: string) => {

  const result = await pool.query(
    `SELECT
       id,
       name
     FROM employees
     WHERE salon_id = $1
     AND is_active = TRUE
     ORDER BY id`,
    [salon_id]
  );

  return result.rows;
};

// ユーザー削除
export const DeleteEmployee = async (staffId: string) => {

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // ① 従業員を論理削除
        const result = await client.query(
            `
            UPDATE employees
            SET is_active = FALSE
            WHERE id = $1
            AND is_active = TRUE
            RETURNING user_id
            `,
            [staffId]
        );

        // 対象の従業員が存在しない場合
        if (result.rowCount === 0) {
            throw new Error('従業員が見つからないか、既に削除されています');
        }

        const userId = result.rows[0].user_id;

        // ② usernameとemailを変更
        await client.query(
            `
            UPDATE users
            SET
                username = 'deleted_' || id::text,
                email = 'deleted_' || id::text || '@deleted.invalid'
            WHERE id = $1
            `,
            [userId]
        );

        await client.query('COMMIT');

        return {
            success: true
        };

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};