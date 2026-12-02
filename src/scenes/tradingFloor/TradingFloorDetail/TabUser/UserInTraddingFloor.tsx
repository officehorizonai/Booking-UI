import React, { useEffect, useState } from "react";
import { inject, observer } from "mobx-react";
import withRouter from "@components/Layout/Router/withRouter";
import _ from "lodash";
import Stores from "@stores/storeIdentifier";
import { Card, Col, Dropdown, Row, Table } from "antd";
import DataTable from "@components/DataTable";
import columnUser from "./components/columnUser";
import { L } from "@lib/abpUtility";
import { MoreOutlined } from "@ant-design/icons";
import UserDetailModal from "./components/UserDetailModal";
import AgencyMasterStore from "@stores/agencyMaster/agencyMasterStore";

const tabKeys = {
  tabUser: "TRADINGFLOOR_DETAI_TAB_USER",
};

type IProps = {
  agencyMasterId?: number;
  agencyMasterStore: AgencyMasterStore;
  tabActiveKey: string;
};

const UserInTraddingFloor = inject(Stores.AgencyMasterStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10);
    const [skipCount, setSkipCount] = useState(0);
    // const [filters, setFilters] = useState({ isActive: true });

    const [showDetail, setShowDetail] = useState(false);
    const [userPhone, setUserPhone] = useState<string | undefined>(undefined);

    useEffect(() => {
      if (props.tabActiveKey === tabKeys.tabUser) {
        getAllUserInTradingFloor();
      }
    }, [props.tabActiveKey]);

    const getAllUserInTradingFloor = async () => {
      await props.agencyMasterStore.getAllUserByTradingFloorId({
        // ...filters,
        maxResultCount,
        skipCount,
        agencyMasterId: props?.agencyMasterId,
      });
    };

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount);
      setMaxResultCount(pagination.pageSize);
      getAllUserInTradingFloor();
    };

    const toggleModal = () => {
      setShowDetail(!showDetail);
    };

    const gotoDetai = (phoneNumber: string) => {
      if (phoneNumber) {
        setUserPhone(phoneNumber);
      } else {
        setUserPhone(undefined);
      }
      toggleModal();
    };

    const columns = columnUser({
      title: L("TRADINGFLOOR_USER_NAME"),
      dataIndex: "user",
      key: "user",
      fixed: "left",
      ellipsis: false,
      render: (user) => (
        <Row className="action-column">
          <Col
            sm={{ span: 22, offset: 0 }}
            style={{ overflow: "hidden", textOverflow: "ellipsis" }}
          >
            <a
              className="link-text-table"
              onClick={() => gotoDetai(user?.phoneNumber)}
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
                    onClick: () => undefined,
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
    });

    return (
      <>
        <Card>
          <DataTable
            onCreate={() => gotoDetai("")}
            onRefresh={getAllUserInTradingFloor}
            searchPlaceholder={"FILTER_KEYWORD_COMPANY_NAME"}
            pagination={{
              pageSize: maxResultCount,
              total:
                props.agencyMasterStore.usersInTradingFloor === undefined
                  ? 0
                  : props.agencyMasterStore.usersInTradingFloor.totalCount,
              onChange: handleTableChange,
            }}
          >
            <Table
              size="middle"
              className=" "
              rowKey="id"
              columns={columns}
              pagination={false}
              loading={props.agencyMasterStore.isLoading}
              dataSource={
                props.agencyMasterStore.usersInTradingFloor === undefined
                  ? []
                  : props.agencyMasterStore.usersInTradingFloor.items
              }
              scroll={{
                x: "max-content",
                scrollToFirstRowOnChange: true,
              }}
            />
          </DataTable>
        </Card>

        <UserDetailModal
          agencyMasterId={props.agencyMasterId}
          open={showDetail}
          onClose={toggleModal}
          userPhone={userPhone}
          onRefresh={getAllUserInTradingFloor}
        />
      </>
    );
  })
);

export default withRouter(UserInTraddingFloor);
