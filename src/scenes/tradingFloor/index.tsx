import * as React from "react"
import { inject, observer } from "mobx-react"
import { AppComponentListBase } from "@components/AppComponentBase"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import getColumns from "./column"
import { Dropdown, Table, Tabs } from "antd"
import { L, LMainMenu, LNotification } from "@lib/abpUtility"
import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import TradingFloorDetailDrawer from "./TradingFloorDetail/TradingFloorDetailDrawer"
import { ModuleEnum } from "@lib/enum"
import AgencyMasterStore from "@stores/agencyMaster/agencyMasterStore"
import modalConfirm from "@components/Modal/ModalConfirm"

const tabKeys = {
  tabTradingFloor: "TAB_TRADING_FLOOR",
}

export interface IClientsProps {
  agencyMasterStore: AgencyMasterStore
}

@inject(Stores.AgencyMasterStore)
@observer
class TradingFloorPage extends AppComponentListBase<IClientsProps> {
  formRef: any = React.createRef()

  state = {
    tabActiveKey: tabKeys.tabTradingFloor,
    maxResultCount: 10,
    skipCount: 0,
    filters: {
      isActive: true,
    },
    isShowDetail: false,
    idDetail: null,
  }

  async componentDidMount() {
    await Promise.all([this.getAll()])
  }

  getAll = async () => {
    await this.props.agencyMasterStore.getAll({
      maxResultCount: this.state.maxResultCount,
      skipCount: this.state.skipCount,
      ...this.state.filters,
    })
  }

  handleTableChange = (pagination: any) => {
    this.setState(
      {
        skipCount: (pagination.current - 1) * this.state.maxResultCount!,
        maxResultCount: pagination.pageSize,
      },
      async () => await this.getAll()
    )
  }

  gotoDetail = (id?) => {
    this.setState({ isShowDetail: !this.state.isShowDetail })
    this.setState({ idDetail: id })
  }

  onCancel = () => {
    this.setState({ isShowDetail: false })
    this.getAll()
  }

  changeTab = (tabKey) => {
    this.setState({ tabActiveKey: tabKey })
  }

  activateOrDeactive = async (id: number, isActive: boolean) => {
    modalConfirm({
      title: (
        <div className="flex column center-items">
          {isActive ? (
            <DeleteOutlined style={{ color: "red" }} />
          ) : (
            <RollbackOutlined />
          )}
        </div>
      ),
      content: LNotification(
        isActive
          ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
          : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
      ),
      onOk: async () => {
        await this.props.agencyMasterStore.activateOrDeactivate(id, isActive)
        this.handleTableChange({
          current: 1,
          pageSize: this.state.maxResultCount,
        })
        await this.getAll()
      },
    })
  }

  public render() {
    const {
      agencyMasterStore: { isLoading, tradingFloors },
    } = this.props
    const columns = getColumns({
      title: L("TRADINGFLOOR_NAME"),
      dataIndex: "name",
      key: "name",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => this.gotoDetail(item.id)}>
            <a className="link-text-table">{name}</a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: () =>
                    this.activateOrDeactive(item.id, item.isActive),
                },
              ].filter(Boolean),
            }}
            placement="bottomLeft"
          >
            <MoreOutlined className="custom-icon-more-action-row" />
          </Dropdown>
        </div>
      ),
    })
    return (
      <>
        <div className="container-element">
          <Tabs
            activeKey={this.state.tabActiveKey}
            className="custom-tabs"
            onTabClick={this.changeTab}
          >
            <Tabs.TabPane
              tab={LMainMenu(tabKeys.tabTradingFloor)}
              key={tabKeys.tabTradingFloor}
            >
              <DataTable
                filterMasterModule={ModuleEnum.AGENCYMASTER}
                onCreate={this.gotoDetail}
                onRefresh={() => {
                  this.getAll()
                }}
                searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
                pagination={{
                  pageSize: this.state.maxResultCount,
                  total:
                    tradingFloors === undefined ? 0 : tradingFloors.totalCount,
                  onChange: this.handleTableChange,
                }}
              >
                <Table
                  size="middle"
                  className=" "
                  rowKey="id"
                  columns={columns}
                  pagination={false}
                  loading={isLoading}
                  dataSource={
                    tradingFloors === undefined ? [] : tradingFloors.items
                  }
                  scroll={{
                    x: "max-content",
                    scrollToFirstRowOnChange: true,
                  }}
                />
              </DataTable>
            </Tabs.TabPane>
          </Tabs>

          <TradingFloorDetailDrawer
            agencyMasterStore={this.props.agencyMasterStore}
            visible={this.state.isShowDetail}
            idDetail={this.state.idDetail}
            onCancel={this.onCancel}
          />
        </div>
      </>
    )
  }
}

export default withRouter(TradingFloorPage)
