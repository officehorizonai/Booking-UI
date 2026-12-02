import React, { useEffect, useState } from "react"
import dayjs from "dayjs"
import duration from "dayjs/plugin/duration"
import utc from "dayjs/plugin/utc"
import { L } from "@lib/abpUtility"

dayjs.extend(duration)
dayjs.extend(utc)

type CountdownProps = {
  endDate?: string
  startDate?: string
}

const getTimeRemaining = (endDateStr?: string, startBooking?: string) => {
  if (!endDateStr) {
    return `0 ${L("_HOUR")} 0 ${L("_MINUTE")} 0 ${L("_SECOND")}`
  }

  const now = dayjs.utc()
  const endDate = dayjs.utc(endDateStr)
  const startDate = startBooking ? dayjs.utc(startBooking) : undefined

  let targetDate: dayjs.Dayjs
  if (startDate && now.isBefore(startDate)) {
    targetDate = startDate
  } else {
    targetDate = endDate
  }

  let diff = targetDate.diff(now)
  if (diff < 0) diff = 0

  const d = dayjs.duration(diff)
  const totalHours = Math.floor(d.asHours())
  const minutes = d.minutes()
  const seconds = d.seconds()

  return `${totalHours} ${L("_HOUR")} ${minutes} ${L("_MINUTE")} ${seconds} ${L(
    "_SECOND"
  )}`
}

const Countdown: React.FC<CountdownProps> = ({ endDate, startDate }) => {
  const [timeLeft, setTimeLeft] = useState(() =>
    getTimeRemaining(endDate, startDate)
  )

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeRemaining(endDate, startDate))
    }, 1000)

    return () => clearInterval(timer)
  }, [endDate, startDate])

  return <span>{timeLeft}</span>
}

export default Countdown
