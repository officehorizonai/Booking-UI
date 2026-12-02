import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse, TimePicker, Button, Checkbox } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts, { dateFormat, timeFormat } from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import TextArea from "antd/es/input/TextArea"
import FormInput from "@components/FormItem/FormInput"
import rules from "@utils/validation"
import FormNumber from "@components/FormItem/FormNumber"
import dayjs from "dayjs"
import {
  CloseOutlined,
  DeleteOutlined,
  PlusCircleFilled,
} from "@ant-design/icons"
import FormSelect from "@components/FormItem/FormSelect"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import { CheckboxProps } from "antd/lib"
import UnitHandover from "./unitHandover"
import unitService from "@services/projects/unitService"
import projectService from "@services/projects/projectService"
import towerService from "@services/master-data/towerService"
import { getOptionsFromEnum, UnitHandoverStatusEnum } from "@lib/enum"
import userService from "@services/administrator/user/userService"
import HandoverStore from "@stores/handover/handoverStore"

const { Panel } = Collapse
const {
  formHorizontalLayout24,
  formHorizontalLayout,
  formVerticalLayout,
  bookingDates,
} = AppConsts

const panelKeys = {
  info: "HANDOVER_PLAN_PANEL_INFO",
  config: "HANDOVER_PLAN_PANEL_CONFIG",
  product: "HANDOVER_PLAN_PANEL_PRODUCT",
}

interface IProps {
  id: any
  isEdit: boolean
  formRef: any
  timeSlotsChange: (val) => void
  initTimeSlot: any
  handoverStore: HandoverStore
}
const unitHandoverStatusOption = getOptionsFromEnum(UnitHandoverStatusEnum)

const handoverWeekday = bookingDates
  .slice(1)
  .map((date) => ({ ...date, label: L(date.label) }))

