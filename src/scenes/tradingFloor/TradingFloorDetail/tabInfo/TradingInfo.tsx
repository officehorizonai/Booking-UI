import React from "react"
import { observer } from "mobx-react"
import { AppComponentListBase } from "@components/AppComponentBase"
import withRouter from "@components/Layout/Router/withRouter"
import _ from "lodash"
import { Col, Form, Row } from "antd"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import FormSelect from "@components/FormItem/FormSelect"
import FormSwitch from "@components/FormItem/FormSwitch"
import UploadCRM from "@components/UploadCRM/UploadOneImageWithUniqueId"
import {
  getOptionsFromEnum,
  TradingFloorAgencyTypeEnum,
  TradingFloorSalutationEnum,
  TradingFloorScaleEnum,
} from "@lib/enum"
import AppConsts, { fileTypeGroup, moduleNames } from "@lib/appconst"
import AddressInput2 from "@components/Inputs/AddressInput2"
import FormInput from "@components/FormItem/FormInput"

type Props = {
  tradingFloorDetail: any
  employees: any[]
  isEdit: boolean
}

const { formHorizontalLayout24 } = AppConsts

@observer
class TradingInfo extends AppComponentListBase<Props> {
  render() {
    return (
      <>
        <Row gutter={[8, 8]}>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_NAME")}
              name="name"
              rules={rules.resetCode}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormSelect
              label={L("TRADINGFLOOR_BUSINESS_OWNER")}
              name="businessOwnerId"
              rule={rules.required}
              options={this.props.employees}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormSelect
              label={L("TRADINGFLOOR_SALUTATION")}
              name="salutation"
              rule={[...rules.required]}
              options={getOptionsFromEnum(TradingFloorSalutationEnum)}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_PHONE")}
              name="phone"
              rules={rules.phoneNumber}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_EMAIL")}
              name="email"
              rules={rules.emailAddress}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_WEBSITE")}
              name="website"
              rules={rules.website}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_FAX")}
              name="fax"
              rules={rules.sortText}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_TAX_CODE")}
              name="taxCode"
              rules={rules.sortText}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormSelect
              label={L("TRADINGFLOOR_SCALE")}
              name="scale"
              rule={rules.required}
              options={getOptionsFromEnum(TradingFloorScaleEnum)}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormInput
              label={L("TRADINGFLOOR_GROUP")}
              name="group"
              rules={rules.sortText}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <Form.Item
              label={L("TRADINGFLOOR_ADDRESS")}
              name="location"
              rules={rules.required}
            >
              <AddressInput2
                disabled={!this.props.isEdit}
                isCreate={!this.props.isEdit ? true : false}
              />
            </Form.Item>
          </Col>

          <Col sm={{ span: 12, offset: 0 }}>
            <FormSwitch
              label={L("CART_DETAIL_CART_IS_ACTIVE")}
              name="isActive"
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 12, offset: 0 }}>
            <FormSelect
              label={L("TRADINGFLOOR_AGENCY_TYPE")}
              name="agencyType"
              rule={rules.required}
              options={getOptionsFromEnum(TradingFloorAgencyTypeEnum)}
              disabled={!this.props.isEdit}
            />
          </Col>
          <Col sm={{ span: 24, offset: 0 }} {...formHorizontalLayout24}>
            <UploadCRM
              moduleName={moduleNames.TRADINGFLOOR}
              parentId={this.props.tradingFloorDetail?.uniqueId}
              maxSize={2}
              acceptedFileTypes={fileTypeGroup.images}
              disabled={!this.props.isEdit}
            />
          </Col>
        </Row>
      </>
    )
  }
}

export default withRouter(TradingInfo)
