import { useState , useEffect } from 'react';
import type {Reservation , EmployeeInfo , plans , employees } from '../types/type.ts'
import { getReservationData } from '../api/reservationApi';

import './UpdateReservation.css'


type Props = {
  reservation: Reservation;
  employee: EmployeeInfo;
  onClose: () => void;
  onRefresh: () => Promise<void>;
};

function UpdateReservation({ reservation, employee , onClose , onRefresh }: Props) {

    const [employeeList, setEmployees] = useState<employees[]>([]);
    const [planList, setPlans] = useState<plans[]>([]);
    
    //従業員一覧取得
    useEffect(() => {
        const fetchData = async () => {
            try {
                const salonId = employee.salonId;
                const [employeeData, planData] = await Promise.all([
                    getReservationData<{ data: employees[] }>('employees', salonId),
                    getReservationData<{ data: plans[] }>('plans', salonId)
                ]);
                console.log('取得した従業員:', employeeData);
                setEmployees(employeeData.data);
                setPlans(planData.data);

            } catch (error) {
                console.error(error);
            }
        };
        fetchData();
    }, [employee.salonId]);

    //ベッド数
    const bed_num : number= employee.bedCount;
    const bedList = Array.from(
        { length: bed_num },
        (_, index) => ({
            id: String(index + 1),
            name: `ベッド${index + 1}`
        })
    );

    //dateを標準的に入れる関数
    const formatDate = (date: Date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    //endTimeはstartTimeの2時間後を設定する
    const formatEndTime = (startTime: string) => {
        const [hour, minute] = startTime.split(':').map(Number);
        const totalMinutes = hour * 60 + minute + 120;
        const endHour = Math.floor(totalMinutes / 60) % 24;
        const endMinute = totalMinutes % 60;

        return `${String(endHour).padStart(2, '0')}:${String(endMinute).padStart(2, '0')}`;
    };

    //startTimeが変更されたときにendtimeを操作する
    const changeStartTime = (value: string) => {
        setStartTime(value);
        setEndTime(formatEndTime(value));
    };

    const str = reservation.reservationDate;
    const date = new Date(`${str}T00:00:00`);

    //お客様名
    const [name , setName] = useState(reservation.customerName);
    const [res_date , setDate] = useState(formatDate(date));
    const [memo , setMemo] = useState(reservation.memo ?? '');
    const [startTime , setStartTime] = useState(reservation.startTime);
    const [endTime , setEndTime] = useState(reservation.endTime);
    const [bedId , setBedId] = useState(reservation.bedId);
    const [planId , setPlanId] = useState(reservation.planId);
    const [staffId, setStaffId] = useState(reservation.employeeId);

    const [message , setMessage] = useState('');

    // 予約の更新
    const updateReservation = async () => {

        // 入力チェック
        if (!name || !res_date || !startTime || !endTime || !bedId || !planId || !staffId) {
            setMessage('未記入の項目があります');
            return;
        }

        try {
            // Backendへ送信
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                `${API_URL}/api/reservations/Calendar/${reservation.id}`,
                {
                    method: 'PUT',
                    headers: {
                         'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        salonId: employee.salonId,
                        customerName: name,
                        employeeId: staffId,
                        bedId: bedId,
                        planId: planId,
                        reservationDate: res_date,
                        startTime: startTime,
                        endTime: endTime,
                        memo: memo
                    })
                }
            );
            const result = await response.json();
            // 認証失敗
            if (!response.ok) {
                setMessage(result.message || '予約の保存に失敗しました');
                //setErrorMsg(result.message);
                return;
            }
            // 認証成功
            setMessage('');
            await onRefresh();
            onClose();
        } catch (error) {
            console.error(error);
            setMessage('サーバーに接続できませんでした');
        }
    };

    // 予約の削除
    const deleteReservation = async () => {

        try {
            // Backendへ送信
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                `${API_URL}/api/reservations/Calendar/${reservation.id}`,
                {
                    method: 'DELETE',
                    headers: {
                         'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({})
                }
            );
            const result = await response.json();
            // 認証失敗
            if (!response.ok) {
                setMessage(result.message || '予約の削除に失敗しました');
                return;
            }
            // 認証成功
            setMessage('');
            await onRefresh();
            onClose();
        } catch (error) {
            console.error(error);
            setMessage('サーバーに接続できませんでした');
        }
    };

    return(
        <>
            <div className="popup-overlay">
                <div className="popup-content">
                    <button
                        className="close-button" 
                        onClick={onClose}
                        >×</button>
                    <h1>新規予約</h1>
                    <label>担当スタッフ名</label>
                    <select value={staffId} 
                            onChange={(e) => setStaffId(e.target.value)}
                            className="selectbox-3">
                        <option value="">スタッフを選択してください</option>
                        {employeeList.map((staff) => (
                            <option key={staff.name} value={staff.id}>
                                {staff.name}
                            </option>
                        ))}
                    </select>
                    <label htmlFor="customerName">お客様名</label>
                    <input
                        id="customerName"
                        className="bnto-form-input"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                    />
                    <label>プラン（施術メニュー）</label>
                    <select
                        value={planId}
                        className="selectbox-3"
                        onChange={(e) => setPlanId(e.target.value)}
                    >
                        <option value="">プランを選択してください</option>

                        {planList.map((plan) => (
                            <option key={plan.id} value={plan.id}>
                                {plan.name}（{plan.price}円）
                            </option>
                        ))}
                    </select>
                    <label>日付</label>
                    <input
                        type="date"
                        className="bnto-form-input"
                        value={res_date}
                        onChange={(e) => setDate(e.target.value)}
                    />
                    <div className="time-start-end">
                        <label htmlFor="startTime">開始時間</label>
                        <input
                        type="time"
                        className="bnto-form-input"
                        id="startTime"
                        value={startTime}
                        onChange={(e) => changeStartTime(e.target.value)}
                        />
                        <label htmlFor="endTime">終了時間</label>
                        <input
                        type="time"
                        className="bnto-form-input"
                        id="endTime"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        />
                    </div>
                    <label>使用ベッド</label>
                    <select value={bedId} 
                            onChange={(e) => setBedId(e.target.value)}
                            className="selectbox-3">
                        <option value="">ベッドを選択してください</option>
                        {bedList.map((bed) => (
                            <option key={bed.id} value={bed.id}>
                                {bed.name}
                            </option>
                        ))}
                    </select>
                    <label htmlFor="reservationMemo">メモ(任意)</label>
                    <input
                        type="text"
                        className="bnto-form-input"
                        id="reservationMemo"
                        value={memo}
                        onChange={(e) => setMemo(e.target.value)}
                    />

                    <h2>{message}</h2>
                    <button
                        className="btn btn--orange btn--radius"
                        onClick={() => updateReservation()}>予約登録</button>
                    <button
                        className="btn btn--blue btn--radius"
                        onClick={() => deleteReservation()}>予約を削除する</button>
                    <button
                        className="btn btn--blue btn--radius"
                        onClick={() => onClose()}>閉じる</button>
                </div>
            </div>
        </>
    )
}

export default UpdateReservation;