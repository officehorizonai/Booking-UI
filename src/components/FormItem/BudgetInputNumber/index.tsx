import { InputNumber, InputNumberProps } from "antd"
import React from "react"

const DEFAULT_MAX_DECIMALS = 8

// ─── VNĐ formatter / parser ────────────────────────────────────────────────
// Separator: dấu chấm "." cho hàng nghìn, dấu phẩy "," cho thập phân (chuẩn VN)
const vndFormatter = (val: any, maxDecimals = DEFAULT_MAX_DECIMALS): string => {
  if (val === undefined || val === null || val === "") return ""
  const str = String(val)
  const [intPart, decPart] = str.split(".")
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  return decPart !== undefined
    ? `${formattedInt},${decPart.substring(0, maxDecimals)}`
    : formattedInt
}

const vndParser = (val: any): any => {
  if (!val) return ""
  let parsed = val.replace(/\./g, "")
  parsed = parsed.replace(/,/g, ".")
  return parsed
}

// ─── Percentage formatter / parser ─────────────────────────────────────────
// Separator: dấu phẩy "," cho thập phân, dấu chấm "." cho hàng nghìn
const pctFormatter = (val: any, maxDecimals = DEFAULT_MAX_DECIMALS): string => {
  if (val === undefined || val === null || val === "") return ""
  const str = String(val)
  const [intPart, decPart] = str.split(".")
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  return decPart !== undefined
    ? `${formattedInt},${decPart.substring(0, maxDecimals)}`
    : formattedInt
}

const pctParser = (val: any): any => {
  if (!val) return ""
  let parsed = val.replace(/\./g, "")
  parsed = parsed.replace(/,/g, ".")
  return parsed
}

// ─── Shared defaults ────────────────────────────────────────────────────────
const CURRENCY_DEFAULTS: Partial<InputNumberProps<string | number>> = {
  addonAfter: "VNĐ",
  decimalSeparator: ",",
  stringMode: true,
  formatter: (val) => vndFormatter(val),
  parser: vndParser,
  style: { width: "100%" },
}

const PERCENTAGE_DEFAULTS: Partial<InputNumberProps<string | number>> = {
  min: 0,
  max: 100,
  addonAfter: "%",
  decimalSeparator: ",",
  stringMode: true,
  formatter: (val) => pctFormatter(val),
  parser: pctParser,
  style: { width: "100%" },
}

type BudgetVariant = "currency" | "percentage"

export interface BudgetInputNumberProps
  extends Omit<InputNumberProps<string | number>, "formatter" | "parser" | "variant"> {
  /** "currency" → VNĐ input (default). "percentage" → % input. */
  inputVariant?: BudgetVariant
  /** antd variant (outlined | borderless | filled | underlined) */
  variant?: InputNumberProps["variant"]
  /** Số chữ số tối đa sau dấu ",". Mặc định 8. */
  maxDecimals?: number
}

/**
 * BudgetInputNumber
 *
 * Wrapper chuẩn của InputNumber dùng trong toàn bộ module budget.
 *
 * - inputVariant="currency"    → formatter dấu chấm VN, addonAfter="VNĐ"
 * - inputVariant="percentage"  → decimalSeparator=",", max=100, addonAfter="%"
 *
 * Tất cả props của antd InputNumber đều pass-through,
 * ngoại trừ formatter/parser (được quản lý nội bộ theo inputVariant).
 *
 * @example
 * // Currency – dùng trong Form.Item
 * <BudgetInputNumber placeholder="Nhập ngân sách" onChange={...} />
 *
 * @example
 * // Percentage
 * <BudgetInputNumber inputVariant="percentage" />
 *
 * @example
 * // Ghi đè addonAfter (VND thay vì VNĐ)
 * <BudgetInputNumber addonAfter="VND" />
 */
const BudgetInputNumber: React.FC<BudgetInputNumberProps> = ({
  inputVariant = "currency",
  maxDecimals = DEFAULT_MAX_DECIMALS,
  ...props
}) => {
  const isPct = inputVariant === "percentage"
  const defaults = isPct ? PERCENTAGE_DEFAULTS : CURRENCY_DEFAULTS
  const baseFormatter = isPct ? pctFormatter : vndFormatter
  return (
    <InputNumber<string | number>
      {...defaults}
      formatter={(val) => baseFormatter(val, maxDecimals)}
      {...props}
    />
  )
}

export default BudgetInputNumber
