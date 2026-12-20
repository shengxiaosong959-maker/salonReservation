
import { pool } from './pool.js';

export async function initializeTables() {

  await pool.query(`
    CREATE EXTENSION IF NOT EXISTS btree_gist;
  `);

  // 1. 店舗テーブル
  await pool.query(`
    CREATE TABLE IF NOT EXISTS salons (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name VARCHAR(100) NOT NULL UNIQUE
    )
  `);

  // 2. ログインユーザーテーブル
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      username VARCHAR(100) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL
    )
  `);

  // 3. 権限テーブル
  await pool.query(`
    CREATE TABLE IF NOT EXISTS permissions (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      name VARCHAR(50) NOT NULL UNIQUE
    )
  `);

  // 4. 従業員テーブル
  await pool.query(`
    CREATE TABLE IF NOT EXISTS employees (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      user_id BIGINT NOT NULL UNIQUE,
      salon_id BIGINT NOT NULL,
      name VARCHAR(100) NOT NULL,
      permission_id BIGINT NOT NULL,

      FOREIGN KEY (user_id)
        REFERENCES users(id),

      FOREIGN KEY (salon_id)
        REFERENCES salons(id),

      FOREIGN KEY (permission_id)
        REFERENCES permissions(id),

      UNIQUE (salon_id, id)
    )
  `);

  // 4. ベッドテーブル
  await pool.query(`
    CREATE TABLE IF NOT EXISTS beds (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      salon_id BIGINT NOT NULL,
      bed_number INTEGER NOT NULL,

      FOREIGN KEY (salon_id)
        REFERENCES salons(id),

      UNIQUE (salon_id, bed_number),
      UNIQUE (salon_id, id),

      CHECK (bed_number > 0)
    )
  `);

  // 5. 施術メニューテーブル
  await pool.query(`
  CREATE TABLE IF NOT EXISTS plans (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    salon_id BIGINT NOT NULL,
    name VARCHAR(100) NOT NULL,
    price INTEGER NOT NULL,

    FOREIGN KEY (salon_id)
      REFERENCES salons(id),

    UNIQUE (salon_id, id),
    UNIQUE (salon_id, name),

    CHECK (price >= 0)
  )
`);

await pool.query(`
  CREATE UNIQUE INDEX IF NOT EXISTS
  plans_salon_id_name_unique
  ON plans (salon_id, name)
`);

  // 6. 予約テーブル
  await pool.query(`
    CREATE TABLE IF NOT EXISTS reservations (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

      salon_id BIGINT NOT NULL,
      customer_name VARCHAR(100) NOT NULL,

      employee_id BIGINT NOT NULL,
      bed_id BIGINT NOT NULL,
      plan_id BIGINT NOT NULL,

      reservation_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,

      memo TEXT,

      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

      FOREIGN KEY (salon_id)
        REFERENCES salons(id),

      FOREIGN KEY (salon_id, employee_id)
        REFERENCES employees(salon_id, id),

      FOREIGN KEY (salon_id, bed_id)
        REFERENCES beds(salon_id, id),

      FOREIGN KEY (salon_id, plan_id)
        REFERENCES plans(salon_id, id),

      CHECK (start_time < end_time),
      CONSTRAINT no_reservation_overlap
      EXCLUDE USING GIST (
        salon_id WITH =,
        bed_id WITH =,
        reservation_date WITH =,
        tsrange(
          reservation_date + start_time,
          reservation_date + end_time,
          '[)'
        ) WITH &&
      )
    )
  `);

  // サロン初期データ
  await pool.query(`
    INSERT INTO salons (name)
    VALUES
      ('新宿一丁目店'),
      ('東銀座店'),
      ('勝どき店')
    ON CONFLICT (name) DO NOTHING
  `);

  // 権限初期データ
  await pool.query(`
    INSERT INTO permissions (name)
    VALUES
      ('管理者'),
      ('店長'),
      ('スタッフ')
    ON CONFLICT (name) DO NOTHING
  `);

  // ベッドの追加
  await pool.query(`
    INSERT INTO beds (salon_id, bed_number)
    SELECT s.id, b.bed_number
    FROM salons s
    JOIN (
      VALUES
        ('新宿一丁目店', 1),
        ('新宿一丁目店', 2),
        ('東銀座店', 1),
        ('東銀座店', 2),
        ('勝どき', 1),
        ('勝どき', 2)
    ) AS b(salon_name, bed_number)
    ON s.name = b.salon_name
    ON CONFLICT (salon_id, bed_number) DO NOTHING;
  `);

  // デフォルトプランの追加
  await pool.query(`
    INSERT INTO plans (salon_id, name, price)
    SELECT
      s.id,
      p.name,
      p.price
    FROM salons s
    CROSS JOIN (
      VALUES
        ('トライアルコース', 3000),
        ('アドバンスコース', 9000)
    ) AS p(name, price)
    ON CONFLICT (salon_id, name) DO NOTHING
  `);

  // カラーテーブル作成
  await pool.query(`
    CREATE TABLE IF NOT EXISTS colors (
      id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
      color_name VARCHAR(50) NOT NULL,
      color_code VARCHAR(7) NOT NULL UNIQUE
    );
  `);

  // カラー追加
  await pool.query(`
    INSERT INTO colors (color_name, color_code)
      VALUES
      ('レッド', '#F4A6A6'),
      ('オレンジ', '#F6C28B'),
      ('イエロー', '#F2D36B'),
      ('ライム', '#C5D98B'),
      ('グリーン', '#82C9A5'),
      ('ミント', '#80CFCB'),
      ('スカイ', '#8FC5E8'),
      ('ブルー', '#91A9E8'),
      ('パープル', '#B5A0E8'),
      ('ラベンダー', '#D0A0D8'),
      ('ピンク', '#E6A6C4'),
      ('グレー', '#B7B7B7')
      ON CONFLICT (color_code) DO NOTHING;
  `);

  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS unique_active_salon_color
    ON employees (salon_id, color_id)
    WHERE is_active = TRUE;
  `);


  await pool.query(`
    ALTER TABLE employees
    ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
  `);

  await pool.query(`
    ALTER TABLE salons
    ADD COLUMN IF NOT EXISTS address TEXT,
    ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
    ADD COLUMN IF NOT EXISTS opening_time TIME NOT NULL DEFAULT '09:00',
    ADD COLUMN IF NOT EXISTS closing_time TIME NOT NULL DEFAULT '23:00';
  `)

  console.log('Database tables initialized.');
}
