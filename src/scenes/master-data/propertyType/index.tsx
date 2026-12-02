import * as React from "react"

import { inject, observer } from "mobx-react"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import { useState, useEffect } from "react"
import TranslateListEdit from "@components/TranslateListEdit"
import PropertyTypeStore from "@stores/master-data/propertyTypeStore"
interface IProps {
  propertyTypeStore: PropertyTypeStore
}

const PropertyType = inject(Stores.PropertyTypeStore)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters])

    const getAll = async () => {
      await props.propertyTypeStore.getList({
        ...filters,
      })
    }
    const onSave = async (data) => {
      await props.propertyTypeStore.createOrUpdate({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }
    const onRemove = async (id) => {
      await props.propertyTypeStore.active(id, false)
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
      propertyTypeStore: { listData, isLoading },
    } = props
    return (
      <>
        <TranslateListEdit
          allowSAP={true}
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
export default withRouter(PropertyType)
