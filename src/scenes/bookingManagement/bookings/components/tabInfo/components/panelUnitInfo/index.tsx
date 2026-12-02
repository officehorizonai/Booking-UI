import React, { useEffect, useState } from "react"

import { Col, Row } from "antd"
import { L } from "@lib/abpUtility"
// import companyService from "@services/clientManagement/companyService";
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import FormInput from "@components/FormItem/FormInput"
import { getOptionsFromEnum, LegalStatusEnum } from "@lib/enum"
import FormSelect from "@components/FormItem/FormSelect"
import FormNumber from "@components/FormItem/FormNumber"
import { Form } from "antd"
import AppConsts from "@lib/appconst"
import _ from "lodash"
import { useWatch } from "antd/es/form/Form"
import unitService from "@services/projects/unitService"
import { useIsMobile } from "@lib/helper"

const legalStatusOptions = getOptionsFromEnum(LegalStatusEnum)

const { formHorizontalLayout24 } = AppConsts
interface IProps {
  appDataStore: AppDataStore
  disable: boolean
  form: any
  id: any

  isCreateInFloorMap?: boolean
}

const PanelUnitInfo = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const {
      appDataStore: { view, unitFacilities, unitTypes, unitStatus, towers },
    } = props
    const [listUnit, setListUnit] = useState<any>([])
    const cartId = useWatch("cartId", props.form)
    const unitId = useWatch("unitId", props.form)
    const isMobile = useIsMobile()

    useEffect(() => {
      if (unitId) {
        onSelectUnit(unitId)
      } else {
        props.form.setFieldsValue({ unit: undefined })
        getUnits()
      }
    }, [unitId])
    useEffect(() => {
      getUnits()
    }, [cartId])

    const getUnits = async () => {
      if (cartId) {
        const res = await unitService.getListUnitForBooking({
          cartId: cartId,
        })
        const lsitUnit = [...res]?.map((i) => {
          return { ...i, id: i.id, name: i.unitName }
        })
        setListUnit(lsitUnit)
      } else {
        setListUnit([])
      }
    }

    const onSelectUnit = async (val) => {
      const unit = await unitService.get(val)
      //  listUnit?.find((item) => item.id === val)
      props.form?.setFieldsValue({ unit: { ...unit, towerName: unit?.tower?.name } })
    }

    return (
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 12 }}>
          <FormInput
            label={L("UNIT_DETAIL_PROJECT")}
            name={["unit", "project", "projectName"]}
            disabled
          />
        </Col>

        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("UNIT_DETAIL_BUILDING_CODE")}
            name={["unit", "towerId"]}
            options={towers}
            disabled
          />
        </Col>
        <Col
          span={props.id ? 0 : isMobile ? 24 : 12}
        // style={{ visibility: props.id ? "hidden" : "visible" }}
        >
          <FormSelect
            label={L("CUSTOMER_DETAIL_UNIT_CODE")}
            name="unitId"
            options={listUnit}
            disabled={props.disable || props.isCreateInFloorMap || props.id}
          />
        </Col>
        <Col
          span={props.id ? (isMobile ? 24 : 12) : 0}

        // style={{ visibility: props.id ? "visible" : "hidden" }}
        >
          <FormInput
            label={L("CUSTOMER_DETAIL_UNIT_CODE")}
            name={["unit", "unitName"]}
            disabled
          />
        </Col>

        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("UNIT_DETAIL_UNIT_TYPE")}
            name={["unit", "unitTypeId"]}
            options={unitTypes}
            disabled
          />
        </Col>

        <Col sm={{ span: 12 }}>
          <FormNumber
            label={L("UNIT_DETAIL_USABLE_SIZE")}
            name={["unit", "usableSize"]}
            disabled
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormNumber
            label={L("UNIT_DETAIL_AREA_KV")}
            name={["unit", "dienTichKV"]}
            disabled
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormNumber
            label={L("UNIT_DETAIL_CONSTRUCTION_SIZE")}
            name={["unit", "constructionSize"]}
            disabled
          />
        </Col>
        {/*  */}

        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("UNIT_DETAIL_UNIT_VIEW")}
            name={["unit", "viewId"]}
            options={view}
            disabled
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("UNIT_DETAIL_UNIT_KITCHEN_VIEW")}
            name={["unit", "kitchenViewId"]}
            options={view}
            disabled
          />
        </Col>

        <Col sm={{ span: 12 }}>
          <FormNumber
            label={L("UNIT_DETAIL_BED_ROOM")}
            name={["unit", "bedRoom"]}
            disabled
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormNumber
            label={L("UNIT_DETAIL_BATH_ROOM")}
            name={["unit", "bathRoom"]}
            disabled
          />
        </Col>

        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("UNIT_DETAIL_UNIT_STATUS")}
            name={["unit", "statusId"]}
            options={unitStatus}
            disabled
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("UNIT_DETAIL_LEGAL_STATUS")}
            name={["unit", "legalStatus"]}
            options={legalStatusOptions}
            disabled
          />
        </Col>
        <Col sm={{ span: 24 }}>
          <FormSelect
            label={L("UNIT_DETAIL_FACILITY_IDS")}
            options={unitFacilities}
            name={["unit", "unitFacilityIds"]}
            selectProps={{ mode: "multiple" }}
            disabled
            {...formHorizontalLayout24}
          />
        </Col>
        {/* Hidden field để useWatch có thể theo dõi maSAP */}
        <Form.Item name={["unit", "maSAP"]} hidden>
          <input />
        </Form.Item>
        <Form.Item name={["unit", "fullUnitCode"]} hidden>
          <input />
        </Form.Item>
        <Form.Item name={["unit", "price"]} hidden>
          <input />
        </Form.Item>
        <Form.Item name={["unit", "towerName"]} hidden>
          <input />
        </Form.Item>
      </Row>
    )
  })
)

export default withRouter(PanelUnitInfo)
