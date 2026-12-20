// 共通のGETリクエスト関数
export const getReservationData = async <T>(
  endpoint: string,
  salonId: string
): Promise<T> => {
  const API_URL = import.meta.env.VITE_API_URL;
  const response = await fetch(
    `${API_URL}/api/reservations/${endpoint}?salonId=${salonId}`,
    {
      method: 'GET'
    }
  );

  if (!response.ok) {
    throw new Error('データの取得に失敗しました');
  }

  return await response.json() as T;
};