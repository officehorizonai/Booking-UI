import * as React from "react"

import { inject, observer } from "mobx-react"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import { useState, useEffect } from "react"
import TranslateListEdit from "@components/TranslateListEdit"
import PaymentMasterStore from "@stores/master-data/paymentMasterStore"
interface IProps {
  paymentMasterStore: PaymentMasterStore
}

const PaymentPeriod = inject(Stores.PaymentMasterStore)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters])

    const getAll = async () => {
      await props.paymentMasterStore.getListPeriod({
        ...filters,
      })
    }
    const onSave = async (data) => {
      await props.paymentMasterStore.createOrUpdatePeriod({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }
    const onRemove = async (id) => {
      await props.paymentMasterStore.activatePeriod(id, false)
      setFilters((prev) => {
        return { ...prev }
      })
    }

    const onSearch = async (keyword) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, keyword }
        return updatedFilters
      })
    }

    const {
      paymentMasterStore: { listDataPeriod, isLoading },
    } = props
    return (
      <>
        <TranslateListEdit
          loading={isLoading}
          data={[...listDataPeriod]}
          onSave={onSave}
          onRemove={onRemove}
          onSearch={onSearch}
        />
      </>
    )
  })
)
export default withRouter(PaymentPeriod)
