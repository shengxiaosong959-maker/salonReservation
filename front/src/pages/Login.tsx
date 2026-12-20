import { useState } from 'react';
import { useNavigate } from 'react-router-dom'
import {useEmployee } from '../contexts/EmployeeContext.tsx'


function Login() {
  const navigate = useNavigate();

  const [message, setMessage] = useState('');

  const [loginId, setId] = useState('');
  const [password, setPassword] = useState('');

  const { setEmployee } = useEmployee();

  // ログイン処理
  const login = async () => {

    // 入力チェック
    if (!loginId || !password) {
      setMessage('IDとパスワードを入力してください');
      return;
    }

    try {
      // Backendへ送信
      const API_URL = import.meta.env.VITE_API_URL;
      const response = await fetch(
        `${API_URL}/api/Login`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            username: loginId,
            password: password
          })
        }
      );

      const result = await response.json();

      // 認証失敗
      if (!response.ok) {
        setMessage(result.message || 'ログインに失敗しました');
        return;
      }

      // 認証成功
      setMessage('');

      // Calendar画面へ情報を渡して遷移
      setEmployee(result.employee);
      navigate('/Calendar');

    } catch (error) {
      console.error(error);
      setMessage('サーバーに接続できませんでした');
    }
  };

  // キャンセル
  const cancel = () => {
    setId('');
    setPassword('');
    setMessage('');
  };

  return (
    <>
      <h1>ログイン画面</h1>

      <p>ユーザーID</p>
      <input
        type="text"
        value={loginId}
        onChange={(e) => setId(e.target.value)}
      />

      <p>パスワード</p>
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />

      <button onClick={login}>
        ログイン
      </button>

      <button onClick={cancel}>
        キャンセル
      </button>

      {message && <p>{message}</p>}
    </>
  );
}

export default Login;