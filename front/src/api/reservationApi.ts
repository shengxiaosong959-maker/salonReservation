// 共通のGETリクエスト関数
export const getReservationData = async <T>(
  endpoint: string,
  salonId: string
): Promise<T> => {

  const response = await fetch(
    `http://localhost:3000/api/reservations/${endpoint}?salonId=${salonId}`,
    {
      method: 'GET'
    }
  );

  if (!response.ok) {
    throw new Error('データの取得に失敗しました');
  }

  return await response.json() as T;
};