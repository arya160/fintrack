export interface DateRange {
  dateFrom: string
  dateTo: string
}

export function toDateString(date: Date): string {
  const year = date.getFullYear()

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, '0')

  const day = String(
    date.getDate(),
  ).padStart(2, '0')

  return `${year}-${month}-${day}`
}

export function getCurrentMonthRange(): DateRange {
  const today = new Date()

  return {
    dateFrom: toDateString(
      new Date(
        today.getFullYear(),
        today.getMonth(),
        1,
      ),
    ),
    dateTo: toDateString(today),
  }
}