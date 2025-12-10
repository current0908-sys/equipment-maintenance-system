// 設備類型選項
export const EQUIPMENT_OPTIONS = [
  { value: "LIGHTING", label: "各類燈具" },
  { value: "WATER_SUPPLY_SYSTEM", label: "揚水系統" },
  { value: "WASTE_WATER_SYSTEM", label: "污廢水系統" },
  { value: "BASEMENT_VENT_SYSTEM", label: "地下室排抽風系統" },
  { value: "POWER_SOCKET_SYSTEM", label: "大小公系各開關插座系統" },
  { value: "GENERATOR_SYSTEM", label: "發電機系統" },
  { value: "FIRE_ALARM_PA_SYSTEM", label: "消防受信總機及廣播系統" },
  { value: "FIRE_EMERGENCY_LIGHTING", label: "消防緊急照明逃生燈具" },
  { value: "FIRE_SMOKE_EXHAUST_SYSTEM", label: "消防排煙系統" },
  { value: "FIRE_WATER_SYSTEM", label: "消防水系統" },
  { value: "CLASSROOM_EQUIPMENT", label: "各教室內設備" },
  { value: "BUILDING_MASONRY", label: "建築物泥作" },
  { value: "INTERIOR_DECORATION", label: "室內裝璜類" },
  { value: "KITCHEN_EQUIPMENT", label: "備食區用品設備" },
  { value: "TOILET_EQUIPMENT", label: "廁所內設備" },
  { value: "PARKING_MASONRY", label: "停車場泥作" },
  { value: "GARDEN_LANDSCAPE", label: "庭園花圃" },
  { value: "ELEVATOR_EQUIPMENT", label: "電梯設備" },
  { value: "WIFI_NETWORK_SYSTEM", label: "Wi-Fi 網路系統" },
  { value: "OTHER", label: "其它" },
] as const;

// 設備類型對照表
export const EQUIPMENT_TYPE_MAP: Record<string, string> = {
  LIGHTING: "各類燈具",
  WATER_SUPPLY_SYSTEM: "揚水系統",
  WASTE_WATER_SYSTEM: "污廢水系統",
  BASEMENT_VENT_SYSTEM: "地下室排抽風系統",
  POWER_SOCKET_SYSTEM: "大小公系各開關插座系統",
  GENERATOR_SYSTEM: "發電機系統",
  FIRE_ALARM_PA_SYSTEM: "消防受信總機及廣播系統",
  FIRE_EMERGENCY_LIGHTING: "消防緊急照明逃生燈具",
  FIRE_SMOKE_EXHAUST_SYSTEM: "消防排煙系統",
  FIRE_WATER_SYSTEM: "消防水系統",
  CLASSROOM_EQUIPMENT: "各教室內設備",
  BUILDING_MASONRY: "建築物泥作",
  INTERIOR_DECORATION: "室內裝璜類",
  KITCHEN_EQUIPMENT: "備食區用品設備",
  TOILET_EQUIPMENT: "廁所內設備",
  PARKING_MASONRY: "停車場泥作",
  GARDEN_LANDSCAPE: "庭園花圃",
  ELEVATOR_EQUIPMENT: "電梯設備",
  WIFI_NETWORK_SYSTEM: "Wi-Fi 網路系統",
  OTHER: "其它",
};

// 狀態對照表
export const STATUS_MAP: Record<string, string> = {
  PENDING: "待處理",
  IN_PROGRESS: "處理中",
  RESOLVED: "已解決",
};

// 優先級對照表
export const PRIORITY_MAP: Record<string, string> = {
  LOW: "低",
  MEDIUM: "中",
  HIGH: "高",
};

// 狀態選項
export const STATUS_OPTIONS = [
  { value: "PENDING", label: "待處理" },
  { value: "IN_PROGRESS", label: "處理中" },
  { value: "RESOLVED", label: "已解決" },
] as const;

// 優先級選項
export const PRIORITY_OPTIONS = [
  { value: "LOW", label: "低" },
  { value: "MEDIUM", label: "中" },
  { value: "HIGH", label: "高" },
] as const;

// 類型定義
export type TicketStatus = "PENDING" | "IN_PROGRESS" | "RESOLVED";
export type TicketPriority = "LOW" | "MEDIUM" | "HIGH";
export type EquipmentType = typeof EQUIPMENT_OPTIONS[number]["value"];

