import { pool } from '../db/pool.js';
import type { EmployeeInfo } from '../types/type.js';

export const deleteBed = async (salonId: string) => {
    const result = await pool.query(
        `DELETE FROM beds
         WHERE id = (
             SELECT b.id
             FROM beds b
             WHERE b.salon_id = $1
             ORDER BY b.bed_number DESC
             LIMIT 1
         )
         AND NOT EXISTS (
             SELECT 1
             FROM reservations r
             WHERE r.bed_id = beds.id
         )
         RETURNING id, bed_number`,
        [salonId]
    );

    if (result.rowCount === 0) {
        return {
            success: false,
            message: '予約が入っているため、ベッドを削除できません。'
        };
    }

    return { success: true };
};

export const addBed = async (salonId: string) => {
    const result = await pool.query(
        `INSERT INTO beds (salon_id, bed_number)
         SELECT
             $1,
             COALESCE(MAX(bed_number), 0) + 1
         FROM beds
         WHERE salon_id = $1
         RETURNING id, bed_number`,
        [salonId]
    );

    return {
        success: true,
        bed: result.rows[0]
    };
};