import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import type { ReactNode } from 'react';
import type { EmployeeInfo } from '../types/type.tsx';

type EmployeeContextType = {
    employee: EmployeeInfo | null;
    setEmployee: (employee: EmployeeInfo | null) => void;
};

const EmployeeContext = createContext<EmployeeContextType | undefined>(
    undefined
);

export const EmployeeProvider = ({ children }: { children: ReactNode }) => {

    // sessionStorageからemployeeを復元
    const [employee, setEmployee] = useState<EmployeeInfo | null>(() => {
        const savedEmployee = sessionStorage.getItem('employee');

        if (!savedEmployee) {
            return null;
        }

        try {
            return JSON.parse(savedEmployee) as EmployeeInfo;
        } catch {
            sessionStorage.removeItem('employee');
            return null;
        }
    });

    // employeeが変更されたらsessionStorageも更新
    useEffect(() => {
        if (employee) {
            sessionStorage.setItem(
                'employee',
                JSON.stringify(employee)
            );
        } else {
            sessionStorage.removeItem('employee');
        }
    }, [employee]);

    return (
        <EmployeeContext.Provider value={{ employee, setEmployee }}>
            {children}
        </EmployeeContext.Provider>
    );
};

export const useEmployee = () => {
    const context = useContext(EmployeeContext);

    if (!context) {
        throw new Error('EmployeeProviderの中で使用してください');
    }

    return context;
};