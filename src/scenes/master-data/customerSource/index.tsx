import * as React from "react"

import { inject, observer } from "mobx-react"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import { useState, useEffect } from "react"
import CustomerSourceStore from "@stores/master-data/customerSourceStore"
import TranslateListEdit from "@components/TranslateListEdit"
interface IProps {
  customerSourceStore: CustomerSourceStore
}

const CustomerSources = inject(Stores.CustomerSourceStore)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters])

    const getAll = async () => {
      await props.customerSourceStore.getList({
        ...filters,
      })
    }
    const onSave = async (data) => {
      await props.customerSourceStore.createOrUpdate({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }
    const onRemove = async (id) => {
      await props.customerSourceStore.active(id, false)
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
      customerSourceStore: { listData, isLoading },
    } = props
    return (
      <>
        <TranslateListEdit
          loading={isLoading}
          data={[...listData]}
          onSave={onSave}
          onRemove={onRemove}
          onSearch={onSearch}
        />
      </>
    )
  })
)
export default withRouter(CustomerSources)
