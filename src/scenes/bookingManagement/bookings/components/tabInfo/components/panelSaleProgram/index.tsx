import React, { useEffect, useState } from "react"

import { Col, Row } from "antd"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import AppDataStore from "@stores/appDataStore"
import withRouter from "@components/Layout/Router/withRouter"

import rules from "@utils/validation"

import FormSelect from "@components/FormItem/FormSelect"
import _ from "lodash"
import cartService from "@services/cart/cartService"
import salePolicyService from "@services/salePolicy/salePolicyService"

interface IProps {
  appDataStore: AppDataStore
  disable: boolean
}

const PanelSaleProgram = inject(Stores.AppDataStore)(
  observer((props: IProps) => {
    const [listSaleProgram, setListSaleProgram] = useState<any>([])
    const [listCart, setListCart] = useState<any>([])
    useEffect(() => {
      getSaleProgram("")
      getCarts("")
    }, [])

    const getSaleProgram = async (keyword) => {
      const saleprogram = await salePolicyService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        isActive: true,
        keyword: keyword,
      })
      const listSP = [...saleprogram.items]?.map((i) => {
        return { id: i.id, name: i.name }
      })

      setListSaleProgram(listSP)
    }
    const handleSearchSaleProgram = _.debounce((keyword) => {
      getSaleProgram(keyword)
    }, 200)

    const getCarts = async (keyword) => {
      const res = await cartService.getAll({
        maxResultCount: 10,
        skipCount: 0,
        isActive: true,
        keyword: keyword,
      })
      const listCart = [...res.items]?.map((i) => {
        return { id: i.id, name: i.name }
      })

      setListCart(listCart)
    }
    const handleSearchCarts = _.debounce((keyword) => {
      getCarts(keyword)
    }, 200)

    return (
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("BOOKING_DETAIL_CART")}
            name="cartId"
            rule={rules.required}
            options={listCart}
            onSearch={handleSearchCarts}
            disabled={props.disable}
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("BOOKING_DETAIL_SALE_PROGRAM")}
            name="salesPolicyId"
            rule={rules.required}
            onSearch={handleSearchSaleProgram}
            options={listSaleProgram}
            disabled={props.disable}
          />
        </Col>
      </Row>
    )
  })
)

export default withRouter(PanelSaleProgram)
