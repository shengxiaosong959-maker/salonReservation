import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom'
import { useEmployee } from '../contexts/EmployeeContext.tsx'
import './Setting.css'


/*
*権限によって変更する設定メニュー
*/
function Setting() {
  const navigate = useNavigate();

  // stateの中にあるemployeeを取得
  const { employee } = useEmployee();

  useEffect(() => {
    if (!employee) {
        navigate('/', { replace: true });
    }
  }, [employee, navigate]);
  
  if (!employee) {
      return null;
  }

  //console.log(employee);
  const userSetting = () => {
      navigate('/UserSetting')
    };
  
  const ViewAddEmployee = (permission : string)=>{
    const addEmployee = () => {
      navigate('/AddEmployee')
    };
    if(permission === '管理者' || permission === '店長'){
      return(
        <button
          className="setting-menu-button"
          onClick={addEmployee}
        >従業員管理（追加）（店長のみ）
        </button>
      )
    }
  }

  const ViewDeleteEmployee = (permission : string)=>{
    const deleteEmployee = () => {
      navigate('/DeleteEmployee')
    };
    if(permission === '管理者' || permission === '店長'){
      return(
        <button
          className="setting-menu-button"
          onClick={deleteEmployee}
        >従業員管理（削除）（店長のみ）
        </button>
      )
    }
  }

  const ViewSalonSetting = (permission : string)=>{
    const SalonSetting = () => {
      navigate('/SalonSetting')
    };
    if(permission === '管理者' || permission === '店長'){
      return(
        <button
          className="setting-menu-button"
          onClick={SalonSetting}
        >サロン情報編集（店長のみ）
        </button>
      )
    }
  }


  return (
    <>
      <h1 className="setting-title">設定メニュー</h1>

      <div className="setting-menu">
        <button
          className="setting-menu-button"
          onClick={userSetting}
        >
          個人設定（個人情報の変更）
        </button>

        {ViewAddEmployee(employee.permission)}
        {ViewDeleteEmployee(employee.permission)}
        {ViewSalonSetting(employee.permission)}
      </div>

      <p className="setting-menu-note">
        権限によって表示・非表示を分ける
      </p>
    </>
  );
}

export default Setting;