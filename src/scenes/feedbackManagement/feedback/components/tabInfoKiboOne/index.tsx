import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse, Switch, InputNumber, Input } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts, { moduleIds } from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import TextArea from "antd/lib/input/TextArea"
import withRouter from "@components/Layout/Router/withRouter"

import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import _ from "lodash"
import FormSelect from "@components/FormItem/FormSelect"
import WorkflowStore from "@stores/workflow/workflowStore"
import staffService from "@services/member/staff/staffService"
import FormDatePicker from "@components/FormItem/FormDatePicker"
import unitService from "@services/projects/unitService"

const { Panel } = Collapse
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

const panelKeys = {
  inquiryInfo: "FEEDBACK_DETAIL_PANEL_FEEDBACK_INFO",
  customerInfo: "FEEDBACK_DETAIL_PANEL_CUSTOMER_INFO",
}
interface IProps {
  appDataStore: AppDataStore
  workflowStore: WorkflowStore
  workFlowId: any
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
}

const FeedbackDetail = inject(
  Stores.AppDataStore,
  Stores.WorkflowStore
)(
  observer((props: IProps) => {
    const [assigners, setAssigners] = useState<any>([])
    const [units, setUnits] = useState<any>([])

    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.customerInfo,
    ])
    const formRef = props.formRef
    useEffect(() => {
      if (props.visible) {
        Promise.all([
          props.workflowStore.getListWfStatus(null, moduleIds.feedback),
          props.workflowStore.getListWfPriority(moduleIds.feedback),
          props.workflowStore.getListWfTracker(moduleIds.feedback),
          props.workflowStore.getListWfRole(moduleIds.feedback),

          findEmployees(""),
          getUnits(""),
        ])
      }
    }, [props.visible])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    // customer api

    const findEmployees = async (keyword) => {
      const assigners = await staffService.filterWfAssigner({
        keyword,
      })
      setAssigners(assigners)
    }
    const getUnits = async (keyword) => {
      const res = await unitService.getAll({
        keyword,
      })
      const newUnit = res.items?.map((i) => {
        return { id: i.id, name: `${i.projectCode}-${i.unitName}` }
      })
      setUnits(newUnit)
    }
    const {
      workflowStore: { wfStatus, wfPriorities, wfTrackers, wfRoles },
    } = props

    return (
      <Form
        layout="horizontal"
        ref={formRef}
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
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.customerInfo)}</strong>}
            key={panelKeys.customerInfo}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_USER_NAME")}
                  name={"userId"}
                  options={assigners}
                  disabled={props.id || !props.isEdit}
                  rule={rules.required}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_UNIT")}
                  name={"unitId"}
                  disabled={props.id || !props.isEdit}
                  options={units}
                  rule={rules.required}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <Form.Item
                  label={L("FEEDBACK_SHOW_TO_RESIDENT_APP")}
                  name="isShowToResident"
                  initialValue={false}
                  valuePropName="checked"
                >
                  <Switch defaultChecked={false} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.inquiryInfo)}</strong>}
            key={panelKeys.inquiryInfo}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 0, offset: 0 }}>
                <Form.Item name={["workflow", "id"]} rules={rules.unRequired}>
                  <Input />
                </Form.Item>
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <FormInput
                  disabled={!props.isEdit}
                  {...formHorizontalLayout24}
                  label={L("FEEDBACK_DETAIL_TITLE")}
                  name={["workflow", "subject"]}
                  rules={rules.normalText}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_FEEDBACK_TYPE")}
                  disabled={!props.isEdit}
                  name={["workflow", "trackerId"]}
                  options={wfTrackers}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_PRIORITY")}
                  disabled={!props.isEdit}
                  name={["workflow", "priorityId"]}
                  options={wfPriorities}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_STATUS")}
                  disabled={!props.isEdit}
                  name={["workflow", "statusId"]}
                  options={wfStatus}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_ROLE")}
                  disabled={!props.isEdit}
                  name={["workflow", "roleId"]}
                  options={wfRoles}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_STAFF")}
                  selectProps={{ mode: "multiple" }}
                  disabled={!props.isEdit}
                  name={["workflow", "assignedIds"]}
                  options={assigners}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormSelect
                  label={L("FEEDBACK_DETAIL_WATCHER")}
                  selectProps={{ mode: "multiple" }}
                  disabled={!props.isEdit}
                  name={["workflow", "watcherIds"]}
                  options={assigners}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  label={L("FEEDBACK_DETAIL_START_DATE")}
                  disabled={!props.isEdit}
                  name={["workflow", "startDate"]}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  label={L("FEEDBACK_DETAIL_DUE_DATE")}
                  disabled={!props.isEdit}
                  name={["workflow", "dueDate"]}
                />
              </Col>

              <Col sm={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  label={L("FEEDBACK_DETAIL_CLOSE_DATE")}
                  disabled={!props.isEdit}
                  name={["workflow", "closedDate"]}
                />
              </Col>
              <Col sm={{ span: 12, offset: 0 }}>
                <Form.Item
                  name={["workflow", "estimatedHours"]}
                  label={L("FEEDBACK_DETAIL_ESTIMATED_HOUSE")}
                >
                  <InputNumber
                    className="full-width"
                    disabled={!props.isEdit}
                  />
                </Form.Item>
              </Col>
              <Col sm={{ span: 24, offset: 0 }}>
                <Form.Item
                  label={L("FEEDBACK_DETAIL_CONTENT")}
                  {...formHorizontalLayout24}
                  name={"solution"}
                >
                  <TextArea disabled={!props.isEdit} rows={3} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(FeedbackDetail)
