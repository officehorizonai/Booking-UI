import React, { useEffect, useState } from "react"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import ReportStore from "@stores/report/reportStore"
import { L } from "@lib/abpUtility"
import { Button, Col, Row } from "antd"
import FilterRangePicker from "@components/Filter/FilterRangePicker"
import dayjs from "dayjs"
import { weekFormat } from "@lib/appconst"
import FilterSelect from "@components/Filter/FilterSelect"
import TableReportBooking from "./components/tableReportBooking"
import AppDataStore from "@stores/appDataStore"

interface IProps {
  reportStore: ReportStore
  appDataStore: AppDataStore
}

const BookingReportByWeek: React.FC<IProps> = inject(
  Stores.ReportStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>({
      fromDate: dayjs().subtract(29, "week").endOf("days").toJSON(),
      toDate: dayjs().endOf("weeks").endOf("days").toJSON(),
      agencyMasterIds: [],
    })

    useEffect(() => {
      getReport()
    }, [])
    const getReport = async () => {
      await props.reportStore.getReportByWeek(filters)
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
      reportStore: { loadingBookingWeek },
    } = props
    return (
      <>
        <div className="flex column gap-2">
          <div className="text-primary text-16 text-semi-bold">
            {L("REPORT_BOOKING_BY_WEEK")}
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
                  picker="week"
                  allowClear={false}
                  onChange={(value) =>
                    handleFilterChange({
                      fromDate: value
                        ? dayjs(value[0])
                            .startOf("weeks")
                            .endOf("days")
                            .toJSON()
                        : undefined,
                      toDate: value
                        ? dayjs(value[1]).endOf("weeks").endOf("days").toJSON()
                        : undefined,
                    })
                  }
                  format={weekFormat}
                  value={[dayjs(filters.fromDate), dayjs(filters.toDate)]}
                  disabledDate={(current, { from }) => {
                    if (!from) return false

                    const minDate = dayjs(from)
                      .startOf("week")
                      .subtract(30, "week")
                      .subtract(1, "day")
                      .endOf("day")
                    const maxDate = dayjs(from)
                      .endOf("week")
                      .add(30, "week")
                      .endOf("day")

                    return current.isBefore(minDate) || current.isAfter(maxDate)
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
              loading={loadingBookingWeek}
              data={props.reportStore.dataBookingByWeek}
            />
          </div>
        </div>
      </>
    )
  })
)

export default withRouter(BookingReportByWeek)
