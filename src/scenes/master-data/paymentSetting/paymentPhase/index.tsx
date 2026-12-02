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

const PaymentPhase = inject(Stores.PaymentMasterStore)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters])

    const getAll = async () => {
      await props.paymentMasterStore.getListPhase({
        ...filters,
      })
    }
    const onSave = async (data) => {
      await props.paymentMasterStore.createOrUpdatePhase({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }
    const onRemove = async (id) => {
      await props.paymentMasterStore.activatePhase(id, false)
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

    //   handleTableChange({
    //     current: 1,
    //     pageSize: maxResultCount,
    //   })
    // }

    const {
      paymentMasterStore: { listDataPhase, isLoading },
    } = props
    return (
      <>
        <TranslateListEdit
          loading={isLoading}
          data={[...listDataPhase]}
          onSave={onSave}
          onRemove={onRemove}
          onSearch={onSearch}
        />
      </>
    )
  })
)
export default withRouter(PaymentPhase)
