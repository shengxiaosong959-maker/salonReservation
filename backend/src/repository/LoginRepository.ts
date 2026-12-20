import argon2 from 'argon2';
import type { LoginUser , LoginRequest , EmployeeInfo } from '../types/type.js';
import { pool } from '../db/pool.js';





export const LoginAllow = async (user: LoginRequest): Promise<string | null> => {

    const result = await pool.query(
    `SELECT id, password_hash FROM users WHERE username = $1 `,
    [user.username]
    );

    if (result.rows.length === 0) {
    return null;
    }

    const hash = result.rows[0].password_hash;

    //ハッシュ値を比較する
    const success = await argon2.verify(
    hash,
    user.password
    );

    if (!success) {
        return null;
    }

    return result.rows[0].id;
};



export const updateUserAccount = async (
    employeeId: string,
    userName: string,
    password: string
): Promise<boolean> => {

    // パスワードをハッシュ化
    const passwordHash = await argon2.hash(password);

    const result = await pool.query(
        `
        UPDATE users u
        SET
            username = $1,
            password_hash = $2
        FROM employees e
        WHERE e.user_id = u.id
          AND e.id = $3
          AND e.is_active = TRUE
        RETURNING u.id
        `,
        [
            userName,
            passwordHash,
            employeeId
        ]
    );

    if(result.rowCount === null){
        return false;
    }

    return result.rowCount > 0;
};
