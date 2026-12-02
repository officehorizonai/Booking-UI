import FormDatePicker from "@components/FormItem/FormDatePicker"
import FormNumber from "@components/FormItem/FormNumber"
import FormSelect from "@components/FormItem/FormSelect"
import NumberInputWithType from "@components/Inputs/NumberInput/numberInputWithType"
import withRouter from "@components/Layout/Router/withRouter"
import { L, isGranted } from "@lib/abpUtility"
import AppConsts, {
  appPermissions,
  dateTimeFormat,
  fileTypeGroup,
  moduleNames,
} from "@lib/appconst"
import {
  BookingApprovalTypeEnum,
  CartConfirmTimeTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Col, Collapse, Form, InputNumber, Radio, Row } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import NotifyConfiguration from "./components/notifyConfiguration"

import ImageUploadCartConfig from "@components/FileUpload/ImageUploadCartConfig"
import FormSwitchAddLabel from "@components/FormItem/FormSwitchAddLabel"
import NumberInput from "@components/Inputs/NumberInput"
import TagsInput from "@components/Inputs/TagsInput"
import { useIsMobile } from "@lib/helper"
import appDataService from "@services/appDataService"
import cartService from "@services/cart/cartService"
import CartStore from "@stores/cart/cartStore"

const {
  formHorizontalLayout,
  formHorizontalLayout24,
  formVerticalLayout,
  dataType,
} = AppConsts

const { Panel } = Collapse

type IProps = {
  tabActiveKey: string
  tabKey: string
  cartId: number
  projectId: number
  cartStore: CartStore
  approvalType: any
  form: any
  isDisplayUnitInfo: boolean
  isDisplayUnitPrice: boolean
  hasCountDown: boolean
  uniqueId?: string
  willShowOnLiving: boolean
}

