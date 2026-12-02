import { TagsOutlined } from "@ant-design/icons"
import Lock from "@assets/icons/clock.svg"
import EndDate from "@assets/icons/endDate.svg"
import StartDate from "@assets/icons/startDate.svg"
import BookingImage from "@assets/images/BookingImage.png"
import ContractImage from "@assets/images/ContractImage.png"
import UnitImage from "@assets/images/UnitImage.png"
import AuditLog from "@components/AuditLog"
import CustomDrawer from "@components/Drawer/CustomDrawer"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import FormSwitch from "@components/FormItem/FormSwitch"
import withRouter from "@components/Layout/Router/withRouter"
import Countdown from "@components/TimeRemaining/CountdownCart"
import { isGranted, L, LMainMenu, LNotification } from "@lib/abpUtility"
import AppConsts, { appPermissions, ouType } from "@lib/appconst"
import {
  notifyWarning,
  renderDateTime,
  sanitizeHtml,
  useIsMobile,
} from "@lib/helper"
import { validateMessages } from "@lib/validation"
import FloorMapFilter from "@scenes/bookingManagement/floorMap/FloorMapFilter"
import salePolicyService from "@services/salePolicy/salePolicyService"
import AppDataStore from "@stores/appDataStore"
import CartStore from "@stores/cart/cartStore"
import LoanProgramStore from "@stores/loanProgram/loanProgramStore"
import SalePolicyStore from "@stores/salePolicy/salePolicyStore"
import SessionStore from "@stores/sessionStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Card, Col, Form, Modal, Row, Table, Tabs } from "antd"
import dayjs from "dayjs"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import CartEditMobile from "./moblieComponents/cartEditMobile"
import CartInfoMobile from "./moblieComponents/cartInfoMobile"
import TabAgencyMaster from "./tabAgencyMaster/TabAgencyMaster"
import TabCartConfiguration from "./tabConfiguration/TabCartConfiguration"
import TabDocumentCart from "./tabDocument/TabDocumentCart"
import ListProductInCart from "./tabProduct/TabProductInCart"
import TabUserByAgency from "./tabuserByAgency/TabUserByAgency"
const {
  formHorizontalLayout,
  formHorizontalLayout24,
  formVerticalLayout,
  align,
} = AppConsts

const tabKeys = {
  tabInfo: "CART_DETAI_TAB_INFO",
  tabProductList: "CART_DETAIL_TAB_PRODUCT_LIST",
  tabExchange: "CART_DETAIL_TAB_EXCHANGE",
  tabConfig: "CART_DETAIL_TAB_CONFIG",
  tabDocument: "CART_DETAIL_TAB_DOCUMENT",
  auditLog: "CART_DETAIL_TAB_AUDIT_LOG",
  floorMap: "CART_DETAIL_TAB_FLOOR_MAP",
  userByAgency: "CART_DETAIL_TAB_USER_BY_AGENCY",
}

export interface IProps {
  cartStore: CartStore
  sessionStore: SessionStore
  salePolicyStore: SalePolicyStore
  loanProgramStore: LoanProgramStore
  appDataStore: AppDataStore
  visible: boolean
  idDetail: any
  onCancel: () => void
}

