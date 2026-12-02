import React, { useEffect, useState } from "react"

import { Col, Collapse, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"

import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import rules from "@utils/validation"
import FormNumber from "@components/FormItem/FormNumber"
import UnitFloorTable from "@scenes/productManagement/unit/components/tabInfo/components/unitFloorTable"
import { getOptionsFromEnum, UnitHandoverStatusEnum } from "@lib/enum"
import { useWatch } from "antd/es/form/Form"
const { Panel } = Collapse

const { formHorizontalLayout, formVerticalLayout } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
  changeFile: (files?) => void
}
const unitHandoverStatusOption = getOptionsFromEnum(UnitHandoverStatusEnum)

const ContactDetail = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const formRef = props.formRef
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([1])
    const projectId = useWatch("projectId", formRef)
    useEffect(() => { props.appDataStore.GetListUnitDesign() }, [])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const {
      appDataStore: {
        unitTypes,
        unitFacilities,
        unitDesigns,
        projects,
        towers,
      },
    } = props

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
            className="collapse-panel-cusstom"
            header={<strong>{L("UNIT_DETAIL_PANEL_INFO")}</strong>}
            key={1}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_PROJECT")}
                  name="projectId"
                  rule={rules.required}
                  onChange={() => {
                    formRef.setFieldsValue({
                      towerId: null,
                    })
                  }}
                  options={projects}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_TOWER")}
                  name="towerId"
                  rule={rules.required}
                  options={towers?.filter(
                    (item) => item.projectId === projectId
                  )}
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("UNIT_DETAIL_UNIT_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="unitName"
                  disabled={!props.isEdit}
                />
              </Col>
              {props?.id && (
                <Col sm={{ span: 12 }}>
                  <FormInput
                    label={L("TOWNSHIP_DETAIL_SAP_CODE")}
                    name="maSAP"
                    disabled={true}
                  />
                </Col>
              )}
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_UNIT_TYPE")}
                  name="unitTypeId"
                  rule={rules.required}
                  options={unitTypes}
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_CONSTRUCTION_SIZE")}
                  name="constructionSize"
                  rule={rules.required}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormNumber
                  label={L("UNIT_DETAIL_USABLE_SIZE")}
                  name="usableSize"
                  rule={rules.required}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_FACILITY_IDS")}
                  name="unitFacilityIds"
                  options={unitFacilities}
                  selectProps={{ mode: "multiple" }}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_DESIGN_IDS")}
                  name="unitDesignIds"
                  options={unitDesigns}
                  selectProps={{ mode: "multiple" }}
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  label={L("UNIT_DETAIL_HANDOVER_STATUS")}
                  name="handoverStatus"
                  options={unitHandoverStatusOption}
                  disabled={!props.isEdit}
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
                  <UnitFloorTable disabled={!props.isEdit} />
                </Form.Item>
              </Col>
            </Row>
          </Panel>
        </Collapse>
      </Form>
    )
  })
)

export default withRouter(ContactDetail)
