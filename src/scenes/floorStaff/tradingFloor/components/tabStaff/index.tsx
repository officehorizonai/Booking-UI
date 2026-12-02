import { DeleteOutlined, MoreOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification } from "@lib/abpUtility"
import AppConsts from "@lib/appconst"
import TradingFloorStore from "@stores/floorStaff/tradingFloorStore"
import Stores from "@stores/storeIdentifier"
import { Col, Dropdown, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import UserDetailModal from "./components/UserDetailModal"
import getColumns from "./components/columns"
const { activeStatus, livingDefaultStatus } = AppConsts
interface IActivityProps {
  id: any
  tabActiveKey: string
  tradingFloorStore: TradingFloorStore
}

const tabKeys = {
  staff: "TAB_STAFF",
}

const TabStaff: React.FC<IActivityProps> = inject(Stores.TradingFloorStore)(
  observer((props: IActivityProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({ isActive: true })
    const [userPhone, setUserPhone] = useState<string | undefined>(undefined)
    const [toggleStaffModal, setToggleStaffModal] = useState(false)

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
      getAll()
    }

    const handleFilterChange = async (newFilter) => {
      setFilters({ ...filters, ...newFilter })
    }

    const getAll = async () => {
      await props.tradingFloorStore.getAllStaffInCurrentTradingFloor({
        agencyMasterId: props.id,
        maxResultCount: maxResultCount,
        skipCount: skipCount,
        ...filters,
      })
    }

    const goToDetail = async (phoneNumber: string) => {
      if (phoneNumber) {
        setUserPhone(phoneNumber)
      } else {
        setUserPhone(undefined)
      }
      setToggleStaffModal(!toggleStaffModal)
    }

    const activateOrDeactivate = async (
      userId: number,
      agencyMasterId: number
    ) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            <DeleteOutlined style={{ color: "red" }} />
          </div>
        ),
        content: LNotification("DO_YOU_WANT_TO_DELETE_THIS_ITEM"),
        onOk: async () => {
          await props.tradingFloorStore.deleteStaffOnCurrentFloor({
            userId: userId,
            agencyMasterId: agencyMasterId,
          })
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = getColumns({
      title: L("TRADINGFLOOR_USER_NAME"),
      dataIndex: "user",
      key: "user",
      fixed: "left",
      width: 150,
      ellipsis: false,
      render: (user, item) => (
        <Row className="action-column">
          <Col
            sm={{ span: 22, offset: 0 }}
            style={{ overflow: "hidden", textOverflow: "ellipsis" }}
          >
            <a
              className="link-text-table"
              onClick={() => goToDetail(user?.phoneNumber)}
            >
              {user?.displayName}
            </a>
          </Col>
          <Col sm={{ span: 2, offset: 0 }}>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "active",
                    label: L(user.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                    onClick: () =>
                      activateOrDeactivate(item?.userId, item?.agencyMasterId),
                  },
                ].filter(Boolean),
              }}
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </Col>
        </Row>
      ),
    })

    useEffect(() => {
      if (props.tabActiveKey === tabKeys.staff) {
        getAll()
      }
    }, [props.id, props.tabActiveKey, filters, maxResultCount, skipCount])
    const renderFilterComponent = () => (
      <Row gutter={[4, 0]}>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterSearch
            placeholder={L("FILTER_KEYWORD_COMPANY_NAME")}
            onChange={(e) => handleFilterChange({ keyword: e.target?.value })}
          />
        </Col>

        <Col sm={{ span: 6, offset: 0 }}>
          <FilterSelect
            placeholder={L("FILTER_IS_DEFAULT_LIVING")}
            onChange={(value) =>
              handleFilterChange({ isDefaultOnLiving: value })
            }
            options={livingDefaultStatus}
          />
        </Col>
        <Col sm={{ span: 6, offset: 0 }}>
          <FilterSelect
            placeholder={L("STATUS")}
            defaultValue="true"
            onChange={(value) => handleFilterChange({ isActive: value })}
            options={activeStatus}
          />
        </Col>
      </Row>
    )
    return (
      <>
        <DataTable
          multiActionComponent={renderFilterComponent()}
          onRefresh={getAll}
          onCreate={() => goToDetail("")}
          pagination={{
            pageSize: maxResultCount,
            total: props.tradingFloorStore?.tabStaffTableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            loading={props.tradingFloorStore.isLoading}
            rowKey={(record) => record?.id}
            columns={columns}
            pagination={false}
            dataSource={props.tradingFloorStore.tabStaffTableData?.items ?? []}
            scroll={{
              x: "fit-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <UserDetailModal
          id={props.id}
          open={toggleStaffModal}
          onClose={() => {
            setToggleStaffModal(!toggleStaffModal)
            getAll()
          }}
          userPhone={userPhone}
          onRefresh={getAll}
        />
      </>
    )
  })
)

export default withRouter(TabStaff)
