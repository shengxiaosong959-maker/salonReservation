import './App.css'
import { Routes, Route, Navigate } from 'react-router-dom'
import Calendar from './pages/Calendar'
import Setting from './pages/Setting'
import Login from './pages/Login'
import UserSetting from './pages/UserSetting'
import AddEmployee from './pages/AddEmployee'
import DeleteEmployee from './pages/DeleteEmployee';
import SalonSetting from './pages/SalonSetting'
import MainLayout from './components/MainLayout';
import ErrorPage from './pages/ErrorPage';





function App() {


  return (
    <Routes>
      {/* ログイン画面はヘッダーなし */}
      <Route path="/" element={<Login />} />

      {/* ここから下は共通ヘッダーあり */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Login />} />
        <Route path="/calendar" element={<Calendar />} />
        <Route path="/Setting" element={<Setting />} />
        <Route path="/UserSetting" element={<UserSetting/>} />
        <Route path="/AddEmployee" element={<AddEmployee/>} />
        <Route path="/DeleteEmployee" element={<DeleteEmployee/>} />
        <Route path="/SalonSetting" element={<SalonSetting/>} />
        <Route path="/ErrorPage" element={<ErrorPage/>} />
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  )
}

export default App;