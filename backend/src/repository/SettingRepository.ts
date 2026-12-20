import { pool } from '../db/pool.js';
import argon2 from 'argon2';
import type { Employee , LoginUser , EmployeeAccountRequest , SalonInfo , ColorList , UserSettingInfo , Permissions , BusinessHour } from '../types/type.js';


// 新規登録
export const createEmployeeAccount = async (data: EmployeeAccountRequest) => {

  // パスワードをハッシュ化
  const passwordHash = await argon2.hash(data.password);

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    // ① usersにログイン情報を登録
    const userResult = await client.query(
      `INSERT INTO users (
        username,
        password_hash,
        email
      )
      VALUES ($1, $2, $3)
      RETURNING id`,
      [
        data.username,
        passwordHash,
        data.email
      ]
    );

    const userId = userResult.rows[0].id;

    // ② employeesに従業員情報を登録
    const employeeResult = await client.query(
      `INSERT INTO employees (
        user_id,
        salon_id,
        name,
        permission_id,
        color_id
      )
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id`,
      [
        userId,
        data.salon_id,
        data.name,
        data.permission,
        data.color_id
      ]
    );

    const employeeId = employeeResult.rows[0].id;

    await client.query('COMMIT');

    return {
      success: true,
      userId,
      employeeId
    };

  } catch (error) {

    await client.query('ROLLBACK');
    throw error;

  } finally {

    client.release();

  }
};



// 同じ店舗で使われていない色だけを出力
export const getColorList = async (salon_id: string) => {
  const result = await pool.query(
    `
    SELECT
      c.id,
      c.color_name AS "colorName",
      c.color_code AS "colorCode"
    FROM colors c
    WHERE NOT EXISTS (
      SELECT 1
      FROM employees e
      WHERE e.color_id = c.id
        AND e.salon_id = $1
        AND e.is_active = TRUE
    )
    ORDER BY c.id
    `,
    [salon_id]
  );

  return result.rows as ColorList[];
};

// 自分が現在使用しているカラーを取得
export const getMyColor = async (employeeId: string) => {
  const result = await pool.query(
    `
    SELECT
      c.id,
      c.color_name AS "colorName",
      c.color_code AS "colorCode"
    FROM employees e
    JOIN colors c ON e.color_id = c.id
    WHERE e.id = $1
      AND e.is_active = TRUE
    `,
    [employeeId]
  );

  return result.rows[0] as ColorList | undefined;
};


// メールアドレス取得
export const getUserSetting = async (employeeId: string) => {
    const result = await pool.query(
        `
        SELECT
            u.email AS "email"
        FROM employees e
        JOIN users u
            ON e.user_id = u.id
        WHERE e.id = $1
          AND e.is_active = TRUE
        `,
        [employeeId]
    );
    

    return result.rows[0] as UserSettingInfo | undefined;
};


// 名前、色、メールアドレスの更新
export const updateEmployeeProfile = async (
    employeeId: string,
    employeeName: string,
    employeeColor: string,
    email: string
): Promise<string | null> => {

    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        // employeesの名前とカラーを更新
        const employeeResult = await client.query(
            `
            UPDATE employees
            SET
                name = $1,
                color_id = $2
            WHERE id = $3
              AND is_active = TRUE
            RETURNING user_id
            `,
            [
                employeeName,
                employeeColor,
                employeeId
            ]
        );

        if (employeeResult.rowCount === 0) {
            throw new Error('従業員情報が見つかりません');
        }

        // 更新対象のuser_idを取得
        const userId = String(employeeResult.rows[0].user_id);

        // usersのメールアドレスを更新
        const userResult = await client.query(
            `
            UPDATE users
            SET email = $1
            WHERE id = $2
            RETURNING id
            `,
            [
                email,
                userId
            ]
        );

        if (userResult.rowCount === 0) {
            throw new Error('ユーザー情報が見つかりません');
        }

        await client.query('COMMIT');

        return userId;

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;

    } finally {
        client.release();
    }
};

// 権限一覧取得
export const getPermission = async () => {
    const result = await pool.query(
        `
        SELECT
            id , name
        FROM permissions
        `,
    );
    

    return result.rows as Permissions[];
};

export const UpdateSalonInfo = async (data: SalonInfo) => {
    const result = await pool.query(
        `UPDATE salons
         SET
            name = $1,
            address = $2,
            phone = $3,
            opening_time = $4,
            closing_time = $5
         WHERE id = $6`,
        [
            data.name,
            data.address,
            data.phone,
            data.opening_time,
            data.closing_time,
            data.id
        ]
    );

    return result.rowCount;
};

export const GetSalonInfo = async (data : string) => {
  const result = await pool.query(
    `
      SELECT id, name, address, phone, opening_time, closing_time
      FROM salons
      WHERE id = $1
    ` , [data]
  )

  return result.rows[0] as SalonInfo;
}

export const businessHour = async (salonId : string) =>{
  const result = await pool.query(
    `
      SELECT opening_time, closing_time
      FROM salons
      WHERE id = $1
    ` , [salonId]
  )

  return result.rows[0] as BusinessHour;
}
