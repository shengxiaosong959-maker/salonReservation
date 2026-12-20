import express from 'express';
import type { Request, Response } from 'express';
import type { LoginUser , EmployeeAccountRequest , UpdateEmployeeAccountRequest , SalonInfo , updateUserSetting , BedChangeRequest } from '../types/type.js';
import { updateUserAccount } from '../repository/LoginRepository.js';
import { createEmployeeAccount , getColorList , getMyColor , getUserSetting , updateEmployeeProfile , getPermission , UpdateSalonInfo , GetSalonInfo } from '../repository/SettingRepository.js';
import { getEmployee , DeleteEmployee } from '../repository/EmployeeRepository.js';
import { deleteBed , addBed } from '../repository/BedRepository.js';


// 新規登録
export const CreateEmployeeAccount = async (req: Request, res: Response) => {

  try {
    const data = req.body as EmployeeAccountRequest;

    const result = await createEmployeeAccount(data);

    return res.status(201).json({
      message: '従業員を登録しました',
      data: result
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: '従業員の登録に失敗しました'
    });
  }
};



// カラーリスト
// UserSetting用カラー一覧
export const getColorSelection = async (req: Request, res: Response) => {
  try {
    const employeeId = req.query.employeeId;
    const salonId = req.query.salonId;

    if (
        typeof employeeId !== 'string' ||
        typeof salonId !== 'string'
    ) {
        return res.status(400).json({
            message: '従業員IDまたはサロンIDが不正です'
        });
    }

    const unusedColors = await getColorList(salonId);
    const myColor = await getMyColor(employeeId);
    const userSetting = await getUserSetting(employeeId);

    if (!myColor) {
      return res.status(404).json({
        message: '現在使用しているカラーが見つかりません'
      });
    }

    if (!userSetting) {
      return res.status(404).json({
        message: 'ユーザー情報が見つかりません'
      });
    }

    // カラー一覧を結合
    const colors = [
      ...unusedColors,
      myColor
    ];

    return res.status(200).json({
      data: {
        colors,
        email: userSetting.email
      }
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'ユーザー設定情報の取得に失敗しました'
    });
  }
};

// employee情報変更
// 名前、色、メールアドレスの更新
export const UpdateEmployee = async (req: Request, res: Response) => {

  try {
    const data = req.body as UpdateEmployeeAccountRequest;

    const employeeId = data.employee_id;
    const userName = data.name;
    const userColor = data.color_id;
    const email = data.email;

    if (
      typeof employeeId !== 'string' ||
      employeeId.length === 0
    ) {
      return res.status(400).json({
        message: '従業員IDが不正です'
      });
    }

    // 従業員情報とメールアドレスを更新
    const userId = await updateEmployeeProfile(
      employeeId,
      userName,
      userColor,
      email
    );

    if (!userId) {
      return res.status(404).json({
        message: '従業員情報が見つかりません'
      });
    }

    // userIdから最新の従業員情報を取得
    const employee = await getEmployee(userId);

    if (!employee) {
      return res.status(404).json({
        message: '従業員情報が見つかりません'
      });
    }

    return res.status(200).json({
      message: '情報を更新しました',
      data: employee
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: '従業員情報の変更に失敗しました'
    });
  }
};


// ログイン情報変更
export const UpdateUser = async (req: Request , res: Response) => {

  try {
    const employeeId = req.query.employeeId;
    const data = req.body as updateUserSetting;
    const userId = data.userId;
    const userPassword = data.password;

    if (!userId || Array.isArray(userId)) {
        return res.status(400).json({
            message: 'ユーザーIDが不正です'
        });
    }

    if (
        typeof employeeId !== 'string' ||
        employeeId.length === 0
    ) {
        return res.status(400).json({
            message: '従業員IDが不正です'
        });
    }
    const result = await updateUserAccount(employeeId, userId, userPassword);

    return res.status(200).json({
      message: '情報を更新しました',
      data: result
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: '従業員情報の変更に失敗しました'
    });
  }
};

// ユーザー登録用カラーリスト
// addEmployee用カラー一覧
export const getNewColorSelection = async (req: Request, res: Response) => {
  try {
    const salonId = req.query.salonId;

    if (
        typeof salonId !== 'string'
    ) {
        return res.status(400).json({
            message: 'サロンIDが不正です'
        });
    }

    const unusedColors = await getColorList(salonId);
    const permissions = await getPermission();

    return res.status(200).json({
      color: unusedColors ,
      permission: permissions
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'ユーザー設定情報の取得に失敗しました'
    });
  }
};

// 従業員削除
export const deleteEmployee = async (req: Request, res: Response) => {
  try {
    const staffId = req.params.staffId;

    if (
        typeof staffId !== 'string'
    ) {
        return res.status(400).json({
            message: 'サロンIDが不正です'
        });
    }

    const unusedColors = await DeleteEmployee(staffId);

    return res.status(200).json({});

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'ユーザー設定情報の取得に失敗しました'
    });
  }
};


export const updateSalonInfo = async (req: Request, res: Response) => {
  try {
    const data1 = req.body as SalonInfo;
    const data2 = req.body as BedChangeRequest;
    const bedNum = data2.bedNum;



    // 入力チェック
    if (
      !data1.id ||
      !Number.isInteger(bedNum)
    ) {
      return res.status(400).json({
        message: '入力内容が不正です'
      });
    }

    // ベッド数を変更
    if (bedNum < 0) {
      for (let i = 0; i < Math.abs(bedNum); i++) {
        const result = await deleteBed(data1.id);

        if (!result.success) {
          return res.status(409).json({
            message: result.message
          });
        }
      }
    } else if (bedNum > 0) {
      for (let i = 0; i < bedNum; i++) {
        await addBed(data1.id);
      }
    }

    // サロン情報を更新
    const result = await UpdateSalonInfo(data1);

    if (result === 0) {
      return res.status(404).json({
        message: 'サロンが見つかりません'
      });
    }

    return res.status(200).json({
      message: 'サロン情報とベッド数を更新しました'
    });

  } catch (error) {
    console.error(error);

    return res.status(500).json({
      message: 'サロン情報の更新に失敗しました'
    });
  }
};

export const getSalonInfo = async (req: Request, res: Response) => {
  try{
    const salonId = req.params.salonId;

    if (typeof salonId !== 'string') {
      return res.status(400).json({
        message: 'サロンIDが不正です'
      });
    }

    const result = await GetSalonInfo(salonId);
    // サロンが存在しない場合
    if (!result) {
      return res.status(404).json({
        message: 'サロンが見つかりません'
      });
    }

    // 取得した情報を返す
    return res.status(200).json({
      data: result
    });

  }catch(error){
    console.error(error);

    return res.status(500).json({
      message: 'サロン情報の更新に失敗しました'
    });
  }
}

