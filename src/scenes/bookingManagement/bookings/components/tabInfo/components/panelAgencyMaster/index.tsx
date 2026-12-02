import React, { useEffect, useState } from "react"

import { Col, Row } from "antd"
import { L } from "@lib/abpUtility"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import rules from "@utils/validation"

import FormSelect from "@components/FormItem/FormSelect"
import agencyMasterService from "@services/agencyMaster/agencyMasterService"
import _ from "lodash"
import BookingStore from "@stores/booking/bookingStore"
import { useWatch } from "antd/es/form/Form"
import AppDataStore from "@stores/appDataStore"

interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  disable: boolean
  form?: any
  id: any
}

const PanelAgencyMaster = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [listUser, setListUser] = useState<any>([])
    const agencyMasterId = useWatch("agencyMasterId", props.form)
    const {
      appDataStore: { agencyMasters },
    } = props

    useEffect(() => {
      // props.bookingStore.detailData?.agencyMasterId &&
      if (agencyMasterId) {
        getUsers(agencyMasterId)
      }
    }, [agencyMasterId])

    const getUsers = async (agencyMasterId, keyword?) => {
      if (agencyMasterId) {
        const res = await agencyMasterService.getAllUserByTradingFloorId({
          maxResultCount: 100,
          skipCount: 0,
          isActive: true,
          agencyMasterId: agencyMasterId,
          keyword: keyword,
        })
        const users = [...res.items]?.map((i) => {
          return { id: i.userId, name: i.user?.name }
        })
        setListUser(users)
      } else {
        setListUser([])
      }
    }

    const handleSearchStaff = _.debounce((keyword) => {
      getUsers(agencyMasterId, keyword)
    }, 300)

    return (
      <Row gutter={[8, 0]}>
        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("BOOKING_DETAIL_AGENCY")}
            name="agencyMasterId"
            rule={rules.required}
            options={agencyMasters}
            disabled={props.disable || props.id}
          />
        </Col>
        <Col sm={{ span: 12 }}>
          <FormSelect
            label={L("BOOKING_DETAIL_STAFF")}
            name="staffId"
            rule={rules.required}
            options={listUser}
            onSearch={handleSearchStaff}
            disabled={props.disable}
          />
        </Col>
      </Row>
    )
  })
)

export default withRouter(PanelAgencyMaster)
