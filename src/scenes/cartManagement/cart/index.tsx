import { MoreOutlined } from "@ant-design/icons"
import { ReactComponent as Bell } from "@assets/icons/Bell.svg"
import { ReactComponent as Notebook } from "@assets/icons/Notebook.svg"
import { ReactComponent as Home } from "@assets/icons/home.svg"
import DataTable from "@components/DataTable"
import ExportCofiguration from "@components/Export/exportCofiguration"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import { L, LNotification, isGranted, isGrantedAny } from "@lib/abpUtility"
import AppConsts, { appPermissions, ouType } from "@lib/appconst"
import { ModuleEnum } from "@lib/enum"
import {
  formatNumber,
  renderDateTime,
  renderDotActive,
  useIsMobile,
} from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import CartStore from "@stores/cart/cartStore"
import SessionStore from "@stores/sessionStore"
import Stores from "@stores/storeIdentifier"
import { Col, Dropdown, Empty, Modal, Row, Spin, Table } from "antd"
import Search from "antd/es/input/Search"
import { inject, observer } from "mobx-react"
import * as React from "react"
import CartDetailDrawer from "./CardDetail/CartDetailDrawer"
import ModalCartCreate from "./ModalCartCreate/ModalCartCreate"
import ModalCartCreateMobile from "./ModalCartCreate/ModalCartCreateMobile"
import CartCard from "./cartCard"
import getcolumnsAdmin from "./column"

const { align, activeStatus, cartTypeCommon } = AppConsts
const confirm = Modal.confirm

export interface IClientsProps {
  cartStore: CartStore
  sessionStore: SessionStore
  appDataStore: AppDataStore
}

