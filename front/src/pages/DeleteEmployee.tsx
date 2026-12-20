import { useEffect, useState } from 'react';
import { useEmployee } from '../contexts/EmployeeContext.tsx'
import { useNavigate } from 'react-router-dom';
import { getReservationData } from '../api/reservationApi';
import type { employees } from '../types/type.ts'

function DeleteEmployee(){

    const navigate = useNavigate();
    const { employee } = useEmployee();
    const [employeeList, setEmployees] = useState<employees[]>([]);
    const [staffId, setStaffId] = useState('');
    const [message, setMessage] = useState('');
    
    //従業員一覧取得
    useEffect(() => {

        if (!employee) {
            navigate('/', { replace: true });
            return;
        }

        const fetchData = async () => {
            try {
                const salonId = employee.salonId;
                const [employeeData] = await Promise.all([
                    getReservationData<{ data: employees[] }>(
                        'employees',
                        salonId
                    ),
                ]);
                console.log('取得した従業員:', employeeData);
                setEmployees(employeeData.data);
            } catch (error) {
                console.error(error);
            }
        };
        fetchData();
    }, [employee?.salonId, navigate]);

    // ログイン情報更新
    const deleteEmployee = async () => {

        // 入力チェック
        if (!staffId) {
            setMessage('すべての項目を入力してください');
            return;
        }

        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                `${API_URL}/api/users/AddNewEmployee/${staffId}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({})
                }
            );

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage('ユーザーの削除が完了しました');

        } catch (error) {
            console.error(error);
            setMessage('ユーザーの削除に失敗しました');
        }
    };

    return(
        <>
            <p>従業員削除を行うページ</p>

            <h2>スタッフ名</h2>
            <select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                <option value="">スタッフを選択してください</option>
                {employeeList.map((staff) => (
                    <option key={staff.name} value={staff.id}>
                        {staff.name}
                    </option>
                ))}
            </select>

            <button onClick={deleteEmployee}>削除する</button>
            <h3>{message}</h3>
        </>
    )
}

export default DeleteEmployee;