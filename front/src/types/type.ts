
/* =========================
   店舗
========================= */

export interface Salon {
  id: string;
  name: string;
}

/* =========================
   ログインユーザー
========================= */

// DBから受け取るログイン情報
export interface LoginUser {
  id: string;
  username: string;
  password: string;
}

// ログイン時にフロントから送る情報
export interface LoginRequest {
  username: string;
  password: string;
}

// ログイン結果
export interface LoginResult {
  success: boolean;
  status: number;
  message?: string;
}

/* =========================
   従業員
========================= */

export interface Employee {
  id: string;
  salonId: string;
  name: string;
}

/* =========================
   ベッド
========================= */

export interface Bed {
  id: string;
  salonId: string;
  bedNumber: number;
}

/* =========================
   施術メニュー
========================= */

export interface Plan {
  id: string;
  salonId: string;
  name: string;
  price: number;
}

/* =========================
   予約
========================= */

// DBから取得する予約データ
export interface Reservation {
  id: string;
  salonId: string;
  customerName: string;
  employeeId: string;
  bedId: string;
  planId: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
  colorCode: string;
}

// 新規予約登録時に送るデータ
export interface CreateReservation {
  salonId: string;
  customerName: string;
  employeeId: string;
  bedId: string;
  planId: string;
  reservationDate: string;
  startTime: string;
  endTime: string;
  memo: string | null;
}

// 予約の取得の必要なデータ
export interface GetReservations {
  salonId: string;
  startDate: string;
  endDate: string;
}

export interface EmployeeInfo {
  id: string;
  employeeName: string;
  permission: string;
  salonId: string;
  salonName: string;
  bedCount: number;
  color: string;
}

//リクエストでもらったデータを受け取る
export interface LoginRequest {
  username: string;
  password: string;
}

// 新規登録
export interface EmployeeAccountRequest {
  username: string;
  password: string;
  email: string;
  name: string;
  permission_id: string;
  salon_id: string;
}

// 情報変更
export interface UpdateEmployeeAccountRequest {
  username?: string;
  password?: string;
  email?: string;
  name?: string;
  permission_id?: string;
  salon_id?: string;
}

export interface employees{
    id:string;
    name:string;
}

export interface plans{
    id:string;
    name:string;
    price:string;
}

export interface beds {
    id: string;
    bed_number: number;
}

export interface Permissions{
  id: string;
  name: string;
}

export interface SalonInfo{
  id: string;
  name: string;
  address: string;
  phone:string;
  opening_time:string;
  closing_time:string;
}