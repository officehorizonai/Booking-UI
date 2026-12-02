import * as React from "react"

import { inject, observer } from "mobx-react"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import { useState, useEffect } from "react"
import TranslateListEdit from "@components/TranslateListEdit"
import UnitFacilityStore from "@stores/master-data/unitFacilityStore"
interface IProps {
  unitFacilityStore: UnitFacilityStore
}

const UnitFacility = inject(Stores.UnitFacilityStore)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters])

    const getAll = async () => {
      await props.unitFacilityStore.getList({
        ...filters,
      })
    }
    const onSave = async (data) => {
      await props.unitFacilityStore.createOrUpdate({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }
    const onRemove = async (id) => {
      await props.unitFacilityStore.active(id, false)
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
      unitFacilityStore: { listData, isLoading },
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
export default withRouter(UnitFacility)
