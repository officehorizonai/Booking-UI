import React from "react"

import {
  Calendar,
  Card,
  Checkbox,
  Col,
  Empty,
  Form,
  Row,
  Spin,
  Tag,
} from "antd"
import { validateMessages } from "@lib/validation"
// import companyService from "@services/clientManagement/companyService";
import AppConsts, {
  dateFormat,
  dateTimeFormat,
  timeFormat,
} from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import HandoverStore from "@stores/handover/handoverStore"
import { L } from "@lib/abpUtility"
import ResidentDetailCard from "./components/ResidentDetailCard"
import { renderDate } from "@lib/helper"
import FormSelect from "@components/FormItem/FormSelect"
import dayjs from "dayjs"
import FormTextArea from "@components/FormItem/FormTextArea"
import UploadMultipleDocument from "@components/UploadMultipleDocument"
import handoverService from "@services/handover/handoverService"
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

interface IProps {
  handoverStore: HandoverStore
  id: any
  isEdit: boolean
  formRef: any
  beforeUploadFile: any
}
const HandoverReservationDetailInfo = inject(Stores.HandoverStore)(
  observer(({ ...props }: IProps) => {
    const [residentInformation, setResidentInformation] = React.useState<any>()
    const [availableDate, setAvailabelDate] = React.useState<any[]>()
    const [handoverPlan, setHandoverPlan] = React.useState<any>()
    const [residentOptions, setResidentOptions] = React.useState<any[]>([])
    const [selectedTimeSlot, setSelectedTimeSlot] = React.useState({
      startDate: "",
      endDate: "",
    })
    const [timeSlots, setTimeSlots] = React.useState<any[]>([])

    const formRef = props.formRef

    const handleSelectHandoverDate = async (date) => {
      setResidentOptions([])
      const isAvailable = availableDate?.find(
        (i) => dayjs(i).format(dateFormat) === date.format(dateFormat)
      )
      const res = isAvailable
        ? await handoverService.getTimeSlot({
            handoverid: handoverPlan.id,
            handoverDate: date.format("YYYY/MM/DD"),
          })
        : []
      setTimeSlots(res)
    }
    const handleSelectResident = async (value) => {
      const [unitId, userId] = value.split("-")

      const resident = residentOptions.find(
        (res) => res.id === parseInt(userId) && res.unitId === parseInt(unitId)
      )

      setResidentInformation(resident)
      const result = await props.handoverStore.checkHandoverPlanByUnit(
        resident.unitId
      )
      setTimeSlots([])
      setSelectedTimeSlot({ startDate: "", endDate: "" })
      result.availableDates
        ? setAvailabelDate(result.availableDates)
        : setAvailabelDate([])
      result.handoverPlan
        ? setHandoverPlan(result.handoverPlan)
        : setHandoverPlan(undefined)
    }
    const dateCellRender = (value) => {
      const isAvailable = availableDate?.find(
        (date) => dayjs(date).format(dateFormat) === value.format(dateFormat)
      )
      return isAvailable ? (
        <Tag className="w-100" color="green">
          {L("AVAILABLE")}
        </Tag>
      ) : null
    }
    return (
      <Form
        layout="horizontal"
        form={formRef}
        validateMessages={validateMessages}
        {...formHorizontalLayout}
      >
        <Spin spinning={props.handoverStore.isLoading ?? false}>
          <Row gutter={[16, 8]}>
            <Col sm={{ span: 12, offset: 0 }}>
              <ResidentDetailCard detail={residentInformation} />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Card className="">
                {
                  <div>
                    {formDataRender(L("TITLE"), handoverPlan?.title)}
                    {formDataRender(
                      L("FROM_DATE"),
                      renderDate(handoverPlan?.fromDate),
                      true
                    )}
                    {formDataRender(
                      L("TO_DATE"),
                      renderDate(handoverPlan?.toDate)
                    )}
                    {formDataRender(
                      L("HANDOVER_DATE"),
                      renderDate(handoverPlan?.handOverDate),
                      true
                    )}
                    {formDataRender(
                      L("ASSIGNER"),
                      handoverPlan?.assignUsers.map((user, index) => (
                        <Tag key={index}>{user?.displayName}</Tag>
                      ))
                    )}
                    {formDataRender(
                      L("TOTAL_UNIT"),
                      handoverPlan?.totalUnits,
                      true
                    )}
                    {handoverPlan?.status?.name &&
                      formDataRender(L("STATUS"), handoverPlan?.status?.name)}
                  </div>
                }
              </Card>
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              {/* id !== null => change rule select userEdit, else change rules select userCrate */}
              {props.handoverStore.reservationHandoverDetail?.id ? (
                <FormSelect
                  name="userId"
                  label={L("RESIDENT")}
                  onChange={handleSelectResident}
                  options={residentOptions}
                />
              ) : (
                <FormSelect
                  name="userId"
                  label={L("RESIDENT")}
                  onChange={handleSelectResident}
                  options={residentOptions}
                />
              )}
            </Col>
            {props?.id ? (
              <Col sm={{ span: 12, offset: 0 }}>
                <label className="d-block mb-1">{L("SLOT")}</label>
                <span
                  className="p-1"
                  style={{
                    backgroundColor: "limegreen",
                    borderRadius: "20px",
                  }}
                >
                  {dayjs(selectedTimeSlot.startDate).format(dateTimeFormat)}-
                  {dayjs(selectedTimeSlot.endDate).format(dateTimeFormat)}
                </span>
              </Col>
            ) : (
              <>
                <Col sm={{ span: 12, offset: 0 }} />
                <Col sm={{ span: 12, offset: 0 }}>
                  <label>{L("HANDOVER_DATE")}</label>
                  <Calendar
                    fullscreen={false}
                    onSelect={handleSelectHandoverDate}
                    cellRender={dateCellRender}
                  />
                </Col>
                <Col sm={{ span: 12, offset: 0 }}>
                  {timeSlots && (
                    <div className="flex column">
                      <label>{L("SLOT")}</label>
                      {timeSlots.length > 0 ? (
                        timeSlots.map((slot, index) => {
                          const isActive =
                            selectedTimeSlot.startDate === slot.startTime &&
                            selectedTimeSlot.endDate === slot.endTime
                          return (
                            <span
                              className="mt-2 mr-3 p-1 pointer d-inline-block"
                              style={{
                                backgroundColor: !slot.isAvailable
                                  ? "none"
                                  : isActive
                                  ? "rgba(110, 186, 196, 0.16)"
                                  : "white",
                                borderRadius: 16,
                              }}
                              key={index}
                              onClick={() => {
                                if (!slot.isAvailable) return
                                formRef.setFields([
                                  { name: "selectedTimeSlot", errors: [] },
                                ])
                                setSelectedTimeSlot({
                                  startDate: slot.startTime,
                                  endDate: slot.endTime,
                                })
                              }}
                            >
                              <Checkbox
                                checked={isActive}
                                className="mr-2"
                                disabled={!slot.isAvailable}
                              />
                              {dayjs(slot.startTime).format(dateTimeFormat)} -{" "}
                              {dayjs(slot.endTime).format(timeFormat)}
                            </span>
                          )
                        })
                      ) : (
                        <Empty />
                      )}
                    </div>
                  )}
                </Col>
              </>
            )}

            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                name="assignUserId"
                label={L("ASSIGNED_USER")}
                options={[]}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                name="statusId"
                options={props.handoverStore.reservationHandoverStatus}
                label={L("STATUS")}
              />
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormTextArea
                name="description"
                label={L("DESCRIPTION")}
                {...formHorizontalLayout24}
              />
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <UploadMultipleDocument
                maxFile={5}
                maxSize={5}
                totalSize={50}
                moduleName={"Handover"} // Name module được cung cấp từ BE
                parentId={""}
                beforeUploadFile={props.beforeUploadFile}
              />
            </Col>
          </Row>
        </Spin>
      </Form>
    )
  })
)

export default withRouter(HandoverReservationDetailInfo)
export const formDataRender = (label, value, isHighline?, titleWidth?) => (
  <Row
    style={{ backgroundColor: isHighline ? "whitesmoke" : "white" }}
    className="m-1"
  >
    <Col
      sm={{ span: titleWidth ?? 8, offset: 0 }}
      style={{ fontWeight: "bold" }}
    >
      {label} :&nbsp;
    </Col>
    <Col sm={{ span: titleWidth ? 24 - titleWidth : 16, offset: 0 }}>
      &nbsp;
      {value}
    </Col>
  </Row>
)
