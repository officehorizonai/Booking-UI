import { Input } from "antd"
import React, { useEffect, useRef, useState } from "react"

interface InputSuffixColoredProps {
  value?: string
  suffix?: string
  onChange?: (val: string) => void
  disabled?: boolean
  placeholder?: string
  suffixColor?: string
}

const InputSuffixColored: React.FC<InputSuffixColoredProps> = ({
  value = "",
  suffix = "",
  onChange,
  disabled,
  placeholder,
  suffixColor = "#999",
}) => {
  const [val, setVal] = useState(value)
  const inputRef = useRef<any>(null)
  const [scrollLeft, setScrollLeft] = useState(0)

  useEffect(() => {
    setVal(value || "")
  }, [value])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value
    // Loại bỏ suffix nếu người dùng paste toàn chuỗi (ví dụ "123ABC")
    const cleanVal = inputValue.endsWith(suffix)
      ? inputValue.slice(0, -suffix.length)
      : inputValue
    setVal(cleanVal)
    onChange?.(cleanVal)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Ngăn không cho con trỏ vượt sang phần suffix
    const input = e.currentTarget
    const caret = input.selectionStart ?? 0
    const suffixStart = val.length
    if (["ArrowRight", "End"].includes(e.key) && caret >= suffixStart) {
      e.preventDefault()
      input.setSelectionRange(suffixStart, suffixStart)
    }
  }

  const handleScroll = (e: React.UIEvent<HTMLInputElement>) => {
    setScrollLeft((e.currentTarget as HTMLInputElement).scrollLeft || 0)
  }

  useEffect(() => {
    const el: HTMLInputElement | undefined =
      inputRef.current?.input || inputRef.current
    if (el) setScrollLeft(el.scrollLeft || 0)
  }, [val])

  const displayValue = `${val}${suffix}`

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <Input
        ref={inputRef}
        disabled={disabled}
        value={displayValue}
        onChange={handleChange}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        placeholder={placeholder}
        style={{
          width: "100%",
          caretColor: "black", // giữ con trỏ hiển thị rõ
          color: "transparent", // ẩn chữ thật để hiển thị lớp overlay có màu suffix
        }}
        onSelect={(e) => {
          const input = e.target as HTMLInputElement
          // Không cho chọn suffix bằng chuột
          const selectionEnd = Math.min(input.selectionEnd ?? 0, val.length)
          input.setSelectionRange(input.selectionStart ?? 0, selectionEnd)
        }}
      />
      {/* Lớp overlay hiển thị nội dung với suffix có màu riêng nhưng vẫn nhập liệu trên Input */}
      {!disabled && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            padding: "0 11px",
            display: "flex",
            alignItems: "center",
            pointerEvents: "none",
            whiteSpace: "pre",
            overflow: "hidden",
            font: "inherit",
            color: disabled ? "rgba(0,0,0,0.25)" : undefined,
          }}
        >
          <div
            style={{
              transform: `translateX(-${scrollLeft}px)`,
              display: "inline-flex",
              alignItems: "center",
            }}
          >
            <span>{val}</span>
            <span style={{ color: suffixColor }}>{suffix}</span>
          </div>
        </div>
      )}
    </div>
  )
}

export default InputSuffixColored
