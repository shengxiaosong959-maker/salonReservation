import { useState , useEffect } from 'react';
import { useEmployee } from '../contexts/EmployeeContext.tsx'
import { useNavigate } from 'react-router-dom';
import type { SalonInfo } from '../types/type.ts'
import './SalonSetting.css';

function SalonSetting(){
    const { employee } = useEmployee();
    const navigate = useNavigate();

    
    const [name , setName] = useState('');
    const [address , setAddress] = useState('');
    const [phone , setPhone] = useState('');
    const [startTime , setStartTime] = useState('');
    const [endTime , setEndTime] = useState('');

    const [message , setMessage] = useState('');


    useEffect(() => {
        if (!employee) {
            navigate('/', { replace: true });
            return;
        }

        const fetchUserSetting = async () => {

            try {
                const API_URL = import.meta.env.VITE_API_URL;
                const response = await fetch(
                    `${API_URL}/api/users/UpdateSalonInfo/${employee.salonId}`
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                const data = result.data as SalonInfo;

                // カラー一覧
                setName(data.name);
                setAddress(data.address);
                setPhone(data.phone);
                setStartTime(data.opening_time);
                setEndTime(data.closing_time);

            } catch (error) {
                console.error(error);
                setMessage(message);
            }
        };

        fetchUserSetting();
    }, [employee, navigate]);

    if (!employee) {
        return null;
    }

    const beds: number = employee.bedCount;
    const [bedNum , setBedNum] = useState(beds);
    
    const bedPlus = () =>{
        setBedNum(bedNum + 1);
    }

    const bedMinus = () =>{
        if(bedNum > 0){
            setBedNum(bedNum - 1);
        }
    }

    const bedNumGap = (bedNum: number) => {

        return bedNum - beds;
    }

    // 
    const updateSalonInfo = async () =>{
        // バックへ送信
        // 入力チェック
        if (!name || !startTime || !endTime ) {
            setMessage('未記入の項目があります');
            return;
        }

        try {
            // Backendへ送信
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                `${API_URL}/api/users/UpdateSalonInfo`,
                {
                    method: 'PUT',
                    headers: {
                         'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        id: employee.salonId,
                        name: name,
                        address: address,
                        phone:phone,
                        opening_time:startTime,
                        closing_time:endTime,
                        bedNum: bedNumGap(bedNum)
                    })
                }
            );
            const result = await response.json();

            if (!response.ok) {
                setMessage(result.message || '更新に失敗しました');
                return;
            }

            setMessage(result.message || '更新が完了しました');
        } catch (error) {
            console.error(error);
            setMessage('サーバーに接続できませんでした');
        }
    }

    return(
        <>
            <p>サロンの情報を編集するページ</p>
            <div className="setting-item">
                <h2>サロン名</h2>
                <input
                    id="name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                />
            </div>
            <div className="setting-item">
            <h2>ベッド数</h2>
                <div className='container'>
                    <button onClick={bedMinus}>-</button>
                    <h2>ベッド数：{bedNum}</h2>
                    <button onClick={bedPlus}>+</button>
                </div>
            </div>

            <div className="setting-item">
                <h2>住所</h2>
                <input
                    id="address"
                    type="text"
                    value={address ?? ''}
                    onChange={(e) => setAddress(e.target.value)}
                />
            </div>
            <div className="setting-item">
            <h2>電話番号</h2>
                <input
                    id="phone"
                    type="text"
                    value={phone ?? ''}
                    onChange={(e) => setPhone(e.target.value)}
                />
            </div>
            <div className="setting-item">
                <div className='container'>
                    <div>
                        <h2>開始時間</h2>
                        <input
                            id="startTime"
                            type="time"
                            value={startTime}
                            onChange={(e) => setStartTime(e.target.value)}
                        />
                    </div>
                    <div>
                        <h2>終了時間</h2>
                        <input
                            id="endTime"
                            type="time"
                            value={endTime}
                            onChange={(e) => setEndTime(e.target.value)}
                        />
                    </div>
                </div>
            </div>
            <h2>{message}</h2>
            <button onClick={updateSalonInfo}
                    className="btn-square">更新する</button>
        </>
    )
}

export default SalonSetting;