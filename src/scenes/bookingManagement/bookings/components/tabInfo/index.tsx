import React, { useState, useEffect, useRef } from "react"

import { Col, Form, Row, Collapse } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import TextArea from "antd/lib/input/TextArea"
import withRouter from "@components/Layout/Router/withRouter"

import _ from "lodash"
import PanelAgencyMaster from "./components/panelAgencyMaster"
import PanelCustomerCreate from "./components/panelCustomerCreate"
import PanelCustomerEdit from "./components/panelCustomerEdit"
import PanelUnitInfo from "./components/panelUnitInfo"
import rules from "@utils/validation"
import PanelBookingInfo from "./components/panelBookingInfo"
import { AccountTypeEnum } from "@lib/enum"
import BookingPolicy from "./components/bookingPolicy"
import QuotePreviewModal from "./components/bookingPolicy/components/QuotePreviewModal"
import { useIsMobile } from "@lib/helper"
import PanelReason from "./components/panelReason"
const { Panel } = Collapse
const { formHorizontalLayout, formVerticalLayout, formHorizontalLayout24 } =
  AppConsts

const panelKeys = {
  customerInfo: "BOOKING_DETAIL_PANEL_CUSTOMER_INFO",
  saleProgram: "BOOKING_DETAIL_PANEL_SALE_PROGRAM",
  bookingInfo: "BOOKING_DETAIL_PANEL_BOOKING_INFO",
  unitInfo: "BOOKING_DETAIL_PANEL_UNIT_INFO",
  agencyMaster: "BOOKING_DETAIL_PANEL_AGENCY_MASTER",
  note: "BOOKING_DETAIL_PANEL_NOTE",
  policy: "BOOKING_DETAIL_PANEL_POLICY",
}

interface IProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  isCreateInFloorMap?: boolean
  onClose: any
  visible: boolean
  detailData: any
  formErrorTrigger?: number
  userEditedRef?: React.MutableRefObject<boolean>

  sendIsDirty: (isDirty: boolean) => void
  onQuoteDataChange?: (data: {
    calcResult: any
    paymentSchedules: any[]
    applicablePromotions?: any[]
  }) => void
}

