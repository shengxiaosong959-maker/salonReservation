import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Reservation } from '../types/type.ts';
import { useEmployee } from '../contexts/EmployeeContext.tsx'
import './Calendar.css'
import Day_plan from './Day_plan';


function Calendar() {
    const { employee, setEmployee } = useEmployee();
    const navigate = useNavigate();

    // State
    const [today, setToday] = useState(new Date());
    const [reservationList, setReservationList] = useState<Reservation[]>([]);
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('23:00');

    // 従業員情報を取得
    const fetchEmployee = async () => {
        if (!employee) return;

        const API_URL = import.meta.env.VITE_API_URL;
        const response = await fetch(
            `${API_URL}/api/users/reEmployee?employeeId=${encodeURIComponent(employee.id)}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || '従業員情報の取得に失敗しました');
        }

        setEmployee(result.employee);
        setStartTime(result.hours.opening_time);
        setEndTime(result.hours.closing_time);
        //console.log("従業員情報を更新しました")
    };

    // 予約情報を取得
    const fetchReservations = async () => {
        if (!employee) return;

        const startDate = formatApiDate(weekDate[0]);
        const endDate = formatApiDate(weekDate[6]);

        const params = new URLSearchParams({
            salonId: employee.salonId,
            startDate,
            endDate
        });

        const API_URL = import.meta.env.VITE_API_URL;
        const response = await fetch(
            `${API_URL}/api/reservations/Calendar?${params}`
        );

        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || '予約情報の取得に失敗しました');
        }

        setReservationList(result.reservations);
    };

    // employeeが存在しなければログイン画面へ
    useEffect(() => {
        if (!employee) {
            navigate('/ErrorPage', { replace: true });
        }
    }, [employee, navigate]);

    // Calendar表示時に情報を取得
    useEffect(() => {
        if (!employee?.id) return;

        const fetchData = async () => {
            try {
                await fetchEmployee();
                await fetchReservations();
            } catch (error) {
                console.error(error);
            }
        };

        fetchData();
    }, []);

    if (!employee) return null;

  const weekDays = [
    '月曜日',
    '火曜日',
    '水曜日',
    '木曜日',
    '金曜日',
    '土曜日',
    '日曜日'
  ]

  

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  const createWeekDate = (baseDate: Date):Date[] => {
    //月曜日~日曜日の日付を取得する
    const dates: Date[] = [];

    const calendarMonday = new Date(baseDate);
    calendarMonday.setDate(
      baseDate.getDate() - (baseDate.getDay() + 6) % 7
    );
    
    for(let i = 0; i < 7; i++){
      const date = new Date(calendarMonday);
      date.setDate(calendarMonday.getDate() + i);

      dates.push(date);
    }

    return dates;
  }

  const changeCalendar = (num: number) => {
    setToday(prev => {
      const next = new Date(prev);
      next.setDate(next.getDate() + num);
      return next;
    });
  };
  

  //表示用の関数
  const formatApiDate = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  };

  //　popupに渡すための予約データを作る
  const getDayReservations = (currentDate: Date): Reservation[] => {
  return reservationList.filter(
    reservation =>
      reservation.reservationDate === formatApiDate(currentDate)
  );
};

  //その日あたりの予約を取得する
  const getDayReservationView = (currentDate: Date) => {
    const dailyReservations = getDayReservations(currentDate);

    if (dailyReservations.length === 0) {
      return <p>予約なし</p>;
    }

    return dailyReservations.map(reservation => (
      <div 
        key={reservation.id}
        className="reservation-card"
        style={{ backgroundColor: reservation.colorCode }}>
        <p>{reservation.customerName}</p>
        <p>{reservation.startTime.slice(0, 5)} ～ {reservation.endTime.slice(0, 5)}</p>
      </div>
    ));
  };

  const weekDate = createWeekDate(today);
  return (
    <>
      <h1>サロン予約カレンダー</h1>

      <button
        onClick={() => fetchReservations()}
        className="refresh-button"
      >
        ↻
      </button>

      <div className="week-calendar">
        <button onClick={() => changeCalendar(-30)} className="btn-square">
          先月
        </button>
        <button onClick={() => changeCalendar(-7)} className="btn-square">
          先週
        </button>

        <p className="week-range">
          {formatApiDate(weekDate[0])} ～ {formatApiDate(weekDate[6])}
        </p>

        <button onClick={() => changeCalendar(7)} className="btn-square">
          来週
        </button>
        <button onClick={() => changeCalendar(30)} className="btn-square">
          来月
        </button>
      </div>

      <div className="calendar-container">
        {weekDays.map((day , index) => (
          <div
            key={day}
            className={`calendar-day ${
              selectedDate?.getTime() === weekDate[index].getTime()
                ? 'selected'
                : ''
            }`}
            onClick={() => setSelectedDate(weekDate[index])}
          >
            <p className="calendar-date">{formatApiDate(weekDate[index])}</p>
            <p className="calendar-weekday">{day}</p>
            <div  className="reservation-list">
              {getDayReservationView(weekDate[index])}
            </div>
          </div>
        ))} 
      </div>
      
      {selectedDate && (
            <Day_plan
              date={selectedDate}
              employee={employee}
              reservations={getDayReservations(selectedDate)}
              startTime={startTime}
              endTime={endTime}
              onClose={() => setSelectedDate(null)}
              onRefresh={fetchReservations}
            />
            )}
    </>
  )

}

export default Calendar;