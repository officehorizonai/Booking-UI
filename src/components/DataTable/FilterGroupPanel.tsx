import React, { useEffect, useState, useCallback } from "react"
import withRouter from "@components/Layout/Router/withRouter"
import { L } from "@lib/abpUtility"
import { Row, Col } from "antd"
import AppConsts from "@lib/appconst"
import FilterSelect from "@components/Filter/FilterSelect"

const { activeStatus } = AppConsts

interface Iprops {
  customFilter?: any
  handleSearch: (value) => void
  initFilter?: any
}

const FilterGroupPanel = ({
  handleSearch,
  customFilter,
  initFilter,
}: Iprops) => {
  const [filters, setFilters] = useState<any>(initFilter)

  useEffect(() => {}, [])

  const handleSearchFilter = useCallback(
    async (name, value) => {
      const updatedFilters = { ...filters, [name]: value }
      setFilters(updatedFilters)
      await handleSearch(updatedFilters)
    },
    [filters, handleSearch]
  )

  return (
    <Row gutter={[4, 8]}>
      {customFilter && customFilter}
      <Col sm={{ span: 6 }}>
        <FilterSelect
          placeholder={L("STATUS")}
          onChange={(value) => handleSearchFilter("isActive", value)}
          options={activeStatus}
        />
      </Col>
    </Row>
  )
}
export default withRouter(FilterGroupPanel)
