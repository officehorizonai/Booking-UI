import * as React from "react"

import { inject, observer } from "mobx-react"

import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"

import { useState, useEffect } from "react"
import UnitTypeStore from "@stores/master-data/unitTypeStore"
import TranslateListEditWithParentOption from "@components/TranslateListEdit/translateListEditWithParentOption"
interface IProps {
  unitTypeStore: UnitTypeStore
  tabKey?: any
  tabSelected?: any
}

const UnitTypeChild = inject(Stores.UnitTypeStore)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)
    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [props.tabSelected])
    useEffect(() => {
      getAll()
    }, [filters])

    const getAll = async () => {
      await props.unitTypeStore.getListChildren({
        ...filters,
      })
    }
    const onSave = async (data) => {
      await props.unitTypeStore.createOrUpdate({
        ...data,
      })

      setFilters((prev) => {
        return { ...prev }
      })
    }
    const onRemove = async (id) => {
      await props.unitTypeStore.active(id, false)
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
      unitTypeStore: { listDataChild, isLoading, listData },
    } = props
    return (
      <>
        <TranslateListEditWithParentOption
          allowSAP={true}
          loading={isLoading}
          data={[...listDataChild]}
          onSave={onSave}
          onRemove={onRemove}
          onSearch={onSearch}
          options={listData}
        />
      </>
    )
  })
)
export default withRouter(UnitTypeChild)
