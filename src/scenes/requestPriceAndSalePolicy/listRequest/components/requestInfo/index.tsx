import React, { useEffect, useState } from "react"

import { Button, Col, Collapse, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
// import companyService from "@services/clientManagement/companyService";
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { ExcelIcon } from "@components/Icon"

import _ from "lodash"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormSwitch from "@components/FormItem/FormSwitch"
import TextArea from "antd/es/input/TextArea"
import NoticeOverview from "./components/noticeOverview"
import RequestPriceUnitTable from "./components/requestPriceUnitTable"
import AddUnitPopup from "./components/addUnitPopup"
import ImportUnitPopup from "./components/importUnitPopup"
import SalepolicyView from "./components/salepolicyView"
import PricingApprovalStore from "@stores/pricingApproval/pricingApprovalStore"
const { Panel } = Collapse

const { formHorizontalLayout24 } = AppConsts
interface IProps {
  pricingApprovalStore: PricingApprovalStore
  disable: boolean
  formRef: any
  salesPolicyId: any
  visible: boolean
}
const panelKeys = {
  info: "REQUEST_PRICE_DETAIL_PANEL_INFO",
  unit: "REQUEST_PRICE_DETAIL_PANEL_UNIT",
  salePolicy: "REQUEST_PRICE_DETAIL_PANEL_SALE_POLICY",
}
const RequestPriceInfo = inject(Stores.PricingApprovalStore)(
  observer(({ salesPolicyId, disable, formRef, visible, ...props }: IProps) => {
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.info,
      panelKeys.unit,
    ])
    const [addUnitModalVisible, setAddUnitModalVisible] =
      useState<boolean>(false)
    const [importUnitModalVisible, setImportUnitModalVisible] =
      useState<boolean>(false)
    const [listUnit, setListUnit] = useState<any[]>([])
    useEffect(() => {
      console.log(visible)
      if (!visible) {
        setListUnit([])
      }
    }, [visible])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const addUnits = async (units) => {
      setListUnit((prevList) => {
        const updatedList = [...prevList]
        units?.forEach((unit) => {
          const index = updatedList.findIndex((item) => item.id === unit.id)
          const newUnit = {
            ...unit,
            unitId: unit.id,
            gfaPricePerSquareMeter: unit.price / unit.constructionSize,
            nfaPricePerSquareMeter: unit.price / unit.usableSize,
          }

          if (index !== -1) {
            // Override the existing unit
            updatedList[index] = newUnit
          } else {
            // Add the new unit
            updatedList.push(newUnit)
          }
        })
        return updatedList
      })
    }
    const {
      pricingApprovalStore: { detailOverviewData },
    } = props
    return (
      <>
        <Form
          layout="horizontal"
          ref={formRef}
          validateMessages={validateMessages}
          {...formHorizontalLayout24}
        >
          <Collapse
            bordered
            onChange={onCollapChange}
            activeKey={activeKeyCollapse}
          >
            <Panel
              forceRender
              className="collapse-panel-cusstom"
              header={<strong>{L(panelKeys.info)}</strong>}
              key={panelKeys.info}
            >
              <Row gutter={[8, 0]}>
                <Col sm={{ span: 24 }}>
                  <FormInput
                    label={L("REQUEST_PRICE_DETAIL_BATCH_NAME")}
                    name="name"
                    rules={[...rules.required, ...rules.normalText]}
                    disabled={disable}
                  />
                </Col>

                <Col sm={{ span: 24 }}>
                  <Form.Item
                    label={L("REQUEST_PRICE_DETAIL_DESCRIPTION")}
                    name="description"
                    rules={rules.longText}
                    {...formHorizontalLayout24}
                  >
                    <TextArea rows={3} disabled={disable} />
                  </Form.Item>
                </Col>
                {salesPolicyId && (
                  <Col sm={{ span: 12 }}>
                    <FormSwitch
                      label={L("REQUEST_PRICE_DETAIL_ACTIVE")}
                      name="isActive"
                      disabled={disable}
                    />
                  </Col>
                )}
              </Row>
            </Panel>
            <Panel
              forceRender
              className="collapse-panel-cusstom"
              collapsible="icon"
              header={
                <div className="w-100 flex space-between">
                  <strong>{L(panelKeys.unit)}</strong>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => {
                        setAddUnitModalVisible(true)
                      }}
                      type="primary"
                    >
                      {L("BTN_ADD_PRODUCT")}
                    </Button>
                    <Button
                      onClick={() => {
                        setImportUnitModalVisible(true)
                      }}
                      icon={<ExcelIcon />}
                    >
                      {L("BTN_IMPORT_PRODUCT")}
                    </Button>
                  </div>
                </div>
              }
              key={panelKeys.unit}
            >
              <Row gutter={[8, 0]}>
                <Col sm={{ span: 24 }} className="mt-3 mb-3">
                  <NoticeOverview data={detailOverviewData} />
                </Col>

                <Col sm={{ span: 24 }}>
                  <Form.Item name="units" {...formHorizontalLayout24}>
                    <RequestPriceUnitTable initData={listUnit} />
                  </Form.Item>
                </Col>
              </Row>
            </Panel>
            <Panel
              forceRender
              className="collapse-panel-cusstom"
              header={<strong>{L(panelKeys.salePolicy)}</strong>}
              key={panelKeys.salePolicy}
            >
              <SalepolicyView
                salesPolicyId={salesPolicyId}
                disable={disable}
                formRef={formRef}
              />
            </Panel>
          </Collapse>
        </Form>

        <AddUnitPopup
          visible={addUnitModalVisible}
          onClose={() => {
            setAddUnitModalVisible(false)
          }}
          onOk={addUnits}
        />
        <ImportUnitPopup
          visible={importUnitModalVisible}
          onClose={() => {
            setImportUnitModalVisible(false)
          }}
          onOk={addUnits}
        />
      </>
    )
  })
)

export default withRouter(RequestPriceInfo)
