import { useEffect, useState } from 'react';
import { useEmployee } from '../contexts/EmployeeContext.tsx'
import './UserSetting.css'

// カラー情報
interface ColorList {
    id: string;
    colorName: string;
    colorCode: string;
}

// UserSetting取得結果
interface UserSettingResponse {
    colors: ColorList[];
    email: string;
}

function UserSetting() {

    const { employee, setEmployee } = useEmployee();

    const [message1 , setMessage1] = useState('');
    const [message2 , setMessage2] = useState('');

    // プロフィール情報
    const [name, setName] = useState('');
    const [colorId, setColorId] = useState('');
    const [email, setEmail] = useState('');
    const [colorList, setColorList] = useState<ColorList[]>([]);

    // ログイン情報
    const [userName, setUserName] = useState('');
    const [password, setPassword] = useState('');
    const [rePassword, setRePassword] = useState('');

    // 初期情報取得
    useEffect(() => {

        if (!employee) {
            setMessage1('従業員情報が取得できません');
            return;
        }

        const fetchUserSetting = async () => {

            try {
                const API_URL = import.meta.env.VITE_API_URL;
                const response = await fetch(
                    `${API_URL}/api/users/UserSetting?employeeId=${employee.id}&salonId=${employee.salonId}`
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message);
                }

                const data = result.data as UserSettingResponse;

                // カラー一覧
                setColorList(data.colors);

                // 現在のプロフィール情報
                setName(employee.employeeName);
                setEmail(data.email);

            } catch (error) {
                console.error(error);
                setMessage1('情報の取得に失敗しました');
            }
        };

        fetchUserSetting();

    }, []);

    // プロフィール情報更新
    const updateProfile = async () => {

        if (!employee) return;

        // 入力チェック
        if(!name || !colorId || !email){
            setMessage1('項目が不足しています');
            return;
        }

        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                `${API_URL}/api/users/UserSetting/Employee`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        employee_id: employee.id,
                        name: name,
                        color_id: colorId,
                        email: email
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            // 最新の従業員情報に更新
            setEmployee(result.data);

            setMessage1('プロフィール情報を更新しました');

        } catch (error) {
            console.error(error);
            setMessage1('プロフィール情報の更新に失敗しました');
        }
    };

    // ログイン情報更新
    const updateLoginInfo = async () => {

        if (!employee) return;

        // 入力チェック
        if (!userName || !password || !rePassword) {
            setMessage2('すべての項目を入力してください');
            return;
        }

        // パスワード一致確認
        if (password !== rePassword) {
            setMessage2('パスワードが一致しません');
            return;
        }

        try {
            const API_URL = import.meta.env.VITE_API_URL;
            const response = await fetch(
                `${API_URL}/api/users/UserSetting/User?employeeId=${employee.id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: userName,
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            setMessage2('ログイン情報を更新しました');

            // 更新後はパスワードを空にする
            setPassword('');
            setRePassword('');

        } catch (error) {
            console.error(error);
            setMessage2('ログイン情報の更新に失敗しました');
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

            <h3>メールアドレス</h3>
            <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <h2>{message1}</h2>

            <button onClick={updateProfile}
                    className="btn-square">
                プロフィール情報更新
            </button>

            <hr />

            <h1>ログイン情報変更</h1>

            <h3>ユーザーID</h3>
            <input
                type="text"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="新しいユーザーID"
            />

            <h3>パスワード</h3>
            <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
            />

            <h3>確認のためもう一度入力</h3>
            <input
                type="password"
                value={rePassword}
                onChange={(e) => setRePassword(e.target.value)}
            />

            <h2>{message2}</h2>

            <button onClick={updateLoginInfo}
                    className="btn-square">
                ログイン情報更新
            </button>
        </>
    );
}

export default UserSetting;