const CartDetailDrawer = inject(
  Stores.CartStore,
  Stores.SessionStore,
  Stores.SalePolicyStore,
  Stores.LoanProgramStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [formRef] = Form.useForm()
    const [formRefConfig] = Form.useForm()
    const [isEdit, setIsEdit] = useState(false)
    const [tabActiveKey, setTabActiveKey] = useState(tabKeys.tabInfo)
    const [listSalePolicies, setListSalePolicies] = useState<any>(null)
    const [listDataSalePolicies, setListDataSalePolicies] = useState<any>(null)
    const isMobile = useIsMobile()

    const [modalTitle, setModalTitle] = useState("")
    const [modalContent, setModalContent] = useState<any>(null)
    const [modalVisible, setModalVisible] = useState(false)
    useEffect(() => {
      if (props.visible) {
        getOverView(props.idDetail)
        getDetail(props.idDetail)
        setIsEdit(false)
        getAuditLog()
      }
    }, [props.visible])

    const getListSalePolicies = async (projectId?: number) => {
      const result = await salePolicyService.getList({ projectId })

      setListSalePolicies(result)
    }

    const getAuditLog = async () => {
      if (props.idDetail) props.cartStore.getAuditLog(props.idDetail)
    }

    const getOverView = async (id) => {
      await props.cartStore.getOverview(id)
    }

    const getDetail = async (id) => {
      setTabActiveKey(tabKeys.tabInfo)
      if (id) {
        await props.cartStore.get(id)
        getListSalePolicies(props.cartStore.cartDetail?.projectId)

        setListDataSalePolicies(props.cartStore.cartDetail?.salesPolicies || [])
        formRef.setFieldsValue({
          ...props.cartStore.cartDetail,
        })
      } else {
        formRef.resetFields()
      }
    }

    const getConfigCart = async (id) => {
      await props.cartStore.getCartConfig(id)

      formRefConfig.setFieldsValue({
        ...props.cartStore.cartConfig,
      })
    }

    const changeTab = async (tabKey) => {
      setTabActiveKey(tabKey)
      if (tabKey === tabKeys.tabConfig) {
        getConfigCart(props.idDetail)
      }
    }

    const handleSave = async () => {
      switch (tabActiveKey) {
        case tabKeys.tabInfo:
          handleSaveInfo()
          break
        case tabKeys.tabConfig:
          handleSaveConfig()
          break
        default:
        // code block
      }
    }

    const handleSaveInfo = async () => {
      const values = await formRef.validateFields()
      if (props.idDetail) {
        await props.cartStore.update({
          ...values,
          id: props.idDetail,
        })
      } else {
        await props.cartStore.create({
          ...values,
        })
      }
      setIsEdit(false)
    }

    const handleSaveConfig = async () => {
      const values = await formRefConfig.validateFields()

      const startShowCart = values?.startShowCart
        ? dayjs(values.startShowCart)
        : null
      const endShowCart = values?.endShowCart ? dayjs(values.endShowCart) : null
      const startBooking = values?.startBooking
        ? dayjs(values.startBooking)
        : null
      const endBooking = values?.endBooking ? dayjs(values.endBooking) : null
      const startDisplayInfo = values?.startDisplayInfo
        ? dayjs(values.startDisplayInfo)
        : null
      const startDisplayPricing = values?.startDisplayPricing
        ? dayjs(values.startDisplayPricing)
        : null

      if (startBooking && startShowCart && endShowCart && endBooking) {
        //
        // block nếu endShowCart < startShowCart
        if (endShowCart.isBefore(startShowCart)) {
          return notifyWarning(
            LNotification("WARNING"),
            `${L("CART_DETAIL_END_SHOW_CART")} ${L("MUST_GREATER_THAN")} ${L(
              "CART_DETAIL_START_SHOW_CART"
            )}`
          )
        }
        // block nếu endBooking < startBooking
        if (endBooking.isBefore(startBooking)) {
          return notifyWarning(
            LNotification("WARNING"),
            `${L("CART_DETAIL_END_BOOKING")} ${L("MUST_GREATER_THAN")} ${L(
              "CART_DETAIL_START_BOOKING"
            )}`
          )
        }
        // block nếu endBooking < startShowCart
        if (startBooking.isBefore(startShowCart)) {
          return notifyWarning(
            LNotification("WARNING"),
            `${L("CART_DETAIL_START_BOOKING")} ${L("MUST_GREATER_THAN")} ${L(
              "CART_DETAIL_START_SHOW_CART"
            )}`
          )
        }

        // block nếu endBooking < endShowCart
        if (endBooking.isAfter(endShowCart)) {
          return notifyWarning(
            LNotification("WARNING"),
            `${L("CART_DETAIL_END_BOOKING")} ${L("MUST_SMALLER_THAN")} ${L(
              "CART_DETAIL_END_SHOW_CART"
            )}`
          )
        }

        // block nếu startDisplayPricing < startShowCart  || startDisplayPricing < endShowCart
        if (
          startDisplayPricing &&
          (startDisplayPricing.isAfter(endShowCart) ||
            startDisplayPricing?.isBefore(startShowCart))
        ) {
          return notifyWarning(
            LNotification("WARNING"),
            `${L("CART_DETAIL_START_DISPLAY_PRICING")} ${L(
              "MUST_SMALLER_THAN"
            )} ${L("CART_DETAIL_END_SHOW_CART")} ${L("AND")}  ${L(
              "MUST_GREATER_THAN"
            )} ${L("CART_DETAIL_START_SHOW_CART")}`
          )
        }

        // block nếu startDisplayInfo < startShowCart  || startDisplayPricing < endShowCart
        if (
          startDisplayInfo &&
          (startDisplayInfo.isAfter(endShowCart) ||
            startDisplayInfo?.isBefore(startShowCart))
        ) {
          return notifyWarning(
            LNotification("WARNING"),
            `${L("CART_DETAIL_START_DISPLAY_INFO")} ${L(
              "MUST_SMALLER_THAN"
            )} ${L("CART_DETAIL_END_SHOW_CART")} ${L("AND")}  ${L(
              "MUST_GREATER_THAN"
            )} ${L("CART_DETAIL_START_SHOW_CART")}`
          )
        }
      }

      if (props.idDetail) {
        await props.cartStore.updateConfiguration({
          ...props.cartStore.cartConfig,
          ...values,
          isManagerCart: true,
          cartId: props.idDetail,
        })
      }
    }

    const getDataSalePolicy = (values) => {
      const listData = values.map((id) =>
        listSalePolicies.find((p) => p.id === id)
      )

      setListDataSalePolicies(listData)
    }

    const handleClose = () => {
      formRefConfig.resetFields()
      props.onCancel()
    }

    const handleItemClick = (item: any) => {
      setModalTitle(item?.label || item?.name)
      setModalContent(
        <div
          dangerouslySetInnerHTML={{
            __html: sanitizeHtml(item?.description) || L("NO_DESCRIPTION"),
          }}
        />
      )
      setModalVisible(true)
    }

    const columnPromotions = [
      {
        title: L("CART_DETAIL_SALES_POLICY_ID"),
        dataIndex: "id",
        key: "id",
        width: 50,
        render: (id) => <div className="py-1">{id}</div>,
      },
      {
        title: L("CART_DETAIL_SALES_POLICY_NAME"),
        dataIndex: "name",
        key: "name",
        width: 140,
        ellipsis: false,
        render: (name, item) => (
          <span onClick={() => handleItemClick(item)}>{name}</span>
        ),
      },
      {
        title: L("CART_DETAIL_PAYMENT_SCHEDULES"),
        dataIndex: "paymentSchedules",
        key: "paymentSchedules",
        align: align.left,
        width: 140,
        ellipsis: true,
        render: (paymentSchedules) =>
          paymentSchedules?.map((item) => (
            <div
              onClick={() => handleItemClick(item)}
              style={{
                marginBottom: 3,
                color: "#2F80ED",
                cursor: "pointer",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.textDecoration = "underline")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.textDecoration = "none")
              }
              key={`payment-${item?.id}`}
            >
              {item?.name}
            </div>
          )),
      },

      {
        title: L("CART_DETAIL_LOAN_PROGRAMS_NAME"),
        dataIndex: "promotions",
        key: "promotions",
        align: align.left,
        width: 150,
        ellipsis: true,
        render: (promotions) =>
          promotions?.map((item) => (
            <div
              onClick={() => handleItemClick(item)}
              style={{
                marginBottom: 3,

                cursor: "pointer",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.textDecoration = "underline")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.textDecoration = "none")
              }
              key={`payment-${item?.id}`}
            >
              <TagsOutlined style={{ color: "#961212" }} /> {item?.name} {" - "}{" "}
              {item?.remaining}/{item?.total}
            </div>
          )),
      },
      {
        title: L("CART_DETAIL_PROMOTION_NAME"),
        dataIndex: "loanPrograms",
        key: "loanPrograms",
        align: align.left,
        width: 150,
        ellipsis: true,
        render: (loanPrograms) =>
          loanPrograms?.map((item) => (
            <div
              onClick={() => handleItemClick(item)}
              style={{
                marginBottom: 3,
                color: "#2F80ED",
                cursor: "pointer",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.textDecoration = "underline")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.textDecoration = "none")
              }
              key={`payment-${item?.id}`}
            >
              {item?.name}
            </div>
          )),
      },

      {
        title: L("CART_DETAIL_PAYMENT_SCHEDULES_DURATION"),
        dataIndex: "fromDate",
        key: "fromDate",
        ellipsis: true,
        width: 100,
        align: align.left,
        render: (fromDate, item) => (
          <div>
            <span>{renderDateTime(fromDate)}</span> -{" "}
            <span style={{ color: "#F63057" }}>
              {renderDateTime(item?.toDate)}
            </span>
          </div>
        ),
      },
    ]

    const { isLoading, auditLogData } = props.cartStore
    const { currentLogin } = props.sessionStore
    const { projects } = props.appDataStore
    return (
      <>
        {
          <CustomDrawer
            title={L("CART_DETAIL")}
            visible={props.visible}
            onClose={handleClose}
            onCancelEdit={
              tabActiveKey === tabKeys.tabInfo && props.idDetail
                ? () => {
                  setIsEdit(false)
                }
                : undefined
            }
            isEdit={tabActiveKey === tabKeys.tabInfo ? isEdit : true}
            onEdit={
              props.idDetail && isGranted(appPermissions.cart.update)
                ? () => {
                  setIsEdit(true)
                }
                : undefined
            }
            onSave={
              isGranted(appPermissions.cart.update) &&
                (tabActiveKey === tabKeys.tabInfo ||
                  tabActiveKey === tabKeys.tabConfig)
                ? handleSave
                : undefined
            }
            updatePermission={isGranted(appPermissions.cart.update)}
            isLoading={isLoading}
          >
            {isMobile && isEdit ? (
              <CartEditMobile
                formRef={formRef}
                detailData={props.cartStore?.cartDetail}
              />
            ) : (
              <Tabs
                activeKey={tabActiveKey}
                onTabClick={changeTab}
                className={"h-100"}
              >
                {isMobile ? (
                  <Tabs.TabPane tab={L(tabKeys.tabInfo)} key={tabKeys.tabInfo}>
                    <CartInfoMobile detailData={props.cartStore?.cartDetail} />
                  </Tabs.TabPane>
                ) : (
                  <Tabs.TabPane tab={L(tabKeys.tabInfo)} key={tabKeys.tabInfo}>
                    <div className="d-flex justify-content-around w-100">
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          padding: "8px 16px",
                          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.2)",
                          borderRadius: "0px",
                          width: "30%",
                        }}
                      >
                        <Row>
                          <Col span={22} className=" align-items-center">
                            <div>{L("CART_TOTAL_COUNT_UNIT")}</div>
                            <div>
                              <span style={{ fontSize: 18, fontWeight: 600 }}>
                                {props.cartStore.cartOverview.totalUnits}
                              </span>
                            </div>
                          </Col>
                          <Col
                            span={2}
                            className="d-flex justify-content-center align-items-center"
                          >
                            <img src={UnitImage} width={40} />
                          </Col>
                        </Row>
                      </div>
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          padding: "8px 16px",
                          borderRadius: "0px",
                          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.2)",
                          width: "30%",
                        }}
                      >
                        <Row>
                          <Col span={22} className=" align-items-center">
                            <div>{L("CART_TOTAL_COUNT_BOOKING")}</div>
                            <div>
                              <span style={{ fontSize: 18, fontWeight: 600 }}>
                                {props.cartStore.cartOverview.totalaBookings}
                              </span>
                            </div>
                          </Col>
                          <Col
                            span={2}
                            className="d-flex justify-content-center align-items-center"
                          >
                            <img src={BookingImage} width={40} />
                          </Col>
                        </Row>
                      </div>
                      <div
                        style={{
                          backgroundColor: "#FFFFFF",
                          padding: "8px 16px",
                          borderRadius: "0px",
                          boxShadow: "0 4px 6px rgba(0, 0, 0, 0.2)",
                          width: "30%",
                        }}
                      >
                        <Row>
                          <Col span={22} className=" align-items-center">
                            <div>{L("CART_TOTAL_COUNT_CONTRACT")}</div>
                            <div>
                              <span style={{ fontSize: 18, fontWeight: 600 }}>
                                {props.cartStore.cartOverview.totalContracts}
                              </span>
                            </div>
                          </Col>
                          <Col
                            span={2}
                            className="d-flex justify-content-center align-items-center"
                          >
                            <img src={ContractImage} width={40} />
                          </Col>
                        </Row>
                      </div>
                    </div>

                    <Form
                      layout="horizontal"
                      form={formRef}
                      validateMessages={validateMessages}
                      {...formHorizontalLayout}
                    >
                      <Row gutter={[8, 8]}>
                        <Card>
                          <Row>
                            <Col sm={{ span: 24, offset: 0 }}>
                              <span
                                style={{
                                  fontSize: 15,
                                  color: "#961212",
                                  fontWeight: 600,
                                }}
                              >
                                {L("CART_DETAIL_INFO_CART")}
                              </span>
                            </Col>
                            <Col sm={{ span: 12, offset: 0 }}>
                              <FormInput
                                disabled={!isEdit}
                                label={L("CART_DETAIL_CART_CODE")}
                                name="code"
                                rules={rules.resetCode}
                              />
                            </Col>
                            <Col sm={{ span: 12, offset: 0 }}>
                              <FormInput
                                disabled={!isEdit}
                                label={L("CART_DETAIL_CART_NAME")}
                                name="name"
                                rules={[
                                  ...rules.normalTextX2,
                                  ...rules.required,
                                ]}
                              />
                            </Col>
                            <Col sm={{ span: 12, offset: 0 }}>
                              <FormSelect
                                disabled={!isEdit}
                                label={L("CART_DETAIL_CART_PROJECT")}
                                name="projectId"
                                rule={[...rules.required]}
                                options={projects}
                                onChange={getListSalePolicies}
                              />
                            </Col>
                            <Col sm={{ span: 12, offset: 0 }}></Col>
                            <Col sm={{ span: 12, offset: 0 }}>
                              <FormSwitch
                                disabled={!isEdit}
                                label={L("CART_DETAIL_CART_IS_ACTIVE")}
                                name="isActive"
                              />
                            </Col>
                            <Col sm={{ span: 24, offset: 0 }}>
                              <span
                                style={{
                                  fontSize: 15,
                                  color: "#961212",
                                  fontWeight: 600,
                                }}
                              >
                                {L("CART_DETAIL_INFO_TIME_CART")}
                              </span>
                            </Col>
                            <Col sm={{ span: 12, offset: 0 }}>
                              <Row gutter={[4, 0]}>
                                <Col
                                  span={8}
                                  className="d-flex align-items-center justify-content-end"
                                >
                                  {L("CART_DETAIL_TIME_CART")}:{" "}
                                </Col>
                                <Col
                                  span={8}
                                  className="d-flex align-items-center"
                                >
                                  <img
                                    className="ml-2"
                                    style={{ width: 25 }}
                                    src={StartDate}
                                  />{" "}
                                  {renderDateTime(
                                    props.cartStore?.cartDetail?.startShowCart
                                  )}
                                </Col>
                                <Col
                                  span={8}
                                  className="d-flex align-items-center"
                                >
                                  <img
                                    className="ml-2"
                                    style={{ width: 25 }}
                                    src={EndDate}
                                  />{" "}
                                  {renderDateTime(
                                    props.cartStore?.cartDetail?.endShowCart
                                  )}
                                </Col>
                                <Col
                                  span={8}
                                  className="d-flex align-items-center justify-content-end"
                                >
                                  {L("CART_DETAIL_TIME_BOOKING")}:{" "}
                                </Col>
                                <Col
                                  span={8}
                                  className="d-flex align-items-center"
                                >
                                  <img
                                    className="ml-2"
                                    style={{ width: 25 }}
                                    src={StartDate}
                                  />{" "}
                                  {renderDateTime(
                                    props.cartStore?.cartDetail?.startBooking
                                  )}
                                </Col>
                                <Col
                                  span={8}
                                  className="d-flex align-items-center"
                                >
                                  <img
                                    className="ml-2"
                                    style={{ width: 25 }}
                                    src={EndDate}
                                  />{" "}
                                  {renderDateTime(
                                    props.cartStore?.cartDetail?.endBooking
                                  )}
                                </Col>
                              </Row>
                            </Col>
                            <Col sm={{ span: 12, offset: 0 }}>
                              <Row gutter={[4, 0]}>
                                <Col
                                  span={24}
                                  className="d-flex align-items-center"
                                >
                                  {L("CART_DETAIL_TIME_DURATION")}:{" "}
                                  <img className="ml-2" src={Lock} />{" "}
                                  <Countdown
                                    endDate={
                                      props.cartStore?.cartDetail?.endShowCart
                                    }
                                    startDate={
                                      props.cartStore?.cartDetail?.startShowCart
                                    }
                                  />
                                </Col>
                                <Col
                                  span={24}
                                  className="d-flex align-items-center"
                                >
                                  {L("CART_DETAIL_TIME_DURATION")}:
                                  <img className="ml-2" src={Lock} />{" "}
                                  <Countdown
                                    endDate={
                                      props.cartStore?.cartDetail?.endBooking
                                    }
                                    startDate={
                                      props.cartStore?.cartDetail?.startBooking
                                    }
                                  />
                                </Col>
                              </Row>
                            </Col>
                          </Row>
                        </Card>
                        {currentLogin.user?.ouCode === ouType.STAFF && (
                          <Col sm={{ span: 24, offset: 0 }}>
                            <TabAgencyMaster
                              isCommonCart={
                                props.cartStore.cartDetail?.isCommonCart
                              }
                              isEdit={isEdit}
                              cartId={props.idDetail}
                              tabActiveKey={tabActiveKey}
                            />
                          </Col>
                        )}

                        <Col sm={{ span: 24, offset: 0 }}>
                          <Card>
                            <FormSelect
                              options={listSalePolicies?.map((item) => ({
                                label: item.name,
                                value: item.id,
                              }))}
                              disabled={!isEdit}
                              label={L("CART_DETAIL_SALE_POLICY")}
                              name="salesPolicyIds"
                              selectProps={{ mode: "multiple" }}
                              onChange={(value) => getDataSalePolicy(value)}
                              // rule={[...rules.required]}
                              {...formHorizontalLayout24}
                            />
                            <span>
                              {L("CART_DETAIL_SALE_POLICY_LIST_DETAIL")}
                            </span>
                            <Table
                              size="middle"
                              className=" "
                              columns={columnPromotions}
                              pagination={false}
                              loading={isLoading}
                              dataSource={
                                listDataSalePolicies === undefined
                                  ? []
                                  : listDataSalePolicies
                              }
                              scroll={{
                                x: "max-content",
                                scrollToFirstRowOnChange: true,
                              }}
                            />
                          </Card>
                        </Col>
                      </Row>
                    </Form>

                    <Modal
                      title={modalTitle}
                      open={modalVisible}
                      style={{ top: 20 }}
                      onCancel={() => setModalVisible(false)}
                      footer={null}
                      className="modal-content"
                      width={600}
                    >
                      {modalContent}
                    </Modal>
                  </Tabs.TabPane>
                )}

                {isGranted(appPermissions.cart.viewListUnit) && (
                  <Tabs.TabPane
                    tab={LMainMenu(tabKeys.tabProductList)}
                    key={tabKeys.tabProductList}
                  >
                    <ListProductInCart
                      id={props.idDetail}
                      tabActiveKey={tabActiveKey}
                      isMobile={isMobile}
                    />
                  </Tabs.TabPane>
                )}

                {currentLogin.user?.ouCode === ouType.STAFF && (
                  <Tabs.TabPane
                    tab={LMainMenu(tabKeys.tabConfig)}
                    key={tabKeys.tabConfig}
                  >
                    <Form
                      layout={isMobile ? "vertical" : "horizontal"}
                      form={formRefConfig}
                      validateMessages={validateMessages}
                      {...(isMobile
                        ? formVerticalLayout
                        : formHorizontalLayout)}
                    >
                      <TabCartConfiguration
                        tabActiveKey={tabActiveKey}
                        tabKey={tabKeys.tabConfig}
                        projectId={props.cartStore.cartDetail?.projectId}
                        cartId={props.idDetail}
                        isDisplayUnitInfo={
                          props.cartStore?.cartConfig?.isDisplayUnitInfo
                        }
                        isDisplayUnitPrice={
                          props.cartStore?.cartConfig?.isDisplayUnitPrice
                        }
                        willShowOnLiving={
                          props.cartStore.cartConfig?.willShowOnLiving
                        }
                        approvalType={props.cartStore.cartConfig?.approvalType}
                        form={formRefConfig}
                        uniqueId={props.cartStore.cartConfig?.uniqueId}
                      />
                    </Form>
                  </Tabs.TabPane>
                )}

                <Tabs.TabPane
                  tab={L(tabKeys.tabDocument)}
                  key={tabKeys.tabDocument}
                >
                  <TabDocumentCart
                    cartUniqueId={props.cartStore.cartDetail?.uniqueId}
                    tabActiveKey={tabActiveKey}
                  />
                </Tabs.TabPane>
                {currentLogin.user?.ouCode === ouType.STAFF && (
                  <Tabs.TabPane
                    tab={L(tabKeys.userByAgency)}
                    key={tabKeys.userByAgency}
                  >
                    <TabUserByAgency
                      cartId={props.idDetail}
                      tabActive={tabActiveKey}
                      tabKey={tabKeys.userByAgency}
                    />
                  </Tabs.TabPane>
                )}
                {currentLogin.user?.ouCode === ouType.STAFF && (
                  <Tabs.TabPane
                    tab={L(tabKeys.auditLog)}
                    key={tabKeys.auditLog}
                  >
                    <Card>
                      <AuditLog dataTable={auditLogData} />
                    </Card>
                  </Tabs.TabPane>
                )}

                <Tabs.TabPane tab={L(tabKeys.floorMap)} key={tabKeys.floorMap}>
                  <Card>
                    <FloorMapFilter
                      fromModule="CART"
                      cartId={props.idDetail}
                      tabActive={tabActiveKey}
                      tabKey={tabKeys.floorMap}
                    />
                  </Card>
                </Tabs.TabPane>
              </Tabs>
            )}
          </CustomDrawer>
        }
      </>
    )
  })
)
export default withRouter(CartDetailDrawer)
