import { DeleteOutlined, SyncOutlined } from "@ant-design/icons"
import ContractImage from "@assets/images/ContractImage.png"
import UnitImage from "@assets/images/UnitImage.png"
import { AppComponentListBase } from "@components/AppComponentBase"
import DataTable from "@components/DataTable"
import FilterSearch from "@components/Filter/FilterSearch"
import FilterSelect from "@components/Filter/FilterSelect"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification, isGranted } from "@lib/abpUtility"
import AppConsts, { appPermissions, ouType } from "@lib/appconst"
import {
  CartProductLandSoftSyncStatusEnum,
  LandSoftSyncStatusEnum,
  getOptionsFromEnum,
} from "@lib/enum"
import { StatusTag, formatNumber } from "@lib/helper"
import AppDataStore from "@stores/appDataStore"
import CartStore from "@stores/cart/cartStore"
import SessionStore from "@stores/sessionStore"
import Stores from "@stores/storeIdentifier"
import { Button, Col, Row, Table } from "antd"
import { inject, observer } from "mobx-react"
import ImportProductModal from "./components/ImportProductModal"
import ModalAddProduct from "./components/ModalAddProduct"
import ModalAddProductMobile from "./components/ModalAddProductMobile"
const listCartProductLandSoftSyncStatusEnum = getOptionsFromEnum(
  CartProductLandSoftSyncStatusEnum,
  "SYNC_CART_STATUS"
)

const { align } = AppConsts

type Props = {
  id: number
  cartStore: CartStore
  tabActiveKey: string
  appDataStore: AppDataStore
  sessionStore: SessionStore
  isMobile: boolean
}

@inject(Stores.CartStore, Stores.AppDataStore, Stores.SessionStore)
@observer
class ListProductInCart extends AppComponentListBase<Props> {
  state = {
    maxResultCount: 10,
    skipCount: 0,
    filters: {
      isActive: true,
    },
    listUnit: [] as any,
    isShowAdd: false,
    modalExportVisible: false,
    modalImportVisible: false,
    selectedRowKeys: [] as any,
    unitIdsSelect: [] as any,
  }

  canSync = isGranted(appPermissions.cart.startUpdateHouseUnit)
  canEdit = isGranted(appPermissions.cart.update)

  componentDidMount() {
    this.getAllProductInCard(this.props.id)
  }

  componentDidUpdate(prevProps) {
    if (
      prevProps.tabActiveKey !== this.props.tabActiveKey &&
      this.props.tabActiveKey === "CART_DETAIL_TAB_PRODUCT_LIST"
    ) {
      this.getAllProductInCard(this.props.id)
    }
  }

  getAllProductInCard = (id) => {
    this.props.cartStore.getOverviewProductInCard(id)

    this.props.cartStore.getAllProductInCard({
      cartId: id,
      maxResultCount: this.state.maxResultCount,
      skipCount: this.state.skipCount,
      ...this.state.filters,
    })

    this.setState({ unitIdsSelect: [], selectedRowKeys: [] })
  }

  handleFilterChange = async (key: string, value) => {
    this.setState({ filters: { ...this.state.filters, [key]: value } })

    this.handleTableChange({
      current: 1,
      pageSize: this.state.maxResultCount,
    })
  }

  handleTableChange = (pagination: any) => {
    this.setState(
      {
        skipCount: (pagination.current - 1) * this.state.maxResultCount!,
        maxResultCount: pagination.pageSize,
      },
      async () => await this.getAllProductInCard(this.props.id)
    )
  }

  toggleAddProduct = () => {
    this.setState({ isShowAdd: !this.state.isShowAdd })
    this.getAllProductInCard(this.props.id)
  }

