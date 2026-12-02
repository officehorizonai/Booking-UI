import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import ReportStore from "@stores/report/reportStore"
import { L } from "@lib/abpUtility"
import { Button, Col, Row } from "antd"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import dayjs from "dayjs"
import { dateFormat } from "@lib/appconst"
import FilterSelect from "@components/Filter/FilterSelect"
import TableReportBooking from "./components/tableReportBooking"
import AppDataStore from "@stores/appDataStore"

interface IProps {
  reportStore: ReportStore
  appDataStore: AppDataStore
}

const BookingReportByDate: React.FC<IProps> = inject(
  Stores.ReportStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>({
      fromDate: dayjs().startOf("months").endOf("days").toJSON(),
      toDate: dayjs().endOf("months").endOf("days").toJSON(),
      agencyMasterIds: [],
    })

    useEffect(() => {
      getReport()
    }, [])

    const getReport = async () => {
      await props.reportStore.getReportByDate(filters)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }

    const handleSearch = async () => {
      await getReport()
    }
    const {
      appDataStore: { agencyMasters },
      reportStore: { loadingBookingDate },
    } = props
    return (
      <>
        <div className="flex column gap-2">
          <div className="text-primary text-16 text-semi-bold">
            {L("REPORT_BOOKING_BY_DATE")}
          </div>
          <div>
            <Row gutter={[8, 8]}>
              <Col sm={{ span: 6, offset: 0 }}>
                <FilterSelect
                  placeholder={L("FILTER_AGENCY_MASTER")}
                  selectProps={{ mode: "multiple" }}
                  onChange={(value) =>
                    handleFilterChange({ agencyMasterIds: value })
                  }
                  value={filters.agencyMasterIds}
                  options={agencyMasters}
                />
              </Col>
              <Col sm={{ span: 6, offset: 0 }}>
                <FilterRangePicker
                  allowClear={false}
                  onChange={(value) =>
                    handleFilterChange({
                      fromDate: value
                        ? dayjs(value[0]).endOf("days").toJSON()
                        : undefined,
                      toDate: value
                        ? dayjs(value[1]).endOf("days").toJSON()
                        : undefined,
                    })
                  }
                  format={dateFormat}
                  value={[dayjs(filters.fromDate), dayjs(filters.toDate)]}
                  disabledDate={(current, { from }) => {
                    if (from) {
                      // Chỉ cho phép chọn trong khoảng 30/31 ngày từ ngày bắt đầu
                      const maxDays = from.daysInMonth()
                      return Math.abs(current.diff(from, "days")) >= maxDays
                    }

                    return false
                  }}
                />
              </Col>

              <Col sm={{ span: 6, offset: 0 }}>
                <Button className="button-primary" onClick={handleSearch}>
                  {L("BTN_APPLY")}
                </Button>
              </Col>
            </Row>
          </div>
          <div>
            <TableReportBooking
              loading={loadingBookingDate}
              data={props.reportStore.dataBookingByDate}
            />
          </div>
        </div>
      </>
    )
  })
)

export default withRouter(BookingReportByDate)
