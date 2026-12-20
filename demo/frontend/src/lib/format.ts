export const number = (n: number, digits = 0) => n.toLocaleString('vi-VN', {
  minimumFractionDigits: digits, maximumFractionDigits: digits,
})
export const money = (n: number) => number(n, 2) + ' USD'
