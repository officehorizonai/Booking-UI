import React from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import ReportStore from "@stores/report/reportStore"
import BookingReportByDate from "./bookingReportByDate"
import BookingReportByWeek from "./bookingReportByWeek"
import BookingReportByMonth from "./bookingReportByMonth"

interface IProps {
  reportStore: ReportStore
}

const BookingReports: React.FC<IProps> = inject(Stores.ReportStore)(
  observer((props: IProps) => {
    return (
      <>
        <div className="w-100 h-100 flex column gap-4 p-2 pt-0 overflow-auto">
          <div>
            <BookingReportByDate />
          </div>
          <div>
            <BookingReportByWeek />
          </div>
          <div>
            <BookingReportByMonth />
          </div>
        </div>
      </>
    )
  })
)

export default withRouter(BookingReports)
