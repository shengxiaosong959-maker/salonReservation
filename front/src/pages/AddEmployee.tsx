import { useEffect, useState } from 'react';
import { useEmployee } from '../contexts/EmployeeContext.tsx'
import type { Permissions } from '../types/type.ts';
import './AddEmployee.css'

// カラー情報
interface ColorList {
    id: string;
    colorName: string;
    colorCode: string;
}

function AddEmployee() {

    const { employee } = useEmployee();

    const [message , setMessage] = useState('');

    // プロフィール情報
    const [name, setName] = useState('');
    const [colorId, setColorId] = useState('');
    const [email, setEmail] = useState('');
    const [permission, setPermission] = useState('');
    const [colorList, setColorList] = useState<ColorList[]>([]);
    const [permissionList, setPermissionList] = useState<Permissions[]>([]);

    // ログイン情報
    const [userName, setUserName] = useState('');
    const [password, setPassword] = useState('');

    // 初期情報取得
    useEffect(() => {

        if (!employee) {
            setMessage('従業員情報が取得できません');
            return;
        }

        const fetchUserSetting = async () => {

            try {
                const API_URL = import.meta.env.VITE_API_URL;
                const response = await fetch(
                    `${API_URL}/api/users/AddEmployee?salonId=${encodeURIComponent(employee.salonId)}`
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                const colors = result.color as ColorList[];
                const permissions = result.permission as Permissions[];

                // カラー一覧
                setColorList(colors);

                // 権限一覧
                setPermissionList(permissions) 

            } catch (error) {
                console.error(error);
                setMessage('サーバーとの接続に失敗しました');
            }
        };

        fetchUserSetting();

    }, [employee?.id, employee?.salonId]);


    // ログイン情報更新
    const addNewEmployee = async () => {

        // 入力チェック
        if (!name || !colorId || !permission || !email || !userName || !password) {
            setMessage('すべての項目を入力してください');
            return;
        }

        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                 `${API_URL}/api/users/AddNewEmployee`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        username: userName,
                        password: password,
                        email: email,
                        name: name,
                        permission: permission,
                        salon_id: employee?.salonId,
                        color_id: colorId
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage('新規ユーザーを追加しました\nユーザーIDとパスワードは控えておいてください');

        } catch (error) {
            console.error(error);
            setMessage('ログイン情報の更新に失敗しました');
        }
    };

    return (
        <>
            <p>個人設定を行う画面</p>

            <h1>プロフィール情報変更</h1>

            <h3>名前</h3>
            <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
            />

            <h3>カラー設定</h3>
            <select
                value={colorId}
                onChange={(e) => setColorId(e.target.value)}
            >
                {colorList.map(color => (
                    <option key={color.id} value={color.id}>
                        {color.colorName}
                    </option>
                ))}
            </select>
            <p>{colorId}</p>

            <h3>メールアドレス</h3>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />

            <h3>役職権限権限</h3>
            <select
                value={permission}
                onChange={(e) => setPermission(e.target.value)}
            >
                {permissionList.map(per => (
                    <option key={per.id} value={per.id}>
                        {per.name}
                    </option>
                ))}
            </select>

            <h3>ユーザーID</h3>
            <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="新しいユーザーID"
            />

            <h3>パスワード</h3>
            <input
                type="text"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <h2>{message}</h2>

            <button onClick={addNewEmployee}
                    className="btn-square">
                ユーザー追加
            </button>
        </>
    );
}

export default AddEmployee;