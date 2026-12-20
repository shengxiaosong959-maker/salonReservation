/*
*予約ブロックの位置を決定するプログラム
*/
export class ReservationUtils {

  // 時刻を分単位に変換
  static timeToMinutes(time: string): number {
    const [hour, minute] = time.split(':').map(Number);
    return hour * 60 + minute;
  }

  // 予約の表示位置と幅を計算
  static getReservationStyle(startTime: string, endTime: string) {

    const businessStart = 9 * 60;
    const businessEnd = 23 * 60;

    const start = this.timeToMinutes(startTime);
    const end = this.timeToMinutes(endTime);

    const totalMinutes = businessEnd - businessStart;

    return {
      left: `${((start - businessStart) / totalMinutes) * 100}%`,
      width: `${((end - start) / totalMinutes) * 100}%`
    };
  }
}