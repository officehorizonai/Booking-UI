import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"

import FormSelect from "@components/FormItem/FormSelect"
import FormNumber from "@components/FormItem/FormNumber"
import projectService from "@services/projects/projectService"
import UnitFloorTable from "./components/unitFloorTable"
import { getOptionsFromEnum, LegalStatusEnum } from "@lib/enum"
const { Panel } = Collapse
const { formHorizontalLayout, formHorizontalLayout24, formVerticalLayout } =
  AppConsts
const legalStatusOptions = getOptionsFromEnum(LegalStatusEnum)

interface ICustomerFormProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
}

const UnitInfoDetail = inject(Stores.AppDataStore)(
  observer((props: ICustomerFormProps) => {
    const [listProject, setListProject] = useState<any>([])
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([1])
    const formRef = props.formRef
    useEffect(() => {
      getProjects()
    }, [])
    useEffect(() => {
      if (props.visible) {
      }
    }, [props.visible])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const getProjects = async () => {
      const list = await projectService.getSimpleProject()
      const listProject = list.map((i) => {
        return { id: i.id, name: i.projectName }
      })

      setListProject(listProject)
    }

    const {
      appDataStore: { view, unitFacilities, unitTypes, unitStatus },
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
            header={<strong>{L("UNIT_DETAIL_PANEL_INFO")}</strong>}
            key={1}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_PROJECT")}
                  name="projectId"
                  rule={rules.unRequired}
                  options={listProject}
                  disabled
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("UNIT_DETAIL_BUILDING_CODE")}
                  rules={rules.unRequired}
                  name="buildingCode"
                  disabled
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("UNIT_DETAIL_UNIT_NAME")}
                  rules={rules.unRequired}
                  name="unitName"
                  disabled
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_UNIT_TYPE")}
                  name="unitTypeId"
                  rule={rules.unRequired}
                  options={unitTypes}
                  disabled
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_CONSTRUCTION_SIZE")}
                  name="constructionSize"
                  rule={rules.unRequired}
                  disabled
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_USABLE_SIZE")}
                  name="usableSize"
                  rule={rules.unRequired}
                  disabled
                />
              </Col>

              {/*  */}

              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_UNIT_VIEW")}
                  name="viewId"
                  options={view}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_UNIT_KITCHEN_VIEW")}
                  name="kitchenViewId"
                  options={view}
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_BED_ROOM")}
                  name="bedRoom"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_BATH_ROOM")}
                  name="bathRoom"
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_UNIT_STATUS")}
                  name="statusId"
                  rule={rules.unRequired}
                  options={unitStatus}
                  disabled
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_LEGAL_STATUS")}
                  name="legalStatus"
                  options={legalStatusOptions}
                  disabled={!props.isEdit}
                />
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            key={2}
            header={<strong>{L("UNIT_DETAIL_PANEL_MORE_INFO")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_BALCONY_SIZE")}
                  name="balconySize"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_LAUNDRY_SIZE")}
                  name="laundryArea"
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 24 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_FACILITY_IDS")}
                  name="unitFacilityIds"
                  options={unitFacilities}
                  selectProps={{ mode: "multiple" }}
                  disabled={!props.isEdit}
                  {...formHorizontalLayout24}
                />
              </Col>
            </Row>
          </Panel>
          <Panel
            forceRender
            key={"floor"}
            header={<strong>{L("UNIT_DETAIL_PANEL_UNIT_FLOOR")}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }}>
                <Form.Item name={"unitFloor"} {...formVerticalLayout}>
                  <UnitFloorTable disabled notAddRow />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(UnitInfoDetail)
