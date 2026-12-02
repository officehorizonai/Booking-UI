import { L } from "@lib/abpUtility"
import { formatNumber } from "@lib/helper"
import type { Rule } from "antd/lib/form"

// ─────────────────────────────────────────────────────────────────────────────
// Primitives
// ─────────────────────────────────────────────────────────────────────────────

/** Bắt buộc nhập */
export const required = (message?: string): Rule => ({
    required: true,
    message: message ?? L("FIELD_REQUIRED"),
})

/** Giới hạn độ dài tối đa cho string field */
export const maxLength = (max: number, message?: string): Rule => ({
    max,
    message: message ?? L("REQUIRED_MAX_{0}", max),
})

/** Giới hạn độ dài tối thiểu cho string field */
export const minLength = (min: number, message?: string): Rule => ({
    min,
    message: message ?? L("REQUIRED_MIN_{0}", min),
})

// ─────────────────────────────────────────────────────────────────────────────
// Số tiền / Budget amount (VNĐ)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Số tiền phải > 0.
 * Dùng cho các field tổng ngân sách bắt buộc phải có giá trị dương.
 */
export const amountPositive = (message?: string): Rule => ({
    type: "number",
    min: 1,
    transform: (value) => (value ? Number(value) : value),
    message: message ?? L("BUDGET_MODAL_BUDGET_HINT"),
})

/**
 * Số tiền >= 0 (cho phép nhập 0).
 */
export const amountNonNegative = (message?: string): Rule => ({
    type: "number",
    min: 0,
    transform: (value) => (value ? Number(value) : value),
    message: message ?? L("PROMOTIONS_HELPER_BUDGET_MIN"),
})

/**
 * Số tiền không vượt quá `max`.
 * @param max       Giá trị tối đa
 * @param message   Ghi đè message (mặc định dùng key đa ngôn ngữ với giá trị format)
 */
export const amountMax = (max: number, message?: string): Rule => ({
    type: "number",
    max,
    transform: (value) => (value ? Number(value) : value),
    message: message ?? L("TOTAL_BUDGET_PROMOTION_MAX_{0}", formatNumber(max)),
})

/**
 * Validator kiểm tra decimal(18, 4):
 * - Phần nguyên <= 14 chữ số (BE mặc định điền/hiểu đủ 4 chữ số thập phân nên phần nguyên tối đa là 18 - 4 = 14 chữ số)
 * - Phần thập phân <= 4 chữ số
 */
export const decimal18_4 = (message?: string): Rule => ({
    validator: (_, value) => {
        if (value == null || value === "") return Promise.resolve()
        const str = String(value)
        const [intPart, decPart = ""] = str.split(".")
        if (decPart.length > 4) {
            return Promise.reject(message ?? L("BUDGET_RULE_DECIMAL_18_4"))
        }
        const intLength = intPart.replace("-", "").length
        if (intLength > 14) {
            return Promise.reject(message ?? L("BUDGET_RULE_DECIMAL_18_4"))
        }
        return Promise.resolve()
    },
})

// ─────────────────────────────────────────────────────────────────────────────
// Phần trăm (%)
// ─────────────────────────────────────────────────────────────────────────────

/** % nằm trong khoảng [0, 100] */
export const percentageRange = (message?: string): Rule => ({
    type: "number",
    min: 0,
    max: 100,
    transform: (value) => (value ? Number(value) : value),
    message: message ?? L("BUDGET_RULE_PERCENTAGE_RANGE"),
})

// ─────────────────────────────────────────────────────────────────────────────
// Text / Textarea
// ─────────────────────────────────────────────────────────────────────────────

/** Lý do / ghi chú không quá 500 ký tự */
export const reasonMax500 = (message?: string): Rule =>
    maxLength(500, message ?? L("REQUIRED_MAX_{0}", 500))

/** Mô tả không quá 2000 ký tự */
export const descriptionMax2000 = (message?: string): Rule =>
    maxLength(2000, message ?? L("REQUIRED_MAX_{0}", 2000))

/** Tên chương trình / display name không quá 256 ký tự */
export const nameMax256 = (message?: string): Rule =>
    maxLength(256, message ?? L("REQUIRED_MAX_{0}", 256))

// ─────────────────────────────────────────────────────────────────────────────
// Pattern
// ─────────────────────────────────────────────────────────────────────────────

/** Code chỉ gồm chữ cái, số và dấu gạch dưới (dùng cho budgetType code) */
export const codeAlphanumericUnderscore = (message?: string): Rule => ({
    pattern: /^[a-zA-Z0-9_]+$/,
    message: message ?? L("BUDGET_TYPE_DEFINITIONS_MODAL_CODE_PATTERN_ERR"),
})

/** Code chỉ gồm chữ cái, số và dấu chấm (dùng cho WBS code) */
export const codeAlphanumericDot = (message?: string): Rule => ({
    pattern: /^[a-zA-Z0-9.]+$/,
    message: message ?? L("BUDGET_WBS_MANAGEMENT_MODAL_CODE_PATTERN_ERR"),
})

// ─────────────────────────────────────────────────────────────────────────────
// Preset rule arrays (dùng thẳng vào rules={})
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Rule set chuẩn cho field nhập tổng ngân sách (bắt buộc, > 0, decimal 18,4).
 *
 * @example
 * <Form.Item name="totalBudget" rules={budgetAmountRules()}>
 */
export const budgetAmountRules = (opts?: {
    requiredMsg?: string
    positiveMsg?: string
    decimalMsg?: string
}): Rule[] => [
        required(opts?.requiredMsg),
        amountPositive(opts?.positiveMsg),
        decimal18_4(opts?.decimalMsg),
    ]

/**
 * Rule set cho field phân bổ ngân sách (bắt buộc, >= 0, decimal 18,4).
 *
 * @example
 * <Form.Item name="promotionAmount" rules={allocationAmountRules()}>
 */
export const allocationAmountRules = (opts?: {
    requiredMsg?: string
    nonNegativeMsg?: string
    decimalMsg?: string
}): Rule[] => [
        required(opts?.requiredMsg),
        amountNonNegative(opts?.nonNegativeMsg),
        decimal18_4(opts?.decimalMsg),
    ]

/**
 * Rule set cho field nhập ngân sách có giới hạn tối đa (bắt buộc, >= 0, <= max, decimal 18,4).
 *
 * @example
 * <Form.Item name="totalBudget" rules={budgetAmountMaxRules(totalPromotionBudget)}>
 */
export const budgetAmountMaxRules = (
    max: number,
    opts?: {
        requiredMsg?: string
        nonNegativeMsg?: string
        maxMsg?: string
        decimalMsg?: string
    }
): Rule[] => [
        required(opts?.requiredMsg),
        amountNonNegative(opts?.nonNegativeMsg),
        ...(max > 0 ? [amountMax(max, opts?.maxMsg)] : []),
        decimal18_4(opts?.decimalMsg),
    ]
