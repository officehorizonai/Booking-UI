import React from "react";
import { inject, observer } from "mobx-react";
import { AppComponentListBase } from "@components/AppComponentBase";
import withRouter from "@components/Layout/Router/withRouter";
import Stores from "@stores/storeIdentifier";
import _ from "lodash";
import DataTable from "@components/DataTable";
import { Card, Table } from "antd";
import { L } from "@lib/abpUtility";
import SystemHistoryColumn from "@components/DataTable/sysyemColumn";
import agencyMatserService from "@services/agencyMaster/agencyMasterService";
import AgencyMasterStore from "@stores/agencyMaster/agencyMasterStore";

type Props = {
  agencyMasterId: number;
  tabActiveKey: string;
  agencyMasterStore: AgencyMasterStore;
};

@inject(Stores.AgencyMasterStore)
@observer
class TabAgencyMaster extends AppComponentListBase<Props> {
  formRef = React.createRef<any>();

  state = {
    maxResultCount: 10,
    skipCount: 0,
    filters: {
      isActive: true,
    },
    listAgencyMaster: [] as any,
  };

  componentDidMount() {
    this.getAllCartByAgencyMaster();
  }

  getListAgencyMaster = async () => {
    const result = await agencyMatserService.getListAgencyMaster({});

    this.setState({ listAgencyMaster: result });
  };

  componentDidUpdate(prevProps) {
    if (
      prevProps.tabActiveKey !== this.props.tabActiveKey &&
      this.props.tabActiveKey === "TRADINGFLOOR_DETAI_TAB_AGENCY_MASTER"
    ) {
      this.formRef.current?.resetFields();
      this.getAllCartByAgencyMaster();
    }
  }

  getAllCartByAgencyMaster = () => {
    this.props.agencyMasterStore.getAllCartByAgencyMaster({
      agencyMasterId: this.props.agencyMasterId,
      maxResultCount: this.state.maxResultCount,
      skipCount: this.state.skipCount,
      ...this.state.filters,
    });
  };

  handleTableChange = (pagination: any) => {
    this.setState(
      {
        skipCount: (pagination.current - 1) * this.state.maxResultCount!,
        maxResultCount: pagination.pageSize,
      },
      async () => await this.getAllCartByAgencyMaster()
    );
  };

  render() {
    const { isLoading, cartsByAgencyMaster } = this.props.agencyMasterStore;
    const columns = [
      {
        title: L("CART_LIST_CART_CODE"),
        dataIndex: "cart",
        key: "cart",
        render: (cart) => <div>{cart?.code}</div>,
      },
      {
        title: L("CART_LIST_CART_NAME"),
        dataIndex: "cart",
        key: "cart",
        render: (cart) => <>{cart?.name}</>,
      },
      {
        title: L("CART_LIST_AGENCY_SELECT"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        render: (agencyMaster) => <>{agencyMaster?.name}</>,
      },
      {
        title: L("CART_LIST_CART_INFO"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        render: (agencyMaster) => <>chua co</>,
      },
      {
        title: L("CART_LIST_TIME_BOOKING"),
        dataIndex: "agencyMaster",
        key: "agencyMaster",
        render: (agencyMaster) => <>chua co</>,
      },
      SystemHistoryColumn,
    ];

    return (
      <Card>
        <DataTable
          searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
          pagination={{
            pageSize: this.state.maxResultCount,
            total:
              cartsByAgencyMaster === undefined
                ? 0
                : cartsByAgencyMaster.totalCount,
            onChange: this.handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey="id"
            columns={columns}
            pagination={false}
            loading={isLoading}
            dataSource={
              cartsByAgencyMaster === undefined ? [] : cartsByAgencyMaster.items
            }
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
      </Card>
    );
  }
}

export default withRouter(TabAgencyMaster);