  syncProduct = (status: "open" | "close") => async () => {
    if (status === "open") {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {LNotification("DO_YOU_WANT_TO_SYNC_THIS_ITEM")}
          </div>
        ),

        onOk: async () => {
          try {
            await this.props.cartStore.startUpdateHouseUnitStatusCartBegin({
              id: this.props.id,
            })
            this.getAllProductInCard(this.props.id)
          } catch (error) {
            console.error("Sync failed:", error)
          }
        },
      })
    }

    if (status === "close") {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {LNotification("DO_YOU_WANT_TO_SYNC_THIS_ITEM")}
          </div>
        ),

        onOk: async () => {
          try {
            await this.props.cartStore.startUpdateHouseUnitStatusCartEnd({
              id: this.props.id,
            })
            this.getAllProductInCard(this.props.id)
          } catch (error) {
            console.error("Sync failed:", error)
          }
        },
      })
    }
  }

  toggleImportProduct = () => {
    this.setState({ modalImportVisible: !this.state.modalImportVisible })
  }

  // onExport = async () => {
  //   this.setState({ modalExportVisible: !this.state.modalExportVisible })
  // }

  // handleExport = async (data) => {
  //   await this.props.cartStore.exportProductInCart(this.state.filters, data)
  // }

  syncDetail = (unitId: number) => {
    if (unitId) {
      console.log(unitId)
      modalConfirm({
        title: L("CART_DETAIL_REMOVE_UNIT_CONFIRM"),
        onOk: async () => {
          await this.props.cartStore.singleUpdateHouseUnitStatusCart({
            cartId: this.props.id,
            unitId: unitId,
          })

          this.getAllProductInCard(this.props.id)
        },
      })
    }
  }

  handleRemoveUnit = async (id: number) => {
    modalConfirm({
      title: L("CART_DETAIL_REMOVE_UNIT_CONFIRM"),
      onOk: async () => {
        await this.props.cartStore.removeUnit({
          cartId: this.props.id,
          unitIds: [id],
        })

        this.getAllProductInCard(this.props.id)
      },
    })
  }

  handleBulkRemoveUnit = async () => {
    modalConfirm({
      title: L("CART_DETAIL_REMOVE_UNIT_CONFIRM"),
      onOk: async () => {
        await this.props.cartStore.removeUnit({
          cartId: this.props.id,
          unitIds: this.state.unitIdsSelect,
        })

        this.getAllProductInCard(this.props.id)
        this.setState({ unitIdsSelect: [] })
      },
    })
  }

  render() {
    const { isLoading, productsInCard, productInCardOverview } =
      this.props.cartStore
    const { currentLogin } = this.props.sessionStore
    const columns: any = [
      {
        title: L("CART_DETAIL_UNIT_CODE"),
        dataIndex: "unit",
        key: "unit",
        fixed: "left" as "left",
        render: (unit) => <div className="py-1">{unit?.unitName}</div>,
      },

      {
        title: <>{L("CART_DETAIL_USABLE_AREA")}</>,
        dataIndex: "unit",
        align: align.center,
        key: "constructionSize",
        render: (unit) => <>{formatNumber(unit?.usableSize)}</>,
      },
      {
        title: <>{L("CART_DETAIL_AREA_KV")}</>,
        dataIndex: "unit",
        align: align.center,
        width: this.props.isMobile ? undefined : 150,
        key: "dienTichKV",
        render: (unit) => <>{formatNumber(unit?.dienTichKV)}</>,
      },

      {
        title: L("CART_DETAIL_UNIT_PRICE_NOT_VAT"),
        dataIndex: "unit",
        key: "unit",
        width: this.props.isMobile ? undefined : 150,
        align: align.right,
        ellipsis: false,
        render: (unit) => formatNumber(unit?.price),
      },
      {
        title: L("CART_DETAIL_UNIT_PRICE_VAT"),
        dataIndex: "unit",
        key: "unit",
        width: this.props.isMobile ? undefined : 150,
        align: align.right,
        ellipsis: false,
        render: (unit) => formatNumber(unit?.priceIncludingVAT),
      },
      {
        title: L("CART_DETAIL_PRODUCT_STATUS"),
        dataIndex: "unit",
        align: align.center,
        key: "status",
        width: this.props.isMobile ? undefined : 150,
        render: (unit) =>
          StatusTag({
            value:
              this.props.appDataStore.unitStatus?.find(
                (i) => i.id === unit?.statusId
              )?.name ?? "",
            color:
              this.props.appDataStore.unitStatus?.find(
                (i) => i.id === unit?.statusId
              )?.color ?? "",
            backgroundColor:
              this.props.appDataStore.unitStatus?.find(
                (i) => i.id === unit?.statusId
              )?.backgroundColor ?? "",
            className: "text-size-12",
          }),
      },
      this.props.isMobile
        ? null
        : {
            title: L("BOOKING_LIST_SYNC_STATUS"),
            dataIndex: "lastStatusSyncLandSoft",
            key: "lastStatusSyncLandSoft",
            align: align.center,
            ellipsis: true,
            width: 150,
            render: (status, record) => {
              const value = listCartProductLandSoftSyncStatusEnum?.find(
                (item) => item?.value === status
              )

              const statusObj = {
                [CartProductLandSoftSyncStatusEnum.NotSetUp]: {
                  color: "#6F849F",
                  backgroundColor: "#F2F4F8",
                  canSync: true,
                },
                [CartProductLandSoftSyncStatusEnum.SyncedSale]: {
                  color: "#27AE60",
                  backgroundColor: "#E6F9EE",
                  canSync: false,
                },
                [CartProductLandSoftSyncStatusEnum.SyncedSaleFailed]: {
                  color: "#EB5757",
                  backgroundColor: "#FCE4E4",
                  canSync: true,
                },
                [CartProductLandSoftSyncStatusEnum.SyncedClose]: {
                  color: "#9B51E0",
                  backgroundColor: "#F5EEFC",
                  canSync: false,
                },
                [CartProductLandSoftSyncStatusEnum.SyncedCloseFailed]: {
                  color: "#EB5757",
                  backgroundColor: "#FCE4E4",
                  canSync: true,
                },
              }[value?.id ?? LandSoftSyncStatusEnum.NotSetUp]
              return (
                <div className="flex center-content center-items gap-2">
                  <div className="pointer">
                    <StatusTag
                      value={value?.label}
                      color={statusObj?.color}
                      backgroundColor={statusObj?.backgroundColor}
                    />
                  </div>

                  {isGranted(appPermissions.cart.startUpdateHouseUnit) && (
                    <Button
                      type="text"
                      style={{
                        visibility:
                          this.canSync && statusObj?.canSync
                            ? "visible"
                            : "hidden",
                      }}
                      className="text-primary"
                      onClick={() => this.syncDetail(record?.unitId)}
                      icon={<SyncOutlined />}
                    />
                  )}
                </div>
              )
            },
          },
      {
        title: L("CART_DETAIL_PRODUCT_ACTION"),
        dataIndex: "unitId",
        align: align.center,
        key: "unitId",
        width: this.props.isMobile ? undefined : 100,
        render: (unitId) => (
          <div>
            {rowSelection?.selectedRowKeys?.length <= 0 && this.canEdit && (
              <DeleteOutlined onClick={() => this.handleRemoveUnit(unitId)} />
            )}
          </div>
        ),
      },
    ].filter(Boolean)

    const onSelectChange = (newSelectedRowKeys) => {
      const unitIds = newSelectedRowKeys.map(
        (id) => (productsInCard?.items ?? []).find((p) => p?.id === id)?.unitId
      )

      this.setState({
        selectedRowKeys: newSelectedRowKeys,
        unitIdsSelect: unitIds,
      })
    }

    const rowSelection = {
      onChange: onSelectChange,
      selectedRowKeys: this.state.selectedRowKeys,
      columnWidth: 20,
    }
    return (
      <>
        {currentLogin.user?.ouCode === ouType.STAFF && !this.props.isMobile && (
          <Row gutter={[16, 8]}>
            <Col sm={{ span: 8 }} xs={{ span: 24 }} className="bg-white p-2">
              <div className="flex column">
                <div className="flex space-between ">
                  <div>{L("CART_TOTAL_COUNT_PRODUCT")}</div>
                  <img src={UnitImage} width={40} height={40} />
                </div>
                <span style={{ fontSize: 18, fontWeight: 600 }}>
                  {formatNumber(productInCardOverview.totalUnit)}
                </span>
              </div>
            </Col>
            <Col sm={{ span: 8 }} xs={{ span: 12 }} className="bg-white p-2">
              <div className="flex column">
                <div className="flex space-between ">
                  <div>{L("CART_TOTAL_COUNT_PRICE_NOT_VAT")}</div>
                  <img src={ContractImage} width={40} height={40} />
                </div>
                <span style={{ fontSize: 18, fontWeight: 600 }}>
                  {formatNumber(productInCardOverview.totalAmount)}
                </span>
              </div>
            </Col>
            <Col sm={{ span: 8 }} xs={{ span: 12 }} className="bg-white p-2">
              <div className="flex column">
                <div className="flex space-between ">
                  <div>{L("CART_TOTAL_COUNT_PRICE_VAT")}</div>
                  <img src={ContractImage} width={40} height={40} />
                </div>
                <span style={{ fontSize: 18, fontWeight: 600 }}>
                  {formatNumber(productInCardOverview.totalAmountVat)}
                </span>
              </div>
            </Col>
          </Row>
        )}

        <Row gutter={[8, 0]}>
          {!this.props.isMobile && (
            <>
              <Col span={5}>
                <FilterSelect
                  placeholder={L("STATUS")}
                  onChange={(value) => this.handleFilterChange("status", value)}
                  options={this.props.appDataStore.unitStatus}
                />
              </Col>
              <Col span={5}>
                <FilterSearch
                  onChange={(e) =>
                    this.handleFilterChange("keyword", e.target?.value)
                  }
                  placeholder={`${L("FILTER_KEYWORD_UNIT_FLOOR")}, ${L(
                    "FILTER_KEYWORD_UNIT_CODE"
                  )}`}
                />
              </Col>{" "}
            </>
          )}
          <Col span={!this.props.isMobile ? 14 : 24}>
            {currentLogin.user?.ouCode === ouType.STAFF &&
              isGranted(appPermissions.cart.update) &&
              rowSelection?.selectedRowKeys?.length <= 0 && (
                <div className="flex gap-1 right-content">
                  {isGranted(appPermissions.cart.startUpdateHouseUnit) && (
                    <Button
                      onClick={this.syncProduct("open")}
                      type="primary"
                      style={{ backgroundColor: "#22C55E", borderRadius: 16 }}
                    >
                      <span className="text-size-12">
                        {L("CART_DETAIL_SYNC_PRODUCT_OPEN")}
                      </span>
                    </Button>
                  )}
                  {isGranted(appPermissions.cart.startUpdateHouseUnit) && (
                    <Button
                      onClick={this.syncProduct("close")}
                      type="primary"
                      style={{ backgroundColor: "#8B5CF6", borderRadius: 16 }}
                    >
                      <span className="text-size-12">
                        {L("CART_DETAIL_SYNC_PRODUCT_CLOSE")}
                      </span>
                    </Button>
                  )}
                  {this.canEdit && (
                    <Button
                      onClick={this.toggleAddProduct}
                      type="primary"
                      style={{ borderRadius: 16 }}
                    >
                      <span className="text-size-12">
                        {L("CART_DETAIL_ADD_PRODUCT")}
                      </span>
                    </Button>
                  )}
                </div>
              )}
          </Col>
        </Row>

        <DataTable
          multiActionComponent={
            this.canEdit &&
            rowSelection?.selectedRowKeys?.length > 0 && (
              <div className="flex gap-1">
                <Button
                  type="primary"
                  onClick={() => this.handleBulkRemoveUnit()}
                  icon={<DeleteOutlined />}
                >
                  {L("REQUEST_PRICE_MULTI_ROW_ACTION_BULK_DELETE")}
                </Button>
              </div>
            )
          }
          pagination={{
            pageSize: this.state.maxResultCount,
            total: productsInCard === undefined ? 0 : productsInCard.totalCount,
            onChange: this.handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            rowSelection={
              isGranted(appPermissions.cart.update) ? rowSelection : undefined
            }
            pagination={false}
            loading={isLoading}
            className="table-text-size-12"
            dataSource={
              productsInCard === undefined ? [] : productsInCard.items
            }
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>

        {this.props.isMobile ? (
          <ModalAddProductMobile
            cartId={this.props.id}
            visible={this.state.isShowAdd}
            onCancel={this.toggleAddProduct}
          />
        ) : (
          <ModalAddProduct
            cartId={this.props.id}
            visible={this.state.isShowAdd}
            onCancel={this.toggleAddProduct}
          />
        )}

        {/* <ExportCofiguration
          moduleId={ModuleEnum.CART_PRODUCT}
          visible={this.state.modalExportVisible}
          onCancel={this.onExport}
          onOk={this.handleExport}
        /> */}

        <ImportProductModal
          cartId={this.props.id}
          visible={this.state.modalImportVisible}
          onCancel={this.toggleImportProduct}
        />
      </>
    )
  }
}

export default withRouter(ListProductInCart)
