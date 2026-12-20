import { useEmployee } from '../contexts/EmployeeContext';
import { useNavigate , Link } from 'react-router-dom';
import './Header.css'

const Header = () => {

    const { employee } = useEmployee();
    const navigate = useNavigate();

    const goLogout = () => {
        navigate('/Login')
    }

    return (
        <header className="header">
        {/* ロゴ */}
        <div className="header-logo">
            <img src="/logo.png" alt="サロン予約アプリ" />
        </div>

        {/* ナビゲーション */}
        <nav className="header-nav">
            <Link to="/calendar">カレンダー</Link>
            <Link to="/Setting">設定</Link>
        </nav>

        {/* 店舗・ユーザー情報 */}
        {employee && (
        <div className="header-user">
            <span>{employee.salonName}</span>
            <div className="container">
                <span>{employee.employeeName}さん</span>
                <button onClick={goLogout}>ログアウト</button>
            </div>
        </div>
)}
        </header>
    );
};

export default Header;