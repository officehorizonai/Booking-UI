import { LockOutlined, MoreOutlined, UnlockOutlined } from "@ant-design/icons"
import DataTable from "@components/DataTable"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { isGranted, L } from "@lib/abpUtility"
import AppDataStore from "@stores/appDataStore"
import Stores from "@stores/storeIdentifier"
import { Col, Dropdown, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import getColumns from "./components/columns"
import BlockUserStore from "@stores/blockUser/blockUserStore"
import AppConsts, { appPermissions } from "@lib/appconst"
import CartStore from "@stores/cart/cartStore"
import FilterSelect from "@components/Filter/FilterSelect"
import { useIsMobile } from "@lib/helper"

const { blockStatus } = AppConsts

interface IProps {
  appDataStore: AppDataStore
  blockUserStore: BlockUserStore
  cartStore: CartStore
  tabKey: any
  tabActive: any
  cartId: number
}
const TabUserByAgency = inject(
  Stores.AppDataStore,
  Stores.BlockUserStore,
  Stores.CartStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const isMobile = useIsMobile()

    useEffect(() => {
      if (props.tabKey === props.tabActive) {
        getAll()
      }
    }, [filters, maxResultCount, skipCount, props.tabKey, props.tabActive])

    const getAll = async () => {
      await props.cartStore.getUserByAgencyId({
        ...filters,
        maxResultCount,
        skipCount,
        cartId: props.cartId,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }

    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })

      handleTableChange({
        current: 1,
        pageSize: maxResultCount,
      })
    }

    const blockOrUnblock = async (
      userId: number,
      isBlocked: boolean,
      agencyMasterId: number
    ) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isBlocked ? <UnlockOutlined /> : <LockOutlined />}
          </div>
        ),
        content: L(
          isBlocked
            ? "DO_YOU_WANT_TO_UNBLOCK_THIS_ITEM"
            : "DO_YOU_WANT_TO_BLOCK_THIS_ITEM"
        ),
        onOk: async () => {
          if (isBlocked) {
            const body = {
              userId,
              agencyMasterId,
              cartId: props.cartId,
              isBlocked: false,
            }
            await props.blockUserStore.unblockUser(body)
          } else {
            const body = {
              userId,
              agencyMasterId,
              cartId: props.cartId,
              isBlocked: true,
            }
            await props.blockUserStore.blockedUser(body)
          }
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = getColumns(
      {
        title: L("CUSTOMER_LIST_DISPLAY_NAME"),
        dataIndex: "userId",
        key: "userId",
        width: 200,
        ellipsis: false,
        render: (displayName: string, item: any) => (
          <div className="action-column">
            <div className="data-area">{item?.user?.displayName}</div>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  isGranted(appPermissions.BlockUser.block)
                    ? item?.user?.isBlocked && {
                        key: "unblock",
                        label: L(
                          item?.user?.isBlocked ? "BTN_UNBLOCK" : "BTN_BLOCK"
                        ),
                        onClick: () =>
                          blockOrUnblock(
                            item.userId,
                            item.user?.isBlocked,
                            item?.agencyMasterId
                          ),
                      }
                    : null,
                  isGranted(appPermissions.BlockUser.unblock)
                    ? !item?.user?.isBlocked && {
                        key: "block",
                        label: L(
                          item?.user?.isBlocked ? "BTN_UNBLOCK" : "BTN_BLOCK"
                        ),
                        onClick: () =>
                          blockOrUnblock(
                            item.userId,
                            item.user?.isBlocked,
                            item?.agencyMasterId
                          ),
                      }
                    : null,
                ].filter(Boolean),
              }}
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </div>
        ),
      },
      props.appDataStore?.sources ?? []
    )

    const {
      cartStore: { listUserByAgencyId, isLoading },
    } = props

    return (
      <>
        <DataTable
          onRefresh={getAll}
          multiActionComponent={
            <Row gutter={[8, 0]}>
              <Col span={isMobile ? 24 : 6}>
                <FilterSelect
                  placeholder={L("STATUS_BLOCK")}
                  onChange={(value) => handleFilterChange({ isBlock: value })}
                  options={blockStatus}
                />
              </Col>
            </Row>
          }
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CUSTOMER_LIST_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: listUserByAgencyId?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={listUserByAgencyId?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </>
    )
  })
)

export default withRouter(TabUserByAgency)