const TabCartConfiguration = inject(Stores.CartStore)(
  observer((props: IProps) => {
    const [listUser, setListUser] = useState<any>([])
    const [listCartCommon, setListCartCommon] = useState<any>([])
    const [approvalType, setApprovalType] = useState(
      BookingApprovalTypeEnum.OneStep
    )

    const [isDisplayUnitInfo, setIsDisplayUnitInfo] = useState<boolean>(
      props.isDisplayUnitInfo
    )

    const [isDisplayUnitPrice, setIsDisplayUnitPrice] = useState<boolean>(
      props.isDisplayUnitPrice
    )

    const [allowHasCountDown, setAllowHasCountDown] = useState<boolean>(
      props.hasCountDown
    )

    const [willShowOnLiving, setWillShowOnLiving] = useState<boolean>(
      props.willShowOnLiving
    )
    const isMobile = useIsMobile()

    useEffect(() => {
      if (props.approvalType) {
        setApprovalType(props.approvalType)
      }
      setIsDisplayUnitInfo(props.isDisplayUnitInfo === true)
      setIsDisplayUnitPrice(props.isDisplayUnitPrice === true)
      setWillShowOnLiving(props.willShowOnLiving === true)
    }, [
      props.approvalType,
      props.isDisplayUnitInfo,
      props.isDisplayUnitPrice,
      props.willShowOnLiving,
    ])

    const getListCart = async () => {
      const reslistCartCommont = await cartService.getListForAdmin({
        isCommonCart: true,
      })
      setListCartCommon(reslistCartCommont)
    }

    useEffect(() => {
      if (props.tabActiveKey === props.tabKey) {
        getListCart()
        getUsers("")
      }
    }, [props.tabActiveKey, props.tabKey])

    useEffect(() => {
      if (props.approvalType) {
        setApprovalType(props.approvalType)
      }
    }, [props.approvalType])

    const onChangeTypeCart = (isCommonCart) => {
      if (!isCommonCart) {
        getListCart()
      }
      // setIsCartCommon(isCommonCart)
    }

    const getUsers = async (keyword) => {
      const users = await appDataService.getListEmployee({
        getStaff: true,
        keyword: keyword,
        isActive: true,
        projectId: props?.projectId,
      })
      const lsitUser = [...users]
      lsitUser.map((i) => {
        return { id: i.id, name: i.name }
      })
      setListUser(lsitUser)
    }

    return (
      <Collapse
        defaultActiveKey={[1, 2, 3, 4, 5, 6, 7, 8]}
        activeKey={isMobile ? [1, 2, 3, 4, 5, 6, 7, 8] : undefined}
        className={isMobile ? "collapse-detail-mobile" : "  "}
      >
        {/* General information */}
        <Panel
          showArrow={false}
          forceRender
          className={isMobile ? "" : "collapse-panel-cusstom"}
          header={
            <strong className="text-primary">
              {L("CART_DETAIL_CONFIG_CART")}
            </strong>
          }
          key={7}
        >
          <Row gutter={[8, isMobile ? 0 : 4]}>
            {/* <Col sm={{ span: 24, offset: 0 }}>
              <FormSwitchAddLabel
                label={L("CART_DETAIL_IS_MANAGER")}
                labelSwitch={L("CART_DETAIL_MANGER_CART")}
                name="isManagerCart"
                {...formHorizontalLayout24}
              />
            </Col> */}
            <Col sm={{ span: 24, offset: 0 }}>
              <FormSelect
                options={listUser}
                // rule={rules.required}
                selectProps={{
                  mode: "multiple",
                }}
                label={L("CART_DETAIL_CART_USER_MANAGERS")}
                name="cartUserManagerIds" //  Nhân viên quản lý giỏ hàng
                {...formHorizontalLayout24}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormDatePicker
                label={L("CART_DETAIL_START_SHOW_CART")}
                name="startShowCart"
                showTime
                rule={[{ required: true }]}
                dateTimeFormat={dateTimeFormat}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormDatePicker
                label={L("CART_DETAIL_END_SHOW_CART")}
                name="endShowCart"
                showTime
                rule={[{ required: true }]}
                dateTimeFormat={dateTimeFormat}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <Form.Item
                label={L("CART_DETAIL_IS_COMMON_CART")}
                className="mb-0"
                name="isCommonCart"
                rules={rules.required}
              >
                <Radio.Group
                  buttonStyle="solid"
                  onChange={(e) => onChangeTypeCart(e.target.value)}
                >
                  <Row gutter={[8, 8]} className="w-100">
                    <Col span={12}>
                      <Radio value={true}>
                        {L(isMobile ? "_COMMON" : "CART_DETAIL_COMMON_CART")}
                      </Radio>
                    </Col>
                    <Col span={12}>
                      <Radio value={false}>
                        {L(isMobile ? "_PRIVATE" : "CART_DETAIL_PRIVATE_CART")}
                      </Radio>
                    </Col>
                  </Row>
                </Radio.Group>
              </Form.Item>
            </Col>
            {/* {!isCartCommon && ( */}
            <Col xs={{ span: 12, offset: 0 }}>
              <FormSelect
                options={listCartCommon}
                label={L("CART_DETAIL_CART_RECEIVE_PRODUCT")}
                name="commonCartIdWillTakeProduct" //  Nhân viên quản lý giỏ hàng
              />
            </Col>
            {/* )} */}
            <Col xs={{ span: 12, offset: 0 }}>
              <Form.Item
                label={L("CART_DETAIL_IS_DISPLAY_UNIT_INFO")}
                className="mb-0"
                name="isDisplayUnitInfo"
                rules={rules.required}
              >
                <Radio.Group
                  buttonStyle="solid"
                  onChange={(e) => setIsDisplayUnitInfo(e.target.value)}
                >
                  <Row gutter={[8, 8]} className="w-100">
                    <Col span={12}>
                      <Radio value={true}>
                        {L(isMobile ? "_ON" : "CART_DETAIL_SHOW_UNIT_INFO")}
                      </Radio>
                    </Col>
                    <Col span={12}>
                      <Radio value={false}>
                        {L(
                          isMobile ? "_OFF" : "CART_DETAIL_NOT_SHOW_UNIT_INFO"
                        )}
                      </Radio>
                    </Col>
                  </Row>
                </Radio.Group>
              </Form.Item>
            </Col>
            {isDisplayUnitInfo ? (
              <Col xs={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  label={L("CART_DETAIL_START_DISPLAY_INFO")}
                  name="startDisplayInfo"
                  showTime
                  rule={[{ required: true }]}
                  dateTimeFormat={dateTimeFormat}
                />
              </Col>
            ) : (
              <Col xs={{ span: 12, offset: 0 }} />
            )}
            <Col xs={{ span: 12, offset: 0 }}>
              <Form.Item
                label={L("CART_DETAIL_IS_DISPLAY_UNIT_PRICE")}
                className="mb-0"
                name="isDisplayUnitPrice"
                rules={rules.required}
              >
                <Radio.Group
                  buttonStyle="solid"
                  onChange={(e) => setIsDisplayUnitPrice(e.target.value)}
                >
                  <Row gutter={[8, 8]} className="w-100">
                    <Col span={12}>
                      <Radio value={true}>
                        {L(isMobile ? "_ON" : "CART_DETAIL_SHOW_UNIT_PRICE")}
                      </Radio>
                    </Col>
                    <Col span={12}>
                      <Radio value={false}>
                        {L(
                          isMobile ? "_OFF" : "CART_DETAIL_NOT_SHOW_UNIT_PRICE"
                        )}
                      </Radio>
                    </Col>
                  </Row>
                </Radio.Group>
              </Form.Item>
            </Col>
            {isDisplayUnitPrice ? (
              <Col xs={{ span: 12, offset: 0 }}>
                <FormDatePicker
                  label={L("CART_DETAIL_START_DISPLAY_PRICING")}
                  name="startDisplayPricing"
                  showTime
                  rule={[{ required: true }]}
                  dateTimeFormat={dateTimeFormat}
                />
              </Col>
            ) : (
              <Col xs={{ span: 12, offset: 0 }} />
            )}
            {/* <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("CART_DETAIL_SHOW_COMMISSION_CART")}
                {...formHorizontalLayout24}
                className="mb-0"
                name="showCommission"
                rules={rules.required}
              >
                <Radio.Group buttonStyle="solid">
                  <Row gutter={[8, 8]} className="w-100">
                    <Col span={12}>
                      <Radio value={true}>
                        {L("CART_DETAIL_SHOW_COMMISSION")}
                      </Radio>
                    </Col>
                    <Col span={12}>
                      <Radio value={false}>
                        {L("CART_DETAIL_NOT_SHOW_COMMISSION")}
                      </Radio>
                    </Col>
                  </Row>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col sm={{ span: 24, offset: 0 }}>
              <FormSwitchAddLabel
                label={L("CART_DETAIL_APPLY_COMMISSION")}
                labelSwitch={L("CART_DETAIL_APPLY_COMMISSION_YES")}
                name="applyCommission"
                {...formHorizontalLayout24}
              />
            </Col> */}
            {/* <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("CART_DETAIL_APPLY_COMMISSION_TYPE")}
                {...formHorizontalLayout24}
                className="mb-0"
                name="commissionType"
                rules={rules.required}
              >
                <Radio.Group buttonStyle="solid">
                  <Row gutter={[8, 8]} className="w-100">
                    <Col span={12}>
                      <Radio value={CartComissionTypeEnum.ByCart}>
                        {L("CART_DETAIL_APPLY_COMMISSION_IN_CART")}
                      </Radio>
                    </Col>
                    <Col span={12}>
                      <Radio value={CartComissionTypeEnum.ByProduct}>
                        {L("CART_DETAIL_APPLY_COMMISSION_IN_PRODUCT")}
                      </Radio>
                    </Col>
                  </Row>
                </Radio.Group>
              </Form.Item>
            </Col> */}
            {isGranted(appPermissions.cart.NLLVSetting) && (
              <Col xs={{ span: 12, offset: 0 }}>
                <Form.Item
                  label={L("CART_DETAIL_IS_DISPLAY_APP")}
                  className="mb-0"
                  name="willShowOnLiving"
                  rules={rules.required}
                >
                  <Radio.Group
                    buttonStyle="solid"
                    onChange={(e) => setWillShowOnLiving(e.target.value)}
                  >
                    <Row gutter={[8, 8]} className="w-100">
                      <Col span={12}>
                        <Radio value={true}>
                          {L(isMobile ? "_ON" : "CART_DETAIL_SHOW_APP")}
                        </Radio>
                      </Col>
                      <Col span={12}>
                        <Radio value={false}>
                          {L(isMobile ? "_OFF" : "CART_DETAIL_NOT_SHOW_APP")}
                        </Radio>
                      </Col>
                    </Row>
                  </Radio.Group>
                </Form.Item>
              </Col>
            )}

            {willShowOnLiving && isGranted(appPermissions.cart.NLLVSetting) && (
              <Col xs={{ span: 12, offset: 0 }}>
                <Form.Item
                  label={L("CART_DETAIL_CART_MAX_CUSTOMERS_BOOK")}
                  name="limitBookingPerCustomer"
                >
                  <InputNumber min={1} className="full-width" />
                </Form.Item>
              </Col>
            )}
            {willShowOnLiving && (
              <Col xs={{ span: 12, offset: 0 }}>
                <Form.Item label={L("TRADINGFLOOR_AVATAR")}>
                  <ImageUploadCartConfig
                    moduleName={moduleNames.CARTAVATAR}
                    parentId={props?.uniqueId}
                    maxSize={25}
                    maxFile={1}
                    acceptedFileTypes={fileTypeGroup.images}
                  />
                </Form.Item>
              </Col>
            )}
            {willShowOnLiving && isGranted(appPermissions.cart.NLLVSetting) && (
              <Col sm={{ span: 12 }}>
                <FormSwitchAddLabel
                  name="isEnabledOtpOnLiving"
                  label={L("CART_DETAIL_CART_CUSTOMERS_BOOK_OTP")}
                />
              </Col>
            )}
          </Row>
        </Panel>
        {/* SETUP INIT BOOKING */}
        <Panel
          showArrow={false}
          forceRender
          className={isMobile ? "" : "collapse-panel-cusstom"}
          header={
            <strong className="text-primary">
              {L("CART_DETAIL_CART_AVATAR")}
            </strong>
          }
          key={1}
        >
          <Row gutter={[8, 8]}>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormDatePicker
                label={L("CART_DETAIL_START_BOOKING")}
                name="startBooking"
                showTime
                rule={[{ required: true }]}
                dateTimeFormat={dateTimeFormat}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormDatePicker
                label={L("CART_DETAIL_END_BOOKING")}
                name="endBooking"
                showTime
                rule={[{ required: true }]}
                dateTimeFormat={dateTimeFormat}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormNumber
                label={L("CART_DETAIL_CART_MAX_BOOKING_PER_UNIT")}
                name="maxEmpPerCart"
                min={0}
                rule={rules.required}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormNumber
                label={L("CART_DETAIL_CONCURRENT_BOOKING")}
                name="concurrentBooking"
                min={0}
                rule={rules.required}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormNumber
                label={L("CART_DETAIL_MAX_EMP_PER_CART")}
                name="maxBookingPerEmp"
                min={0}
                rule={rules.required}
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormNumber
                label={L("CART_DETAIL_BOOKING_FEE")}
                name="bookingFee"
                min={0}
                // rule={rules.required}
              />
            </Col>

            <Col xs={{ span: 12, offset: 0 }}>
              <FormSwitchAddLabel
                label={L("CUSTOMER_DETAIL_IS_AUTO_UNLOCKED")}
                name="isAutoUnlocked"
              />
            </Col>
            <Col xs={{ span: 12, offset: 0 }}>
              <FormNumber
                label={L("CUSTOMER_DETAIL_WILL_UNLOCK_IN_MINUTES")}
                name="willUnlockInMinutes"
                min={0}
              />
            </Col>
            <Col xs={{ span: 12 }}>
              <Form.Item
                label={L("CUSTOMER_DETAIL_ERROR_LIMIT")}
                name="violatedCount"
              >
                <NumberInput min={0} />
              </Form.Item>
            </Col>
          </Row>
        </Panel>
        {/*  SETUP LOGIC BOOKING */}
        <Panel
          showArrow={false}
          forceRender
          className={isMobile ? "" : "collapse-panel-cusstom"}
          header={
            <strong className="text-primary">
              {L("CART_DETAIL_SETUP_LOGIC_BOOKING")}
            </strong>
          }
          key={2}
        >
          <Row gutter={[8, 8]}>
            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("CART_DETAIL_APPROVAL_TYPE")}
                {...formHorizontalLayout24}
                className="mb-0"
                name="approvalType"
                rules={rules.required}
              >
                <Radio.Group
                  buttonStyle="solid"
                  onChange={(e) => setApprovalType(e.target.value)}
                >
                  <Row gutter={[8, 8]} className="w-100">
                    <Col span={12}>
                      <Radio
                        value={BookingApprovalTypeEnum.TwoStep}
                        className="text-size-12"
                      >
                        {L("CART_DETAIL_APPROVAL_TYPE_TWO_STEP")}
                      </Radio>
                    </Col>
                    <Col span={12}>
                      <Radio
                        value={BookingApprovalTypeEnum.OneStep}
                        className="text-size-12"
                      >
                        {L("CART_DETAIL_APPROVAL_TYPE_ONE_STEP")}
                      </Radio>
                    </Col>
                  </Row>
                </Radio.Group>
              </Form.Item>
            </Col>
            <Col sm={{ span: 12, offset: 0 }}></Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSwitchAddLabel
                label={L("CUSTOMER_DETAIL_IS_COUNT_DOWN")}
                name="hasCountDown"
                onChange={(checked) => {
                  setAllowHasCountDown(checked)
                }}
              />
            </Col>

            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_SUBMIT_PURCHASE_UNC")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        disabled={
                          approvalType === BookingApprovalTypeEnum.OneStep
                        }
                        min={0}
                        value={{
                          number: getFieldValue("submitPurchaseUNC"),
                          type: getFieldValue("submitPurchaseUNCTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            submitPurchaseUNC: number,
                            submitPurchaseUNCTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
                      />
                    </Form.Item>
                    <Form.Item
                      name="submitPurchaseUNC"
                      noStyle
                      label={L("CART_DETAIL_SUBMIT_PURCHASE_UNC")}
                      rules={
                        approvalType === BookingApprovalTypeEnum.OneStep
                          ? rules.unRequired
                          : rules.required
                      }
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="submitPurchaseUNCTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>
            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_SUBMIT_DEPOSIT_UNC")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        disabled={!allowHasCountDown}
                        min={0}
                        value={{
                          number: getFieldValue("submitDepositUNC"),
                          type: getFieldValue("submitDepositUNCTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            submitDepositUNC: number,
                            submitDepositUNCTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
                      />
                    </Form.Item>
                    <Form.Item
                      label={L("CART_DETAIL_SUBMIT_DEPOSIT_UNC")}
                      name="submitDepositUNC"
                      rules={rules.required}
                      noStyle
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="submitDepositUNCTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>
            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_SUBMIT_DEPOSIT_SLIP")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        min={0}
                        value={{
                          number: getFieldValue("submitDepositSlip"),
                          type: getFieldValue("submitDepositSlipTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            submitDepositSlip: number,
                            submitDepositSlipTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
                      />
                    </Form.Item>
                    <Form.Item
                      label={L("CART_DETAIL_SUBMIT_DEPOSIT_SLIP")}
                      name="submitDepositSlip"
                      rules={rules.required}
                      noStyle
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="submitDepositSlipTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>

            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_APPROVE_PURCHASE")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        disabled={
                          approvalType === BookingApprovalTypeEnum.OneStep
                        }
                        min={0}
                        value={{
                          number: getFieldValue("approvePurchaseUNC"),
                          type: getFieldValue("approvePurchaseUNCTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            approvePurchaseUNC: number,
                            approvePurchaseUNCTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
                      />
                    </Form.Item>
                    <Form.Item
                      name="approvePurchaseUNC"
                      noStyle
                      label={L("CART_DETAIL_APPROVE_PURCHASE")}
                      rules={
                        approvalType === BookingApprovalTypeEnum.OneStep
                          ? rules.unRequired
                          : rules.required
                      }
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="approvePurchaseUNCTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>
            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_APPROVE_DEPOSIT")}
                      {...formHorizontalLayout}
                      rules={rules.required}
                    >
                      <NumberInputWithType
                        min={0}
                        value={{
                          number: getFieldValue("approveDepositUNC"),
                          type: getFieldValue("approveDepositUNCTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            approveDepositUNC: number,
                            approveDepositUNCTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
                      />
                    </Form.Item>
                    <Form.Item
                      name="approveDepositUNC"
                      noStyle
                      label={L("CART_DETAIL_APPROVE_DEPOSIT")}
                      rules={rules.required}
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="approveDepositUNCTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>
            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_APPROVE_DEPOSIT_SLIP")}
                      {...formHorizontalLayout}
                      rules={rules.required}
                    >
                      <NumberInputWithType
                        min={0}
                        value={{
                          number: getFieldValue("approveDepositSlip"),
                          type: getFieldValue("approveDepositSlipTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            approveDepositSlip: number,
                            approveDepositSlipTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum(CartConfirmTimeTypeEnum)}
                      />
                    </Form.Item>
                    <Form.Item
                      name="approveDepositSlip"
                      noStyle
                      label={L("CART_DETAIL_APPROVE_DEPOSIT_SLIP")}
                      rules={rules.required}
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="approveDepositSlipTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>

            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item shouldUpdate {...formVerticalLayout} className="mb-0">
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_REMIND_PURCHASE")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        disabled={
                          approvalType === BookingApprovalTypeEnum.OneStep
                        }
                        min={0}
                        value={{
                          number: getFieldValue("remindPurchaseUNC"),
                          type: getFieldValue("remindPurchaseUNCTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            remindPurchaseUNC: number,
                            remindPurchaseUNCTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum({
                          MINUTE: 0,
                        })}
                      />
                    </Form.Item>
                    <Form.Item
                      name="remindPurchaseUNC"
                      noStyle
                      label={L("CART_DETAIL_REMIND_PURCHASE")}
                      rules={
                        approvalType === BookingApprovalTypeEnum.OneStep
                          ? [...rules.unRequired]
                          : [...rules.required]
                      }
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="remindPurchaseUNCTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>
            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item
                shouldUpdate
                {...formVerticalLayout}
                className="mb-0"
                rules={rules.required}
              >
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_REMIND_DEPOSIT")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        min={0}
                        value={{
                          number: getFieldValue("remindDepositUNC"),
                          type: getFieldValue("remindDepositUNCTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            remindDepositUNC: number,
                            remindDepositUNCTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum({
                          MINUTE: 0,
                        })}
                      />
                    </Form.Item>
                    <Form.Item
                      name="remindDepositUNC"
                      noStyle
                      rules={[...rules.required]}
                      label={L("CART_DETAIL_REMIND_DEPOSIT")}
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="remindDepositUNCTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>
            <Col sm={{ span: 8, offset: 0 }} xs={{ span: 12 }}>
              <Form.Item
                shouldUpdate
                {...formVerticalLayout}
                className="mb-0"
                rules={rules.required}
              >
                {({ setFieldsValue, getFieldValue }) => (
                  <>
                    <Form.Item
                      label={L("CART_DETAIL_REMIND_DEPOSIT")}
                      {...formHorizontalLayout}
                    >
                      <NumberInputWithType
                        min={0}
                        value={{
                          number: getFieldValue("remindDepositSlip"),
                          type: getFieldValue("remindDepositSlipTimeType"),
                        }}
                        onChange={({ number, type }) => {
                          setFieldsValue({
                            remindDepositSlip: number,
                            remindDepositSlipTimeType: type,
                          })
                        }}
                        options={getOptionsFromEnum({
                          MINUTE: 0,
                        })}
                      />
                    </Form.Item>
                    <Form.Item
                      name="remindDepositSlip"
                      noStyle
                      rules={[...rules.required]}
                      label={L("CART_DETAIL_REMIND_DEPOSIT")}
                    >
                      <input type="hidden" />
                    </Form.Item>
                    <Form.Item name="remindDepositSlipTimeType" noStyle>
                      <input type="hidden" />
                    </Form.Item>
                  </>
                )}
              </Form.Item>
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                options={listUser}
                // rule={rules.required}
                selectProps={{
                  mode: "multiple",
                }}
                label={L("CART_DETAIL_NOTIFICATION_USER_MANAGERS")}
                name="notificationUserIds" //  Nhân viên quản lý giỏ hàng
                {...formVerticalLayout}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item
                name="notificationEmails"
                label={L("CART_DETAIL_NOTIFICATION_EMAILS")}
                {...formVerticalLayout}
              >
                <TagsInput type={dataType.email} />
              </Form.Item>
            </Col>
          </Row>
        </Panel>

        {/* Quota for foreigners */}
        {/* <Panel
          showArrow={false}
          forceRender
          className="collapse-panel-cusstom"
          header={
            <strong className="text-primary">
              {L("CART_DETAIL_QUOTA_FOR_FOREIGNERS")}
            </strong>
          }
          key={6}
        >
          <Form.Item name="cartQuotaForForeigners" {...formVerticalLayout}>
            <QuotaForForeignersTable />
          </Form.Item>
        </Panel> */}

        {/* Notification configuration */}
        <Panel
          showArrow={false}
          forceRender
          className={isMobile ? "" : "collapse-panel-cusstom"}
          header={
            <strong className="text-primary">
              {L("CART_DETAIL_NOTIFICATION_CONFIG")}
            </strong>
          }
          key={5}
        >
          <NotifyConfiguration form={props.form} />
        </Panel>
      </Collapse>
    )
  })
)

export default withRouter(TabCartConfiguration)
