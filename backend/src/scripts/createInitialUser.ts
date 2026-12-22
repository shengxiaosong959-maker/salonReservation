import dotenv from 'dotenv';
import argon2 from 'argon2';

// 最初に本番環境の設定を読み込む
dotenv.config({
  path: '.env.production',
  override: true
});

// 環境変数を読み込んだ後にDB接続を作成する
const { pool } = await import('../db/pool.js');

console.log(
  '接続先DB:',
  new URL(process.env.DATABASE_URL!).hostname
);

const createInitialUser = async () => {
  const client = await pool.connect();

  try {
    // 環境変数から初期ログイン情報を取得
    const username = process.env.INITIAL_ADMIN_USERNAME;
    const password = process.env.INITIAL_ADMIN_PASSWORD;
    const email = process.env.INITIAL_ADMIN_EMAIL;

    // 従業員情報
    const name = process.env.INITIAL_ADMIN_NAME;
    const salonId = process.env.INITIAL_ADMIN_SALON_ID;
    const permissionId = process.env.INITIAL_ADMIN_PERMISSION_ID;

    if (
      !username || !password || !email ||
      !name || !salonId || !permissionId
    ) {
      throw new Error('初期ユーザー情報が設定されていません');
    }

    await client.query('BEGIN');

    // パスワードをハッシュ化
    const passwordHash = await argon2.hash(password);

    // usersテーブルに登録
    const userResult = await client.query(
      `INSERT INTO users (
        username,
        password_hash,
        email
      )
      VALUES ($1, $2, $3)
      ON CONFLICT (username) DO NOTHING
      RETURNING id`,
      [username, passwordHash, email]
    );

    let userId: string;

    if (userResult.rowCount === 0) {
      // 既にユーザーが存在する場合はIDを取得
      const existingUser = await client.query(
        `SELECT id FROM users WHERE username = $1`,
        [username]
      );

      if (existingUser.rowCount === 0) {
        throw new Error('既存ユーザーの取得に失敗しました');
      }

      userId = existingUser.rows[0].id;
      console.log('ユーザーは既に登録されています');
    } else {
      userId = userResult.rows[0].id;
      console.log('初期ユーザーを登録しました');
    }

    // employeesテーブルに登録
    // サロン内で未使用のカラーを取得
  const colorResult = await client.query(
    `SELECT c.id
    FROM colors c
    WHERE NOT EXISTS (
      SELECT 1
      FROM employees e
      WHERE e.salon_id = $1
        AND e.color_id = c.id
    )
    ORDER BY c.id
    LIMIT 1`,
    [salonId]
  );

  if (colorResult.rowCount === 0) {
    throw new Error('使用可能なカラーがありません');
  }

  const colorId = colorResult.rows[0].id;

  // employeesテーブルに登録
  const employeeResult = await client.query(
    `INSERT INTO employees (
      user_id,
      salon_id,
      name,
      permission_id,
      color_id
    )
    VALUES ($1, $2, $3, $4, $5)
    ON CONFLICT (user_id) DO NOTHING
    RETURNING id`,
    [userId, salonId, name, permissionId, colorId]
  );

  if (employeeResult.rowCount === 0) {
    console.log('従業員情報は既に登録されています');

    // 既存従業員にカラーが設定されていない場合のみ割り当て
    await client.query(
      `UPDATE employees e
      SET color_id = (
        SELECT c.id
        FROM colors c
        WHERE NOT EXISTS (
          SELECT 1
          FROM employees other
          WHERE other.salon_id = e.salon_id
            AND other.color_id = c.id
            AND other.id <> e.id
        )
        ORDER BY c.id
        LIMIT 1
      )
      WHERE e.user_id = $1
        AND e.color_id IS NULL`,
      [userId]
    );

   } else {
    console.log('初期従業員情報を登録しました');
  }

  // トランザクションを確定する
  await client.query('COMMIT');
  console.log('データベースへの登録を確定しました');

  } catch (error) {
    await client.query('ROLLBACK');
    throw error;

  } finally {
    client.release();
    await pool.end();
  }
};

createInitialUser().catch((error) => {
  console.error('初期ユーザー登録に失敗しました:', error);
  process.exitCode = 1;
});