const Cart: React.FC<IClientsProps> = ({
  cartStore,
  sessionStore,
  appDataStore,
}) => {
  const [state, setState] = React.useState({
    isShowDetail: false,
    idDetail: null,
    isCreate: false,
    modalExportVisible: false,
  })
  const isMobile = useIsMobile()
  const [maxResultCount, setMaxResultCount] = React.useState(10)
  const [skipCount, setSkipCount] = React.useState(0)

  const [filters, setFilters] = React.useState<any>({
    isActive: "true",
    isCommonCart: null,
  })

  const getAll = async () => {
    await cartStore.getAll({
      maxResultCount: maxResultCount,
      skipCount: skipCount,
      ...filters,
    })
  }

  React.useEffect(() => {
    getAll()
  }, [maxResultCount, skipCount, filters])

  const handleTableChange = (pagination: any) => {
    setSkipCount((pagination.current - 1) * maxResultCount)
    setMaxResultCount(pagination.pageSize)
  }

  const gotoDetail = (id?: any) => {
    setState({
      ...state,
      isShowDetail: !state.isShowDetail,
      idDetail: id,
    })
  }

  const gotoCreate = () => {
    setState({ ...state, isCreate: true })
  }

  const onCancel = () => {
    setState({
      ...state,
      isShowDetail: false,
      isCreate: false,
    })
    getAll()
  }

  const onExport = async () => {
    setState({ ...state, modalExportVisible: !state.modalExportVisible })
  }

  const handleExport = async (data: any) => {
    await cartStore.exportCart(filters, data)
  }

  const deleteCart = (id: number, isActive: boolean) => {
    confirm({
      title: isActive
        ? LNotification("DO_YOU_WANT_TO_DEACTIVATE_THESE_ITEM")
        : LNotification("DO_YOU_WANT_TO_ACTIVATE_THESE_ITEM"),
      okText: L("BTN_YES"),
      cancelText: L("BTN_NO"),
      onOk: async () => {
        if (id) {
          await cartStore.deActive(id).then(() => getAll())
        }
      },
    })
  }

  const handleFilterChange = async (newFilter) => {
    setFilters((prevFilters) => {
      const updatedFilters = { ...prevFilters, ...newFilter }
      return updatedFilters
    })

    setSkipCount(0)
  }

  const { isLoading, carts } = cartStore
  const { currentLogin } = sessionStore

  const columnsAdmin = getcolumnsAdmin({
    title: L("CART_LIST_CART_CODE"),
    dataIndex: "code",
    key: "code",
    ellipsis: false,
    width: 250,
    render: (code: string, item: any) => (
      <div className="action-column p-2">
        <div
          className="data-area"
          onClick={() =>
            isGranted(appPermissions.cart.detail)
              ? gotoDetail(item.id)
              : undefined
          }
        >
          <a className="link-text-table ">{code}</a>
        </div>
        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              isGrantedAny(appPermissions.cart.detail)
                ? {
                    key: "export",
                    label: L("GO_TO_DETAIL"),
                    onClick: () => gotoDetail(item.id),
                  }
                : null,
              isGrantedAny(appPermissions.cart.delete)
                ? {
                    key: "delete",
                    label: item?.isActive
                      ? L("DELETE_CART")
                      : L("RESTORE_CART"),
                    onClick: () => deleteCart(item.id, item?.isActive),
                  }
                : null,
            ],
          }}
          placement="bottomLeft"
        >
          <MoreOutlined className="custom-icon-more-action-row" />
        </Dropdown>
      </div>
    ),
  })

  const columnAgency = [
    {
      title: L("CART_LIST_CART_CODE"),
      dataIndex: "code",
      key: "code",
      ellipsis: false,
      render: (code: string, item: any) => (
        <div className="action-column p-2">
          <div
            className="data-area"
            onClick={() =>
              isGranted(appPermissions.cart.detail)
                ? gotoDetail(item.id)
                : undefined
            }
          >
            <a className="link-text-table ">
              {renderDotActive(item.isActive)} {code}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "export",
                  label: L("GO_TO_DETAIL"),
                  onClick: () => gotoDetail(item.id),
                },
              ],
            }}
            placement="bottomLeft"
          >
            <MoreOutlined className="custom-icon-more-action-row" />
          </Dropdown>
        </div>
      ),
    },
    {
      title: L("CART_LIST_CART_NAME"),
      dataIndex: "name",
      key: "name",
      render: (name) => <>{name}</>,
    },
    {
      title: L("CART_LIST_CART_PROJET"),
      dataIndex: "project",
      key: "project",
      width: 170,
      render: (project) => <>{project?.projectName}</>,
    },
    {
      title: L("CART_LIST_IS_COMMON_CART"),
      dataIndex: "isCommonCart",
      key: "isCommonCart",
      align: align.center,
      render: (isCommonCart) => (
        <div className="d-flex justify-content-center ">
          <p
            style={{
              color: isCommonCart ? "#096DD9" : "#27AE60",
              backgroundColor: isCommonCart ? "#E6F7FF" : "#E6F9EE",
              // border: `1px solid ${isCommonCart ? "#91D5FF" : "#6dd909"}`,
              borderRadius: "4px",
              padding: "2px 6px",
              width: "fit-content",
              fontWeight: 600,
              textAlign: "center",
              fontSize: "12px",
            }}
          >
            {L(
              isCommonCart
                ? "CART_DETAIL_COMMON_CART"
                : "CART_DETAIL_PRIVATE_CART"
            )}
          </p>
        </div>
      ),
    },
    {
      title: L("CART_LIST_OVERVIEW"),
      dataIndex: "totalBookings",
      key: "totalBookings",
      render: (totalBookings, item) => (
        <div className="w-100 d-flex">
          <div className="d-flex align-items-center w-30">
            <Home className="mr-1" />
            {formatNumber(item?.totalUnits)}
          </div>
          <div className="d-flex align-items-center w-30">
            <Bell className="mr-1" />
            {formatNumber(totalBookings)}
          </div>
          <div className="d-flex align-items-center w-30">
            <Notebook className="mr-1" />
            {formatNumber(item?.totalContracts)}
          </div>
        </div>
      ),
    },
    {
      title: L("CART_LIST_TIME_CART"),
      dataIndex: "startShowCart",
      key: "startShowCart",
      align: align.left,
      ellipsis: true,
      render: (startShowCart, item) => (
        <div>
          <div>{renderDateTime(startShowCart) ?? "--"}</div>
          <div>{renderDateTime(item?.endShowCart) ?? "--"}</div>
        </div>
      ),
    },
    {
      title: L("CART_LIST_TIME_BOOKING"),
      dataIndex: "depositDeadlineForBooking",
      key: "depositDeadlineForBooking",

      ellipsis: true,
      render: (depositDeadlineForBooking, item) => (
        <div>
          <div>{renderDateTime(depositDeadlineForBooking) ?? "--"}</div>
          <div>{renderDateTime(item?.startBooking) ?? "--"}</div>
        </div>
      ),
    },
  ]

  const { projects, agencyMasters } = appDataStore
  const customFilter = () => {
    return (
      <Row gutter={[4, 0]}>
        <Col sm={{ span: 5 }}>
          <FilterSelect
            placeholder={L("STATUS")}
            onChange={(value) => handleFilterChange({ isActive: value })}
            options={activeStatus}
            value={filters.isActive}
          />
        </Col>
        <Col sm={{ span: 6 }}>
          <FilterSelect
            placeholder={L("PROJECT")}
            onChange={(value) => handleFilterChange({ projectId: value })}
            // selectProps={{ mode: "multiple" }}
            value={filters.projectId}
            options={projects}
          />
        </Col>
        <Col sm={{ span: 5 }}>
          <FilterSelect
            placeholder={L("CART_LIST_IS_COMMON_CART")}
            onChange={(value) => handleFilterChange({ isCommonCart: value })}
            options={cartTypeCommon}
            value={filters.isCommonCart}
          />
        </Col>
        <Col sm={{ span: 5 }}>
          {currentLogin.user?.ouCode === ouType.STAFF && (
            <FilterSelect
              placeholder={L("CART_LIST_CART_MAKETPLACE")}
              onChange={(value) =>
                handleFilterChange({ agencyMasterIds: value })
              }
              selectProps={{ mode: "multiple" }}
              options={agencyMasters}
            />
          )}
        </Col>
      </Row>
    )
  }
  const mobileFilter = () => {
    return (
      <Row gutter={[8, 8]} className="p-1">
        <Col xs={{ span: 12 }}>
          <FilterSelect
            placeholder={L("STATUS")}
            onChange={(value) => handleFilterChange({ isActive: value })}
            options={activeStatus}
            value={filters.isActive}
          />
        </Col>
        {currentLogin.user?.ouCode === ouType.STAFF && (
          <Col xs={{ span: 12 }}>
            <FilterSelect
              placeholder={L("CART_LIST_CART_MAKETPLACE")}
              onChange={(value) =>
                handleFilterChange({ agencyMasterIds: value })
              }
              selectProps={{ mode: "multiple" }}
              options={agencyMasters}
            />
          </Col>
        )}

        <Col xs={{ span: 24 }}>
          <FilterSelect
            placeholder={L("PROJECT")}
            onChange={(value) => handleFilterChange({ projectId: value })}
            options={projects}
          />
        </Col>
        <Col xs={{ span: 24 }}>
          <Search
            className="w-100"
            placeholder={L("FILTER_KEYWORD_CART")}
            onSearch={(value) => handleFilterChange({ keyword: value })}
          />
        </Col>
      </Row>
    )
  }
  return (
    <>
      {isMobile ? (
        <DataTable
          multiActionComponent={<strong> {L("LIST_CART")}</strong>}
          overviewComponent={mobileFilter()}
          onCreate={
            currentLogin.user?.ouCode === ouType.STAFF &&
            isGranted(appPermissions.cart.create)
              ? gotoCreate
              : undefined
          }
          onRefresh={getAll}
          pagination={{
            pageSize: maxResultCount,
            total: carts?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
          tableLineStyle={{ backgroundColor: "#F2F4F8" }}
        >
          {carts?.items?.length > 0 ? (
            <Spin spinning={isLoading} className="w-100">
              <Row gutter={[8, 8]} className="overflow-auto p-1">
                {carts?.items?.map((item) => (
                  <Col key={item.id} span={24}>
                    <CartCard
                      data={item}
                      onClick={() =>
                        isGranted(appPermissions.cart.detail)
                          ? gotoDetail(item.id)
                          : undefined
                      }
                    />
                  </Col>
                ))}
              </Row>
            </Spin>
          ) : (
            <Empty />
          )}
        </DataTable>
      ) : (
        <DataTable
          filterComponent={customFilter()}
          filterMasterModule={ModuleEnum.CART}
          onCreate={
            currentLogin.user?.ouCode === ouType.STAFF &&
            isGranted(appPermissions.cart.create)
              ? gotoCreate
              : undefined
          }
          exportExcel={
            isGranted(appPermissions.cart.export) ? onExport : undefined
          }
          handleSearch={handleFilterChange}
          onRefresh={() => {
            getAll()
          }}
          searchPlaceholder={"CART_LIST_PLACEHOLDER_CART_NAME"}
          pagination={{
            pageSize: maxResultCount,
            total: carts === undefined ? 0 : carts.totalCount,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={
              currentLogin.user?.ouCode === ouType.STAFF
                ? columnsAdmin
                : columnAgency
            }
            pagination={false}
            loading={isLoading}
            dataSource={carts === undefined ? [] : carts.items}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      )}

      <CartDetailDrawer
        cartStore={cartStore}
        visible={state.isShowDetail}
        idDetail={state.idDetail}
        onCancel={onCancel}
      />

      {!isMobile ? (
        <ModalCartCreate visible={state.isCreate} onCancel={onCancel} />
      ) : (
        <ModalCartCreateMobile visible={state.isCreate} onCancel={onCancel} />
      )}

      <ExportCofiguration
        moduleId={ModuleEnum.CART}
        visible={state.modalExportVisible}
        onCancel={onExport}
        onOk={handleExport}
      />
    </>
  )
}

const CartWithStores = inject(
  Stores.CartStore,
  Stores.SessionStore,
  Stores.AppDataStore
)(observer(Cart))

export default withRouter(CartWithStores)
