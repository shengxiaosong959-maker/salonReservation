import { Outlet } from 'react-router-dom';
import Header from './Header';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmployee } from '../contexts/EmployeeContext.tsx'

const MainLayout = () => {
    const { employee } = useEmployee();
    const navigate = useNavigate();

    useEffect(() => {
        if (!employee) {
            navigate('/ErrorPage', { replace: true });
        }
    }, [employee, navigate]);

    if (!employee) {
        return null;
    }

    return (
        <>
            <Header />
            <main>
                <Outlet />
            </main>
        </>
    );
};

export default MainLayout;