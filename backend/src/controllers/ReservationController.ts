import express from 'express';
import type { Request, Response } from 'express';
import type { Reservation , CreateReservation , GetReservations } from '../types/type.js';
import { addNewReservation , updateReservation , GetReservation , DeleteReservation } from '../repository/ReservationRepository.js';
import {getUsers} from '../repository/EmployeeRepository.js'
import { getPlans } from '../repository/PlanRepository.js'

export const UpdateReservation = async(req: Request, res: Response) => {

    const id = req.params.id;

    if (!id || Array.isArray(id)) {
        res.status(404).json({
            message: '予約IDが不正です'
        });
        return;
    }

    const reservation = req.body as CreateReservation;

    const result = await updateReservation(id , reservation);

    if(result.success){
        res.status(200).json({
            message: '予約を登録しました',
        });
    }else{
        res.status(404).json({
            message: result.message
        })
    }
};

export const addReservation = async(req: Request, res: Response) => {
    const reservation = req.body as CreateReservation;

    const result = await addNewReservation(reservation);

    //console.log(reservation);
    if(result.success){
    res.status(201).json({
        message: '予約を登録しました',
    });
    }else{
        res.status(404).json({
            message: result.message
        })
    }
};

export const getReservation = async (req: Request, res: Response) => {
    try {
        const { salonId, startDate, endDate } = req.query;

        if (
        typeof salonId !== 'string' ||
        typeof startDate !== 'string' ||
        typeof endDate !== 'string'
        ) {
        res.status(400).json({
            message: '取得条件が正しくありません'
        });
        return;
        }

        const reservation = {
        salonId,
        startDate,
        endDate
        } as GetReservations;

        const result = await GetReservation(reservation);

        res.status(200).json({
        reservations: result
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
        message: '予約情報の取得に失敗しました'
        });
    }
};

export const deleteReservation = async(req: Request, res: Response) => {
    const id = req.params.id;

    if (!id || Array.isArray(id)) {
        res.status(404).json({
            message: '予約IDが不正です'
        });
        return;
    }
    
    const result = await DeleteReservation(id);

    if(result){
        res.status(200).json({
            message: '削除しました',
        });
    }else{
        res.status(200).json({
            message: '削除できませんでした',
        });
    }
};

// スタッフ一覧取得
export const GetUsers = async (req: Request,res: Response) => {

  try {
    if (typeof req.query.salonId !== 'string') {res.status(400).json({
        message: 'salonIdが正しくありません'
    });
    return;
    }

    const salonId = req.query.salonId;

    if (typeof salonId !== 'string' || !salonId) {
      return res.status(400).json({
        message: '店舗IDが不正です'
      });
    }

    const result = await getUsers(salonId);

    return res.status(200).json({
      data: result
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'スタッフ一覧の取得に失敗しました'
    });
  }
};

// プラン一覧取得
export const GetPlans = async (req: Request,res: Response) => {

  try {
    if (typeof req.query.salonId !== 'string') {
        res.status(400).json({
            message: 'salonIdが正しくありません'
        });
        return;
    }

    const salonId = req.query.salonId;

    if (typeof salonId !== 'string' || !salonId) {
      return res.status(400).json({
        message: '店舗IDが不正です'
      });
    }

    const result = await getPlans(salonId);

    return res.status(200).json({
      data: result
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'プラン一覧の取得に失敗しました'
    });
  }
};

