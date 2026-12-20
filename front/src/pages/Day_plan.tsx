
import { useState } from 'react';
import type { EmployeeInfo, Reservation } from '../types/type.ts';
import { ReservationUtils } from './ReservationUtils';

import './Day_plan.css';
import NewReservation from './NewReservation';
import UpdateReservation from './UpdateReservation';

type Day_planProps = {
  date: Date;
  employee: EmployeeInfo;
  reservations: Reservation[];
  startTime: string;
  endTime: string;
  onClose: () => void;
  onRefresh: () => Promise<void>;
};

function Day_plan({
  date,
  employee,
  reservations,
  startTime,
  endTime,
  onClose,
  onRefresh
}: Day_planProps) {

  // ベッドの数
  const bed_num = employee.bedCount;

  const createTimes = (startTime: string, endTime: string): string[] => {
    const times: string[] = [];

    const [startHour, startMinute] = startTime.split(':').map(Number);
    const [endHour, endMinute] = endTime.split(':').map(Number);

    const start = startHour * 60 + startMinute;
    const end = endHour * 60 + endMinute;

    for (let time = start; time <= end; time += 120) {
        const hour = Math.floor(time / 60);
        const minute = time % 60;

        times.push(
            `${hour}:${String(minute).padStart(2, '0')}`
        );
    }

    return times;
  };

  // 時間メモリ
  const times = createTimes(startTime, endTime);

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // ベッドごとの予約を取得
  const getBedReservations = (bedId: number) => {
    return reservations.filter(
      reservation => Number(reservation.bedId) === bedId
    );
  };

  const selectedReservation = reservations.find(
    reservation => reservation.id === selectedId
  );

  return (
    <>
      <div className="popup-overlay">
        <div className="popup-content">

          <button
            className="close-button" 
            onClick={onClose}
            >×</button>

          <h1>
            {date.getFullYear()}年
            {date.getMonth() + 1}月
            {date.getDate()}日
          </h1>

          {/* ベッドごとの予約表示 */}
          <div className="day-plan-scroll">

            {Array.from({ length: bed_num }, (_, index) => {

              const bedId = index + 1;
              const bedReservations = getBedReservations(bedId);

              return (
                <div key={bedId} className="bed-section">

                  <h2>ベッド{bedId}</h2>

                  <div className="time-table">

                    <div 
                      className="time-header"
                      style={{ '--time-count': times.length } as React.CSSProperties}
                      >
                      {times.map(time => (
                        <p key={time}>{time}</p>
                      ))}
                    </div>

                    <div className="reservation-area">

                      {bedReservations.map(reservation => (
                        <div
                          key={reservation.id}
                          className="reservation-block"
                          style={{
                              ...ReservationUtils.getReservationStyle(
                              reservation.startTime,
                              reservation.endTime
                            ),
                            backgroundColor: reservation.colorCode
                          }}
                          onClick={() => setSelectedId(reservation.id)}
                        >
                          {reservation.customerName}
                        </div>
                      ))}

                      {bedReservations.length === 0 && (
                        <p className="no-reservation">
                          予約なし
                        </p>
                      )}

                    </div>
                  </div>
                </div>
              );
            })}

          </div>

          {/* 予約変更画面 */}
          {selectedReservation && (
            <UpdateReservation
              reservation={selectedReservation}
              employee={employee}
              onClose={() => setSelectedId(null)}
              onRefresh={onRefresh}
            />
          )}

          <h2>メッセージボックス</h2>

          <button onClick={() => setSelectedDate(date)}
                  className="btn btn--orange btn--radius">
            新規予約追加
          </button>

          <button onClick={onClose}
                  className="btn btn--blue btn--radius">
            閉じる
          </button>

          {/* 新規予約画面 */}
          {selectedDate && (
            <NewReservation
              date={selectedDate}
              employee={employee}
              onClose={() => setSelectedDate(null)}
              onRefresh={onRefresh}
            />
          )}

        </div>
      </div>
    </>
  );
}

export default Day_plan;