const HandoverPlanDetailInfo = inject(Stores.HandoverStore)(
  observer((props: IProps) => {
    const formRef = props.formRef
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.product,
    ])
    const [selectedTimeSlot, setSelectedTimeSlot] = React.useState<any[]>([
      [undefined, undefined],
    ])
    const [listProject, setListProject] = useState<any[]>([])
    const [listUser, setListUser] = useState<any>([])

    const [listTower, setListTower] = useState<any[]>([])
    const [listUnitHandover, setListUnitHandover] = useState<any[]>([])
    const [selectedWeekday, setSelectedWeekday] = useState<any[]>([])
    const [timeSlots, setTimeSlots] = useState<any>([])

    const checkAll = handoverWeekday.length === selectedWeekday.length
    const indeterminate =
      selectedWeekday.length > 0 &&
      selectedWeekday.length < handoverWeekday.length
    const onCheckAllChange: CheckboxProps["onChange"] = (e) => {
      setSelectedWeekday(
        e.target.checked ? handoverWeekday.map((item) => item.value) : []
      )
    }

    useEffect(() => {
      getProject()
      getTowers()
    }, [])
    useEffect(() => {
      props.timeSlotsChange && props.timeSlotsChange(timeSlots)
    }, [timeSlots])

    useEffect(() => {
      if (props.handoverStore.planHandoverDetail?.id) {
        setTimeSlots(props.handoverStore.planHandoverDetail.timeSlots)
        const weekday: string[] = (
          props.handoverStore.planHandoverDetail.timeSlots || []
        ).map((i) => i.dayOfWeek)
        setSelectedWeekday([...new Set(weekday)])
        setListUser(props.handoverStore.planHandoverDetail.assignUsers)
      } else {
        getUsers("")
        setTimeSlots([])

        setSelectedWeekday([])
      }
    }, [props.handoverStore.planHandoverDetail?.id])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const handleSelectTimeSlot = (time, index) => {
      const newSelectedTimeSlot = [...selectedTimeSlot]
      newSelectedTimeSlot.splice(index, 1, time)
      setSelectedTimeSlot(newSelectedTimeSlot)
    }
    const handleGenerateSlot = async () => {
      const newTimeSlots: any = []
      selectedWeekday.forEach((weekday) => {
        selectedTimeSlot.forEach((time) => {
          const addedItem = {
            dayOfWeek: weekday,
            startTime: time[0].format(timeFormat),
            endTime: time[1].format(timeFormat),
          }
          newTimeSlots.push(addedItem)
          setTimeSlots(newTimeSlots)
        })
      })
    }
    const getTowers = async () => {
      const res = await towerService.getList()
      const newList = res?.map((i) => {
        return { id: i.id, name: i.name, projectId: i.projectId }
      })
      setListTower(newList)
    }
    const getProject = async () => {
      const res = await projectService.getAll({
        pageSize: 100,

        isActive: true,
      })
      const newProjects = res.items.map((i) => {
        return { id: i.id, name: i.projectCode }
      })
      setListProject(newProjects)
    }

    const getListUnitHandover = async () => {
      const formValue = formRef.getFieldsValue()

      const { projectId, towerId, floorName, handoverStatus, unitName } =
        formValue

      const res = await unitService.getListReadyForHandover({
        projectId,
        towerId,
        floorName,
        handoverStatus,
        unitName,
      })
      setListUnitHandover(res)
    }
    const getUsers = async (keyword) => {
      const res = await userService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        keyword: keyword,
      })
      const list = [...res.items]?.map((i) => {
        return { id: i.id, name: i.displayName }
      })
      setListUser(list)
    }
    return (
      <Form
        layout="horizontal"
        form={formRef}
        validateMessages={validateMessages}
        {...formHorizontalLayout}
      >
        <Collapse
          bordered
          onChange={onCollapChange}
          activeKey={activeKeyCollapse}
        >
          <Panel
            forceRender
            key={panelKeys.info}
            header={<strong>{L(panelKeys.info)}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }}>
                <FormInput
                  label={L("HANDOVER_PLAN_NAME")}
                  name="title"
                  rules={[...rules.normalText, ...rules.required]}
                  disabled={!props.isEdit}
                  {...formHorizontalLayout24}
                />
              </Col>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("HANDOVER_PLAN_NOTE")}
                  rules={[...rules.longText, ...rules.required]}
                  name="description"
                  {...formHorizontalLayout24}
                >
                  <TextArea autoSize disabled={!props.isEdit} />
                </Form.Item>
              </Col>

              <Col sm={{ span: 24 }}>
                <FormSelect
                  label={L("HANDOVER_PLAN_EMPLOYEE")}
                  rule={[...rules.required]}
                  name="assignUserIds"
                  selectProps={{ mode: "multiple" }}
                  options={listUser}
                  disabled={!props.isEdit}
                  onSearch={_.debounce((val) => {
                    getUsers(val)
                  }, 400)}
                  {...formHorizontalLayout24}
                />
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.config)}</strong>}
            key={panelKeys.config}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormNumber
                  label={L("MAXIMUM_HANDOVER_PER_DAY")}
                  name="maxSlotPerDay"
                  disabled={!props.isEdit}
                  rule={rules.required}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormNumber
                  label={L("HANDOVER_SLOT_NUMBER")}
                  name="maxTimePerSlot"
                  disabled={!props.isEdit}
                  rule={rules.required}
                />
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  dateTimeFormat={dateFormat}
                  label={L("HANDOVER_FROM_DATE")}
                  name={"fromDate"}
                  disabled={!props.isEdit}
                  rule={rules.required}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  dateTimeFormat={dateFormat}
                  label={L("HANDOVER_TO_DATE")}
                  name={"toDate"}
                  disabled={!props.isEdit}
                  rule={rules.required}
                />
              </Col>
            </Row>
            <Row gutter={[8, 16]}>
              <Col
                sm={{ span: 4, offset: 0 }}
                className="flex center-items right-content"
              >
                <label className="ant-form-item-required">
                  {L("HANDOVER_DATE_OF_WEEK")} :{"  "}
                </label>
              </Col>
              <Col sm={{ span: 20, offset: 0 }}>
                <Checkbox
                  indeterminate={indeterminate}
                  onChange={onCheckAllChange}
                  checked={checkAll}
                  disabled={!props.isEdit}
                >
                  {L("CHECK_ALL_DAY")}
                </Checkbox>
                <br />
                <Checkbox.Group
                  className="w-100 flex between-content"
                  options={handoverWeekday}
                  value={selectedWeekday}
                  disabled={!props.isEdit}
                  onChange={setSelectedWeekday}
                />
              </Col>

              <Col sm={{ span: 24, offset: 0 }}>
                <Row gutter={[8, 16]}>
                  {selectedTimeSlot.map((time, index) => (
                    <Col span={24} key={index}>
                      <Row gutter={[8, 16]}>
                        <Col
                          sm={{ span: 4 }}
                          className="flex center-items right-content"
                        >
                          <label className="ant-form-item-required">
                            {L("HANDOVER_START_TIME")} :{"  "}
                          </label>
                        </Col>
                        <Col span={8}>
                          <TimePicker
                            value={time?.[0]}
                            format="HH:mm"
                            className="w-100"
                            disabled={!props.isEdit}
                            onChange={(start) => {
                              const updatedTime = [start, time?.[1]]
                              handleSelectTimeSlot(updatedTime, index)
                            }}
                          />
                        </Col>
                        <Col
                          sm={{ span: 4 }}
                          className="flex center-items right-content"
                        >
                          <label className="ant-form-item-required">
                            {L("HANDOVER_END_TIME")} :{"  "}
                          </label>
                        </Col>
                        <Col span={8} className="flex center-items ">
                          <TimePicker
                            value={time?.[1]}
                            format="HH:mm"
                            className="flex-1"
                            disabled={!props.isEdit}
                            onChange={(end) => {
                              const updatedTime = [time?.[0], end]
                              handleSelectTimeSlot(updatedTime, index)
                            }}
                          />
                          {selectedTimeSlot?.length === index + 1 ? (
                            <Button
                              className="ml-1"
                              onClick={() => {
                                setSelectedTimeSlot([
                                  ...selectedTimeSlot,
                                  [undefined, undefined],
                                ])
                              }}
                              type="primary"
                            >
                              <PlusCircleFilled />
                            </Button>
                          ) : (
                            <Button
                              className="ml-1"
                              onClick={() => {
                                const newSelectedTimeSlot = [
                                  ...selectedTimeSlot,
                                ]
                                newSelectedTimeSlot.splice(index, 1)
                                setSelectedTimeSlot(newSelectedTimeSlot)
                              }}
                              danger
                              disabled={!props.isEdit}
                            >
                              <CloseOutlined />
                            </Button>
                          )}
                        </Col>
                      </Row>
                    </Col>
                  ))}
                </Row>
              </Col>

              <Col sm={{ span: 4, offset: 0 }} />
              <Col sm={{ span: 8, offset: 0 }}>
                <Button
                  type="primary"
                  className="mt-4"
                  onClick={handleGenerateSlot}
                  disabled={!props.isEdit}
                >
                  {L("CREATE_HANDOVER_TIME")}
                </Button>
              </Col>
              <Col sm={{ span: 24, offset: 0 }} className="flex column gap-4">
                {handoverWeekday.map((item, index) => {
                  if (
                    !timeSlots
                      .map((i) => i.dayOfWeek)
                      .includes(item.numNextValidDate)
                  )
                    return
                  return (
                    <div key={index}>
                      <Row gutter={[8, 16]}>
                        <Col sm={{ span: 2 }}>{L(item.label)}</Col>
                        <Col sm={{ span: 22 }} className="flex wrap gap-2-4">
                          {timeSlots.map((timeSlot, index) => {
                            if (timeSlot.dayOfWeek === item.numNextValidDate) {
                              const startTime = dayjs(
                                timeSlot.startTime,
                                "HH:mm"
                              )
                              const endTime = dayjs(timeSlot.endTime, "HH:mm")
                              return (
                                <div
                                  style={{ minWidth: 200 }}
                                  className="flex gap-2 "
                                >
                                  <TimePicker
                                    value={startTime}
                                    format={timeFormat}
                                    disabled={!props.isEdit}
                                    onChange={(time) => {
                                      const newSlot = {
                                        ...timeSlot,
                                        startTime: time?.format(timeFormat),
                                      }
                                      const newTimeSlots = [...timeSlots]
                                      newTimeSlots.splice(index, 1, newSlot)
                                      setTimeSlots(newTimeSlots)
                                    }}
                                    className="flex-1"
                                    minuteStep={30}
                                  />
                                  <TimePicker
                                    value={endTime}
                                    format={timeFormat}
                                    disabled={!props.isEdit}
                                    className="flex-1"
                                    onChange={(time) => {
                                      const newSlot = {
                                        ...timeSlot,
                                        endTime: time?.format(timeFormat),
                                      }
                                      const newTimeSlots = [...timeSlots]
                                      newTimeSlots.splice(index, 1, newSlot)
                                      setTimeSlots(newTimeSlots)
                                    }}
                                    minuteStep={30}
                                  />
                                  <Button
                                    type="text"
                                    icon={<DeleteOutlined />}
                                    disabled={!props.isEdit}
                                    onClick={() => {
                                      const newTimeSlots = [...timeSlots]
                                      newTimeSlots.splice(index, 1)
                                      setTimeSlots(newTimeSlots)
                                    }}
                                  />
                                </div>
                              )
                            } else return
                          })}
                        </Col>
                      </Row>
                    </div>
                  )
                })}
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.product)}</strong>}
            key={panelKeys.product}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("HANDOVER_PROJECT")}
                  name="projectId"
                  options={listProject}
                  disabled={!props.isEdit}
                  onChange={() => formRef.setFieldsValue({ towerId: null })}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <Form.Item shouldUpdate {...formVerticalLayout}>
                  {() => (
                    <FormSelect
                      label={L("HANDOVER_BUILDING")}
                      {...formHorizontalLayout}
                      name="towerId"
                      disabled={!props.isEdit}
                      options={listTower.filter(
                        (tower) =>
                          tower.projectId === formRef.getFieldValue("projectId")
                      )}
                    />
                  )}
                </Form.Item>
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormInput
                  disabled={!props.isEdit}
                  label={L("HANDOVER_FLOORS")}
                  name="floorName"
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormInput
                  disabled={!props.isEdit}
                  label={L("HANDOVER_UNIT")}
                  name="unitName"
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("HANDOVER_UNIT_STATUS")}
                  name="handoverStatus"
                  disabled={!props.isEdit}
                  options={unitHandoverStatusOption}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }} />
              <Col sm={{ span: 4, offset: 0 }} />
              <Col sm={{ span: 8, offset: 0 }}>
                <Button
                  onClick={getListUnitHandover}
                  type="primary"
                  disabled={!props.isEdit}
                >
                  {L("FINDING_UNIT")}
                </Button>
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item name="unitIds" {...formVerticalLayout}>
                  <UnitHandover
                    disabled={!props.isEdit}
                    towers={listUnitHandover}
                  />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(HandoverPlanDetailInfo)
