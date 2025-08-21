import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import dayjs from "dayjs" // dayjsをインポート

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string) {
  return dayjs(date).format("YYYY年MM月DD日")
}

export function formatTime(time: string) {
  if (!time) return ""
  return dayjs(`2000-01-01 ${time}`).format("HH:mm")
}

export function sortScheduleItems(items: any[]) {
  return items.sort((a, b) => {
    const dateA = dayjs(`${a.date} ${a.time || "00:00"}`)
    const dateB = dayjs(`${b.date} ${b.time || "00:00"}`)
    return dateA.isBefore(dateB) ? -1 : 1
  })
}
