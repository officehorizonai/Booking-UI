import { inject, observer } from "mobx-react"
import { Button, Col, Dropdown, Empty, Row, Spin } from "antd"
// import FileUploadWrap from "@components/FileUpload/FileUploadCRM";

import withRouter from "@components/Layout/Router/withRouter"
import Stores from "@stores/storeIdentifier"
import DataTable from "@components/DataTable"
import { useEffect, useState } from "react"
import ActivityStore from "@stores/activity/activityStore"
import ActivityModal from "./components/activityModal"
import { L } from "@lib/abpUtility"
import { PlusCircleFilled } from "@ant-design/icons"
import {
  ActivityModuleEnum,
  CustomerActivityTypeEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import FilterSelect from "@components/Filter/FilterSelect"
import { ItemType, MenuItemType } from "antd/es/menu/interface"

export interface IActivityProps {
  id: any
  module: ActivityModuleEnum
  activityStore: ActivityStore

  tabKey?: any
  tabSelected?: any
}

const Activities = inject(Stores.ActivityStore)(
  observer(({ id, module, activityStore, ...props }: IActivityProps) => {
    const [modalVisible, setModalVisible] = useState(false)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>({})
    const [detailId, setDetailId] = useState<any>(undefined)

    const activitiesType: any = getOptionsFromEnum(CustomerActivityTypeEnum)
      .map((activity) => {
        if (module === ActivityModuleEnum.CUSTOMER) {
          if (
            activity.value === CustomerActivityTypeEnum.PROPOSAL ||
            // activity.value === CustomerActivityTypeEnum.RESERVATION ||
            activity.value === CustomerActivityTypeEnum.SITEVISIT
          )
            return undefined
          else {
            return activity
          }
        } else {
          return activity
        }
      })
      ?.filter((item) => item !== undefined)

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters({ ...filters, ...newFilter })
    }

    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
        getAll()
      }
    }, [filters, maxResultCount, skipCount, id, props.tabSelected])

    const getAll = async () => {
      await activityStore.getAll({
        maxResultCount,
        skipCount,
        ...filters,
        entityId: id,
        module: module,
      })
    }
    const { tableData, isLoading } = activityStore

    const action = activitiesType
      .map((activity, index) => {
        return {
          key: `1-${index}`,
          label: L(`${activity.label}`),
          onClick: () => {
            setDetailId(undefined)
            activityStore.createActivity(activity.value, module, id)
            setModalVisible(true)
          },
        }
      })
      .filter((item) => item !== undefined) as ItemType<MenuItemType>[]

    const actionComponent = () => {
      return (
        <Dropdown
          menu={{
            items: [
              {
                key: "1",
                type: "group",
                label: L("ACTIVITY_CREATE_CHOOSE_ACTIVITY_TYPE"),
                children: action,
              },
            ],
          }}
          trigger={["click"]}
        >
          <Button
            className="button-primary"
            icon={<PlusCircleFilled />}
            title={L("ADD_NEW_ACTIVITY")}
          />
        </Dropdown>
      )
    }

    return (
      <>
        <DataTable
          onRefresh={getAll}
          filterComponent={
            <Row gutter={[4, 0]}>
              <Col sm={{ span: 4 }}>
                <FilterSelect
                  placeholder={L("ACTIVITY_TYPE")}
                  onChange={(value) => handleFilterChange({ type: value })}
                  options={activitiesType}
                />
              </Col>
            </Row>
          }
          actionComponent={actionComponent()}
          searchPlaceholder={L("CUSTOMER_ACTIVITY_SEARCH_PLACEHOLDER")}
          handleSearch={handleFilterChange}
          pagination={{
            pageSize: maxResultCount,
            total: tableData.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Spin spinning={isLoading} className="h-100 w-100">
            <Row>
              {tableData.items.map((item, key) => (
                <></>
              ))}
            </Row>
            {tableData.totalCount < 1 && <Empty />}
          </Spin>
        </DataTable>
        <ActivityModal
          visible={modalVisible}
          onClose={() => {
            setModalVisible(false)
          }}
          onOk={getAll}
          id={detailId}
        />
      </>
    )
  })
)

export default withRouter(Activities)
