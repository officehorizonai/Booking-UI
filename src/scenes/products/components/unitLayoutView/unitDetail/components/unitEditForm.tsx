import React, { useEffect } from "react"
import _ from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import UnitMasterStore from "@stores/master-data/unitMasterStore"
import { Card, Col, Form, Row } from "antd"
import ImageUpload from "@components/FileUpload/ImageUpload"
import AppConsts, { fileTypeGroup } from "@lib/appconst"
import { validateMessages } from "@lib/validation"
import FormInput from "@components/FormItem/FormInput"
import { L } from "@lib/abpUtility"
import rules from "@utils/validation"
import FormCheckbox from "@components/FormItem/FormCheckbox"
import FormSelect from "@components/FormItem/FormSelect"
import FormNumber from "@components/FormItem/FormNumber"
import AppDataStore from "@stores/appDataStore"
import { getOptionsFromEnum, LegalStatusEnum, OwnerShipStatus } from "@lib/enum"
const { formVerticalLayout, yesNoValue } = AppConsts
type IProps = {
  unitId: any
  unitMasterStore: UnitMasterStore
  appDataStore: AppDataStore
  formRef?: any
  detailData?: any
  changeFile?: (files?) => void
}
const legalStatusOptions = getOptionsFromEnum(LegalStatusEnum, "LEGAL_STATUS")
const ownerShipOptions = getOptionsFromEnum(OwnerShipStatus, "OWNER_STATUS")
const UnitEditForm = inject(
  Stores.UnitMasterStore,
  Stores.AppDataStore
)(
  observer(
    ({
      unitMasterStore,
      unitId,
      formRef,
      detailData,
      changeFile,
      ...props
    }: IProps) => {
      useEffect(() => { props.appDataStore.getListUnitTypeChild() }, [])

      const {
        appDataStore: {
          view,
          unitFacilities,
          propertyTypes,
          unitTypes,
          unitTypeChilds,
        },
      } = props

      return (
        <div className="flex column gap-4">
          <Form
            layout="vertical"
            ref={formRef}
            validateMessages={validateMessages}
            {...formVerticalLayout}
          >
            <Card>
              <Row gutter={[8, 0]}>
                <Col span={24} style={{ marginBottom: 10 }}>
                  <ImageUpload
                    parentId={detailData?.uniqueId}
                    maxFile={5}
                    changeFile={changeFile}
                    acceptedFileTypes={fileTypeGroup.images}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_ID")}
                    name={"id"}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_TOWN_SHIP")}
                    name={["project", "township", "name"]}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>

                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_PROJECT")}
                    name={["project", "projectName"]}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_TOWER")}
                    name={["tower", "name"]}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>

                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_FLOOR")}
                    name={["floor"]}
                    rules={rules.unRequired}
                    disabled
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_PRODUCT_TYPE")}
                    name={"productTypeId"}
                    rule={rules.unRequired}
                    options={propertyTypes}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_UNIT_CODE")}
                    name={"fullUnitCode"}
                    rules={[...rules.required, ...rules.sortText]}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("UNIT_DETAIL_UNIT_NAME")}
                    name={"unitName"}
                    rules={[...rules.required, ...rules.sortText]}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_LAND_USE_FEE")}
                    name={"landUseFee"}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber label={L("UNIT_DETAIL_PRICE")} name={"price"} />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_PRICE_THUE_VAT")}
                    name={"thueVAT "}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_OWNER_SHIP_STATUS")}
                    name={"ownerShipStatus"}
                    options={ownerShipOptions}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_LEGAL_STATUS")}
                    name={"legalStatus"}
                    options={legalStatusOptions}
                  />
                </Col>

                <Col span={12}>
                  <FormCheckbox
                    label={L("UNIT_DETAIL_USED")}
                    name={"isUsing"}
                  />
                </Col>
                <Col span={12}>
                  <FormCheckbox
                    label={L("UNIT_DETAIL_ELIGIBLE_FOR_PINKBOOK")}
                    name={"eligibleForPinkBook"}
                  />
                </Col>
                <Col span={12}>
                  <FormCheckbox
                    label={L("UNIT_DETAIL_ELIGIBLE_FOR_HAS_LICENSE")}
                    name={"hasLicense"}
                  />
                </Col>
              </Row>
            </Card>
            <Card>
              <Row gutter={[8, 0]}>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_UNIT_TYPE")}
                    name={"unitTypeId"}
                    options={unitTypes}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_UNIT_SUB_TYPE")}
                    name={"subUnitTypeId"}
                    options={unitTypeChilds}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_BEDROOM")}
                    name={"bedRoom"}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_BATHROOM")}
                    name={"bathRoom"}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_WALL_AREA")}
                    name={"grossFloorArea"}
                  />
                </Col>

                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_NET_AREA")}
                    name={"usableSize"}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_DTKV")}
                    name={"dienTichKV"}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_CONSTRUCTION_AREA")}
                    name={"constructionSize"}
                  />
                </Col>
                <Col span={12}>
                  <FormNumber
                    label={L("UNIT_DETAIL_FLOOR_AREA")}
                    name={"totalFloorArea"}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_VIEW")}
                    name={"viewId"}
                    options={view}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_KITCHEN_VIEW")}
                    name={"kitchenViewId"}
                    options={view}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_BALCONY")}
                    name={"hasBalconyArea"}
                    options={yesNoValue}
                  />
                </Col>
                <Col span={12}>
                  <FormSelect
                    label={L("UNIT_DETAIL_LAUNDRY_AREA")}
                    name={"hasLaundryArea"}
                    options={yesNoValue}
                  />
                </Col>
                <Col span={24}>
                  <FormSelect
                    label={L("UNIT_DETAIL_UNIT_FACILITY")}
                    name={"unitFacilityIds"}
                    options={unitFacilities}
                    selectProps={{ mode: "multiple" }}
                  />
                </Col>
                <Col span={12}>
                  <FormInput
                    label={L("PROJECT_DETAIL_WEBSITE")}
                    name={"website"}
                    rules={[...rules.unRequired, ...rules.normalText]}
                  />
                </Col>
              </Row>
            </Card>{" "}
          </Form>
        </div>
      )
    }
  )
)
export default withRouter(UnitEditForm)
