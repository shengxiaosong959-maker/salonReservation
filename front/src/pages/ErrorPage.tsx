
import { useNavigate } from 'react-router-dom'
import './Setting.css'


/*
*権限によって変更する設定メニュー
*/
function ErrorPage() {
    const navigate = useNavigate();

    const goLogin = () =>{
        navigate('/Login');
    }


  return (
    <>
      <p>ログインセッションが切れました。</p>
      <p>ログインしなおしてください</p>

      <button onClick={goLogin}>ログインに戻る</button>

      
    </>
  );
}

export default ErrorPage;