import express from 'express';
import type { Request, Response } from 'express';
import type { LoginUser , LoginRequest , BusinessHour } from '../types/type.js';
import { LoginAllow } from '../repository/LoginRepository.js';
import { getEmployee } from '../repository/EmployeeRepository.js';
import { businessHour } from '../repository/SettingRepository.js';
import { emitWarning } from 'node:process';


export const LoginControll = async(req: Request, res: Response) => {

    const id_pass = req.body as LoginRequest;

    const result = await LoginAllow(id_pass);

    if (result === null) {
        return res.status(401).json({
            message: 'ログインに失敗しました'
        });
    }

    // ② 従業員情報を取得
    const employee = await getEmployee(result);

    if (employee === null) {
        return res.status(404).json({
            message: '従業員情報が見つかりません'
        });
    }

        // ③ ログイン成功
    return res.status(200).json({
        employee: employee
    });
};

export const reEmployee = async (req: Request, res: Response) => {
    try {
        const employeeId = req.query.employeeId;

        if (typeof employeeId !== 'string') {
            return res.status(400).json({
                message: '従業員IDが正しくありません'
            });
        }

        const result = await getEmployee(employeeId);

        if (result === null) {
            return res.status(404).json({
                message: '従業員情報が見つかりません'
            });
        }

        const result2 = await businessHour(result.salonId);

        return res.status(200).json({
            employee: result,
            hours: result2
        });

    } catch (error) {
        console.error(error);

        return res.status(500).json({
            message: 'スタッフ情報の取得に失敗しました'
        });
    }
};