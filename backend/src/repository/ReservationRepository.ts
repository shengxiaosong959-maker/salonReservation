import { pool } from '../db/pool.js';
import type { Reservation , CreateReservation , GetReservations } from '../types/type.js';


//予約の更新
export const updateReservation = async (id: string ,reservation: CreateReservation) => {

  try {
    const result = await pool.query(
      `UPDATE reservations SET
        salon_id = $1,
        customer_name = $2,
        employee_id = $3,
        bed_id = $4,
        plan_id = $5,
        reservation_date = $6,
        start_time = $7,
        end_time = $8,
        memo = $9,
        updated_at = NOW()
      WHERE id = $10
      RETURNING id`,
      [
        reservation.salonId,
        reservation.customerName,
        reservation.employeeId,
        reservation.bedId,
        reservation.planId,
        reservation.reservationDate,
        reservation.startTime,
        reservation.endTime,
        reservation.memo,
        id
      ]
    );

    // 更新対象が存在しない場合
    if (result.rowCount === 0) {
      return {
        success: false,
        status: 404,
        message: '対象の予約が見つかりません'
      };
    }

    // 更新成功
    return {
      success: true,
      status: 200,
      id: result.rows[0].id
    };

  } catch (error: any) {

    if (error.code === '23P01') {
      return {
        success: false,
        message: 'この時間帯には既に予約があります'
      };
    }

    throw error;
  }
};


//新規予約の追加
export const addNewReservation = async (reservation: CreateReservation) => {

  try {
    const result = await pool.query(
      `INSERT INTO reservations (
        salon_id,
        customer_name,
        employee_id,
        bed_id,
        plan_id,
        reservation_date,
        start_time,
        end_time,
        memo
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
      RETURNING id`,
      [
        reservation.salonId,
        reservation.customerName,
        reservation.employeeId,
        reservation.bedId,
        reservation.planId,
        reservation.reservationDate,
        reservation.startTime,
        reservation.endTime,
        reservation.memo
      ]
    );

    return {
      success: true,
      id: result.rows[0].id
    };

  } catch (error: any) {

    if (error.code === '23P01') {
      return {
        success: false,
        message: 'この時間帯には既に予約があります'
      };
    }

    throw error;
  }
};

export const GetReservation = async (params: GetReservations) => {
    const result = await pool.query(
        `SELECT
            r.id,
            r.salon_id AS "salonId",
            r.customer_name AS "customerName",
            r.employee_id AS "employeeId",
            r.bed_id AS "bedId",
            r.plan_id AS "planId",
            TO_CHAR(r.reservation_date, 'YYYY-MM-DD') AS "reservationDate",
            r.start_time AS "startTime",
            r.end_time AS "endTime",
            r.memo,
            r.created_at AS "createdAt",
            r.updated_at AS "updatedAt",
            c.color_code AS "colorCode"

        FROM reservations r

        JOIN employees e
            ON r.employee_id = e.id

        JOIN colors c
            ON e.color_id = c.id

        WHERE r.salon_id = $1
          AND r.reservation_date BETWEEN $2 AND $3

        ORDER BY r.reservation_date, r.start_time`,
        [
        params.salonId,
        params.startDate,
        params.endDate
        ]
    );

    return result.rows as Reservation[];

}

export const DeleteReservation = async (id: string): Promise<boolean> => {

  const result = await pool.query(
    `DELETE FROM reservations
    WHERE id = $1
    RETURNING id`,
    [id]
  );

  // 削除対象が存在しなかった場合
  return (result.rowCount ?? 0) > 0;
};