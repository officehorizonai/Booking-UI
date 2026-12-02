import React, { useState, useEffect } from "react"

import { Col, Form, Row, Collapse } from "antd"
import { L } from "@lib/abpUtility"
import { validateMessages } from "@lib/validation"
// import companyService from "@services/clientManagement/companyService";

import AppConsts from "@lib/appconst"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import TextArea from "antd/lib/input/TextArea"
import withRouter from "@components/Layout/Router/withRouter"

import FormDatePicker from "@components/FormItem/FormDatePicker"
import rules from "@utils/validation"
import FormInput from "@components/FormItem/FormInput"
import FormSelect from "@components/FormItem/FormSelect"
import cartService from "@services/cart/cartService"
import _ from "lodash"
import FormNumber from "@components/FormItem/FormNumber"

const { Panel } = Collapse
const { formHorizontalLayout, formHorizontalLayout24 } = AppConsts

interface ICustomerFormProps {
  appDataStore: AppDataStore
  id: any
  isEdit: boolean
  formRef: any
  onClose: any
  visible: boolean
  detailData: any
}
const panelKeys = {
  info: "SALE_EVENT_DETAIL_PANEL_INFO",
  description: "SALE_EVENT_DETAIL_PANEL_DESCRIPTION",
}
const ContactDetail = inject(Stores.AppDataStore)(
  observer((props: ICustomerFormProps) => {
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([
      panelKeys.info,
    ])
    const [listCart, setListCart] = useState<any>([])
    const [listAgencyMaster, setListAgencyMaster] = useState<any>([])

    const formRef = props.formRef

    useEffect(() => {
      getCarts("")
    }, [])
    useEffect(() => {
      if (props.visible) {
        setActiveKeyCollapse([panelKeys.info])
      }
    }, [props.visible])
    useEffect(() => {
      if (props.visible && props.detailData?.cartId) {
        getListAgencyMaster(props.detailData?.cartId)
      }
    }, [props.detailData])

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const getCarts = async (keyword) => {
      const res = await cartService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        keyword: keyword,
      })
      const listCart = [...res.items]?.map((i) => {
        return { ...i, value: i.id, label: i.code }
      })

      setListCart(listCart)
    }
    const handleSearchCarts = _.debounce((keyword) => {
      getCarts(keyword)
    }, 200)
    const changeCart = async (id) => {
      await getListAgencyMaster(id)
      const cart = listCart.find((item) => item.id === id)
      formRef.current?.setFieldValue("cart", cart)
    }

    const getListAgencyMaster = async (id) => {
      const res = await cartService.GetListAgencyMaster({
        cartId: id,
      })

      setListAgencyMaster(
        res?.map((item) => {
          return { id: item.id, name: item.agencyMaster?.name }
        })
      )

      formRef.current?.setFieldValue(
        "agencyMaster",
        res?.map((item) => item.id)
      )
    }

    const {} = props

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
            header={<strong>{L(panelKeys.info)}</strong>}
            key={panelKeys.info}
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("SALE_EVENT_DETAIL_NAME")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="name"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  label={L("SALE_EVENT_DETAIL_CODE")}
                  rules={[...rules.required, ...rules.normalText]}
                  name="code"
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("SALE_EVENT_DETAIL_SALE_OPENING")}
                  name="startDate"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("SALE_EVENT_DETAIL_END_DATE")}
                  name="endDate"
                  disabled={!props.isEdit}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormDatePicker
                  label={L("SALE_EVENT_DETAIL_OFFICAL_SALE_OPENING")}
                  name="validDate"
                  disabled={!props.isEdit}
                />
              </Col>

              <Col sm={{ span: 12 }}>
                <FormSelect
                  rule={rules.required}
                  options={listCart}
                  onSearch={handleSearchCarts}
                  onChange={changeCart}
                  disabled={!props.isEdit}
                  label={L("SALE_EVENT_DETAIL_CART_CODE")}
                  name={"cartId"}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormInput
                  disabled
                  label={L("SALE_EVENT_DETAIL_CART_NAME")}
                  name={["cart", "name"]}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormSelect
                  disabled
                  options={listAgencyMaster}
                  selectProps={{ mode: "multiple" }}
                  label={L("SALE_EVENT_DETAIL_CART_AGENCY_MASTER")}
                  name={"agencyMaster"}
                />
              </Col>
              <Col sm={{ span: 12 }}>
                <FormNumber
                  disabled
                  label={L("SALE_EVENT_DETAIL_CART_TOTAL_PRODUCT")}
                  name={["cart", "totalProduct"]}
                />
              </Col>
            </Row>
          </Panel>

          <Panel
            forceRender
            key={panelKeys.description}
            header={<strong>{L(panelKeys.description)}</strong>}
            className="collapse-panel-cusstom"
          >
            <Row gutter={[8, 0]}>
              <Col sm={{ span: 24 }}>
                <Form.Item
                  label={L("SALE_EVENT_DETAIL_NOTE")}
                  {...formHorizontalLayout24}
                  name="description"
                >
                  <TextArea rows={3} disabled={!props.isEdit} />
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
