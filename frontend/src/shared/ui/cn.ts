import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** 合并组件变体与调用方样式。 */
export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values))
}
