import { EquipmentType, TicketStatus, TicketPriority } from '@prisma/client'

export const EQUIPMENT_OPTIONS: { value: EquipmentType; label: string }[] = [
  { value: 'LIGHTING', label: '各類燈具' },
  { value: 'WATER_SUPPLY_SYSTEM', label: '揚水系統' },
  { value: 'WASTE_WATER_SYSTEM', label: '污廢水系統' },
  { value: 'BASEMENT_VENT_SYSTEM', label: '地下室排抽風系統' },
  { value: 'POWER_SOCKET_SYSTEM', label: '大小公系各開關插座系統' },
  { value: 'GENERATOR_SYSTEM', label: '發電機系統' },
  { value: 'FIRE_ALARM_PA_SYSTEM', label: '消防受信總機及廣播系統' },
  { value: 'FIRE_EMERGENCY_LIGHTING', label: '消防緊急照明逃生燈具' },
  { value: 'FIRE_SMOKE_EXHAUST_SYSTEM', label: '消防排煙系統' },
  { value: 'FIRE_WATER_SYSTEM', label: '消防水系統' },
  { value: 'CLASSROOM_EQUIPMENT', label: '各教室內設備' },
  { value: 'BUILDING_MASONRY', label: '建築物泥作' },
  { value: 'INTERIOR_DECORATION', label: '室內裝璜類' },
  { value: 'KITCHEN_EQUIPMENT', label: '備食區用品設備' },
  { value: 'TOILET_EQUIPMENT', label: '廁所內設備' },
  { value: 'PARKING_MASONRY', label: '停車場泥作' },
  { value: 'GARDEN_LANDSCAPE', label: '庭園花圃' },
  { value: 'ELEVATOR_EQUIPMENT', label: '電梯設備' },
  { value: 'WIFI_NETWORK_SYSTEM', label: 'Wi-Fi 網路系統' },
  { value: 'OTHER', label: '其它' },
]

export const STATUS_LABELS: Record<TicketStatus, string> = {
  PENDING: '待處理',
  IN_PROGRESS: '處理中',
  RESOLVED: '已解決',
}

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  LOW: '低',
  MEDIUM: '中',
  HIGH: '高',
}

export const STATUS_OPTIONS: { value: TicketStatus | 'ALL'; label: string }[] = [
  { value: 'ALL', label: '全部狀態' },
  { value: 'PENDING', label: '待處理' },
  { value: 'IN_PROGRESS', label: '處理中' },
  { value: 'RESOLVED', label: '已解決' },
]

export const PRIORITY_OPTIONS: { value: TicketPriority | 'ALL'; label: string }[] = [
  { value: 'ALL', label: '全部優先級' },
  { value: 'LOW', label: '低' },
  { value: 'MEDIUM', label: '中' },
  { value: 'HIGH', label: '高' },
]

