// CustomDateDropdown.tsx
import { useEffect, useRef, useState } from "react"
import { Dropdown, Input, DatePicker, Button, Card, Row, Col } from "antd"
import dayjs from "dayjs"
import { dateFormat } from "@lib/appconst"
import { L } from "@lib/abpUtility"

interface IProps {
  disable: boolean
  onChange?: (val) => void
}

const DueDateDropdown = ({ disable, onChange, ...props }: IProps) => {
  const inputRef = useRef<any>(null)
  const [open, setOpen] = useState(false)
  const [fromDate, setFromDate] = useState<dayjs.Dayjs | null>(
    dayjs("2000-01-01")
  )
  const [toDate, setToDate] = useState<dayjs.Dayjs | null>(null)
  const [inputValue, setInputValue] = useState("")

  useEffect(() => {
    if (open) {
      setFromDate(dayjs("2000-01-01"))
    }
  }, [open])

  useEffect(() => {
    onChange && onChange(inputValue)
  }, [inputValue])

  const handleSelectDays = (days: number) => {
    const today = dayjs()
    setToDate(today.add(days, "day"))
  }

  const handleApply = () => {
    if (fromDate && toDate) {
      setInputValue(
        `${fromDate.format(dateFormat)} - ${toDate.format(dateFormat)}`
      )
    } else {
      setInputValue("")
    }
    setOpen(false)
  }

  const handleClear = () => {
    setToDate(null)
    setInputValue("")
  }

  const menu = (
    <Card style={{ width: inputRef.current?.input?.offsetWidth ?? "auto" }}>
      <Row gutter={[16, 8]}>
        <Col sm={{ span: 24 }}></Col>

        <Col sm={{ span: 12 }} className="flex center-items gap-2">
          <label>{L("INPUT_FROM")}:</label>

          <DatePicker
            value={fromDate}
            onChange={(date) => setFromDate(date)}
            className="w-100"
            format={dateFormat}
          />
        </Col>
        <Col sm={{ span: 12 }} className="flex center-items gap-2">
          <label>{L("INPUT_TO")}:</label>
          <DatePicker
            value={toDate}
            onChange={(date) => setToDate(date)}
            className="w-100"
            format={dateFormat}
          />
        </Col>
        <Col sm={{ span: 24 }} className="mt-1">
          <span className="text-gray">
            {L("SELECT_NUM_DAYS_UNTIL_THE_PAYMENT_DEALINE")}
          </span>
        </Col>

        <Col sm={{ span: 24 }}>
          <div
            onClick={() => handleSelectDays(5)}
            className="pointer p-8 hover-item"
          >
            {L("5_DAYS")}
          </div>
          <div
            className="pointer p-8 hover-item"
            onClick={() => handleSelectDays(10)}
          >
            {L("10_DAYS")}
          </div>
          <div
            onClick={() => handleSelectDays(20)}
            className="pointer p-8 hover-item"
          >
            {L("20_DAYS")}
          </div>
        </Col>

        <Col sm={{ span: 24 }} className="flex gap-2 right-content">
          <Button onClick={handleClear}> {L("BTN_CLEAR")}</Button>
          <Button type="primary" onClick={handleApply}>
            {L("BTN_APPLY")}
          </Button>
        </Col>
      </Row>
    </Card>
  )

  return (
    <Dropdown
      open={open}
      onOpenChange={setOpen}
      dropdownRender={() => menu}
      trigger={["click"]}
    >
      <Input
        ref={inputRef}
        disabled={disable}
        value={inputValue}
        readOnly
        onClick={() => setOpen(true)}
      />
    </Dropdown>
  )
}

export default DueDateDropdown
