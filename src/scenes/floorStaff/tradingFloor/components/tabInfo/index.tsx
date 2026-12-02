import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import FormSwitch from "@components/FormItem/FormSwitch"
import AddressInput2 from "@components/Inputs/AddressInput2"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import AppConsts, { fileTypeGroup, moduleNames } from "@lib/appconst"
import {
  getOptionsFromEnum,
  TradingFloorAgencyTypeEnum,
  TradingFloorSalutationEnum,
  TradingFloorScaleEnum,
} from "@lib/enum"
import { validateMessages } from "@lib/validation"

import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import rules from "@utils/validation"
import { Card, Col, Form, Row } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect } from "react"
import ImageUpload from "@components/FileUpload/ImageUpload"

interface IActivityProps {
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  detailData: any
  tradingFloorStore: TradingFloorStore
  onChangeFile: (files?) => void
}

const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

const TabInfo = inject(Stores.TradingFloorStore)(
  observer((props: IActivityProps) => {
    const getListEmployee = async () => {
      await props.tradingFloorStore.getListEmployee()
    }

    useEffect(() => {
      getListEmployee()
    }, [])

    return (
      <Card>

        <Form
          layout="horizontal"
          ref={props.formRef}
          validateMessages={validateMessages}
          {...formHorizontalLayout}
        >
          <Row gutter={[8, 8]}>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_NAME")}
                name="name"
                rules={[...rules.required, ...rules.normalTextX2]}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_BUSINESS_OWNER")}
                name="businessOwner"
                // options={props.tradingFloorStore.listEmployee}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_AGENT_ID")}
                name="agentId"
                rules={rules.required}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                label={L("TRADINGFLOOR_SALUTATION")}
                name="salutation"
                options={getOptionsFromEnum(TradingFloorSalutationEnum)}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_PHONE")}
                name="phone"
                rules={rules.phoneNumber}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_EMAIL")}
                name="email"
                rules={rules.emailAddress}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_WEBSITE")}
                name="website"
                rules={rules.normalText}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_FAX")}
                name="fax"
                rules={rules.sortText}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_TAX_CODE")}
                name="taxCode"
                rules={[...rules.required, ...rules.sortText]}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                label={L("TRADINGFLOOR_SCALE")}
                name="scale"
                options={getOptionsFromEnum(TradingFloorScaleEnum)}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormInput
                label={L("TRADINGFLOOR_GROUP")}
                name="group"
                rules={rules.sortText}
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <Form.Item label={L("TRADINGFLOOR_ADDRESS")} name="location">
                <AddressInput2
                  isCreate={!props.id ? true : false}
                  disabled={!props.isEdit}
                />
              </Form.Item>
            </Col>

            <Col sm={{ span: 12, offset: 0 }}>
              <FormSwitch
                label={L("CART_DETAIL_CART_IS_ACTIVE")}
                name="isActive"
                disabled={!props.isEdit}
              />
            </Col>
            <Col sm={{ span: 12, offset: 0 }}>
              <FormSelect
                label={L("TRADINGFLOOR_AGENCY_TYPE")}
                name="agencyType"
                options={getOptionsFromEnum(TradingFloorAgencyTypeEnum)}
                disabled={!props.isEdit}
              />
            </Col>

            <Col sm={{ span: 24, offset: 0 }}>
              <Form.Item
                label={L("TRADINGFLOOR_AVATAR")}
                {...formHorizontalLayout24}
              >
                <ImageUpload
                  moduleName={moduleNames.TRADINGFLOOR}
                  parentId={props.detailData?.uniqueId}
                  maxSize={5}
                  maxFile={1}
                  changeFile={props.onChangeFile}
                  acceptedFileTypes={fileTypeGroup.images}
                  disabled={!props.isEdit}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>
    )
  })
)

export default withRouter(TabInfo)