const BookingInfo = inject(Stores.AppDataStore)(
  observer(
    ({
      formRef,
      formErrorTrigger = 0,
      isCreateInFloorMap = false,
      ...props
    }: IProps) => {
      const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
        panelKeys.customerInfo,
        panelKeys.policy,
        panelKeys.agencyMaster,
        panelKeys.bookingInfo,
        panelKeys.unitInfo,
      ])

      // ── Quote modal state ─────────────────────────────────────
      const [quoteModalVisible, setQuoteModalVisible] = useState(false)
      const [quoteData, setQuoteData] = useState<{ calcResult: any; paymentSchedules: any[] }>({
        calcResult: null,
        paymentSchedules: [],
      })
      const selectedPromotions = Form.useWatch("promotions", formRef) || []
      const bookingDate = Form.useWatch("bookingDate", formRef)
      const fullUnitCode = Form.useWatch(["unit", "fullUnitCode"], formRef)
      const unitData = Form.useWatch("unit", formRef)
      // khi tạo mới, customer nằm trong createCustomers thay vì detailData.customers
      const formCreateCustomers = Form.useWatch("createCustomers", formRef) || []

      useEffect(() => {
        if (props.visible) {
          setActiveKeyCollapse([
            panelKeys.customerInfo,
            panelKeys.policy,
            panelKeys.agencyMaster,
            panelKeys.bookingInfo,
            panelKeys.unitInfo,
          ])
        }
      }, [props.visible])
      useEffect(() => {
        if (formErrorTrigger > 0) {
          setActiveKeyCollapse([
            panelKeys.customerInfo,
            panelKeys.policy,
            panelKeys.saleProgram,
            panelKeys.bookingInfo,
            panelKeys.unitInfo,
            panelKeys.agencyMaster,
            panelKeys.note,
          ])
        }
      }, [formErrorTrigger])

      const onCollapChange = (value) => {
        setActiveKeyCollapse(value)
      }

      const numCustomerCreate = Form.useWatch("createCustomers", formRef) || []
      const numCustomer = Form.useWatch("customers", formRef) || []

      const userInfo = JSON.parse(abp.utils.getCookieValue("userInfo"))
      const isAdminStaff = userInfo?.ouCode === AccountTypeEnum.STAFF
      const isMobile = useIsMobile()

      // Đánh dấu người dùng đã chủ động thay đổi giá trị form.
      // antd chỉ gọi onValuesChange khi user tương tác (KHÔNG gọi khi setFieldsValue),
      // nên đây là tín hiệu tin cậy để phân biệt "load detail" với "user chỉnh sửa".
      // BookingPolicy dùng ref này để chỉ chạy calculate sau khi user thay đổi.
      const localUserEditedRef = useRef(false)
      const userEditedRef = props.userEditedRef ?? localUserEditedRef

      return (
        <Form
          layout={`${isMobile ? "vertical" : "horizontal"}`}
          form={formRef}
          validateMessages={validateMessages}
          onValuesChange={() => {
            userEditedRef.current = true
            props.sendIsDirty(true)
          }}
          {...(isMobile ? formVerticalLayout : formHorizontalLayout)}
        >
          <Collapse
            bordered
            onChange={onCollapChange}
            activeKey={activeKeyCollapse}
          >
            {props.id && <PanelReason detailData={props.detailData} />}
            <Panel
              forceRender
              key={panelKeys.unitInfo}
              header={<strong>{L(panelKeys.unitInfo)}</strong>}
              className="collapse-panel-cusstom"
            >
              <PanelUnitInfo
                id={props.id}
                isCreateInFloorMap={isCreateInFloorMap}
                form={formRef}
                disable={!props.isEdit}
              />
            </Panel>


            <Panel
              forceRender
              key={panelKeys.bookingInfo}
              header={<strong>{L(panelKeys.bookingInfo)}</strong>}
              className="collapse-panel-cusstom"
            >
              {/* <PanelBookingInfoEdit disable={!props.isEdit} /> */}
              <PanelBookingInfo
                form={formRef}
                id={props.id}
                isAdminStaff={isAdminStaff}
                detailData={props.detailData}
                isCreateInFloorMap={isCreateInFloorMap}
                disable={!props.isEdit}
              />
            </Panel>

            {!props.id && (
              <Panel
                forceRender
                className="collapse-panel-cusstom"
                header={
                  <strong>
                    {L(panelKeys.customerInfo)} ({numCustomerCreate?.length})
                  </strong>
                }
                key={panelKeys.customerInfo}
              >
                <PanelCustomerCreate disable={!props.isEdit} />
              </Panel>
            )}

            {props.id && (
              <Panel
                forceRender
                className="collapse-panel-cusstom"
                header={
                  <strong>
                    {L(panelKeys.customerInfo)} ({numCustomer?.length})
                  </strong>
                }
                key={panelKeys.customerInfo}
              >
                <PanelCustomerEdit disable={!props.isEdit} form={formRef} detailData={props.detailData} />
              </Panel>
            )}
            <Panel
              forceRender
              key={panelKeys.policy}
              header={
                <div className={`flex ${isMobile ? "column" : "gap-2"} `}>
                  <strong>{L(panelKeys.policy)}</strong>
                  <span> {L("BOOKING_DETAIL_POLICY_TITLE_NOTE")}</span>
                </div>
              }
              className="collapse-panel-cusstom"
            >
              <BookingPolicy
                detailData={props.detailData}
                form={formRef}
                disabled={!props.isEdit}
                userEditedRef={userEditedRef}
                onOpenQuote={() => setQuoteModalVisible(true)}
                onQuoteDataChange={(data) => {
                  setQuoteData(data)
                  props.onQuoteDataChange?.(data)
                }}
              />
            </Panel>
            {/* <Panel
            forceRender
            className="collapse-panel-cusstom"
            header={<strong>{L(panelKeys.saleProgram)}</strong>}
            key={panelKeys.saleProgram}
          >
            <PanelSaleProgram disable={!props.isEdit} />
          </Panel> */}

            <Panel
              forceRender
              key={panelKeys.agencyMaster}
              header={<strong>{L(panelKeys.agencyMaster)}</strong>}
              className="collapse-panel-cusstom"
            >
              <PanelAgencyMaster
                form={formRef}
                disable={!props.isEdit || !isAdminStaff}
                id={props.id}
              />
            </Panel>


            <Panel
              forceRender
              key={panelKeys.note}
              header={<strong>{L(panelKeys.note)}</strong>}
              className="collapse-panel-cusstom"
            >
              <Row gutter={[8, 0]}>
                <Col sm={{ span: 24 }}>
                  <Form.Item
                    label={L("BOOKING_DETAIL_NOTE")}
                    {...formHorizontalLayout24}
                    name="description"
                    rules={rules.longText}
                  >
                    <TextArea disabled={!props.isEdit} />
                  </Form.Item>
                </Col>
              </Row>
            </Panel>
          </Collapse>

          {/* Quote preview modal — đặt ngoài Collapse để có thể trigger từ bất kỳ panel nào */}
          <QuotePreviewModal
            visible={quoteModalVisible}
            onCancel={() => setQuoteModalVisible(false)}
            detailData={props.detailData}
            formCreateCustomers={formCreateCustomers}
            isNew={!props.id}
            calcResult={quoteData.calcResult}
            paymentSchedules={quoteData.paymentSchedules}
            unitData={unitData}
            fullUnitCode={fullUnitCode}
            bookingDate={bookingDate}
            selectedPromotions={selectedPromotions}
          />
        </Form>
      )
    }
  )
)

export default withRouter(BookingInfo)
