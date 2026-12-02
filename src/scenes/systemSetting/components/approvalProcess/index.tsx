import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons"
import DataTable from "@components/DataTable"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { L, LNotification } from "@lib/abpUtility"
import { ModuleEnum } from "@lib/enum"
import { filterOptions, renderDotActive } from "@lib/helper"
import ApprovalProcessStore from "@stores/approvalProcess/approvalProcessStore"
import FloorStaffStore from "@stores/floorStaff/floorStaffStore"
import Stores from "@stores/storeIdentifier"
import { Col, Dropdown, Row, Select, Table } from "antd"
import { inject, observer } from "mobx-react"
import { useEffect, useState } from "react"
import ModalApprovalProcessDetail from "./components/ModalApprovalProcessDetail"
import getColumns from "./components/columns"

interface IProps {
  approvalProcessStore: ApprovalProcessStore
  floorStaffStore: FloorStaffStore
}
const ApprovalProcess = inject(
  Stores.ApprovalProcessStore,
  Stores.FloorStaffStore
)(
  observer((props: IProps) => {
    const [filters, setFilters] = useState<any>(undefined)
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [id, setId] = useState(undefined)
    const [modalVisible, setModalVisible] = useState(false)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.approvalProcessStore.getAll({
        ...filters,
        maxResultCount,
        skipCount,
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

    const gotoDetail = async (id?) => {
      id ? setId(id) : setId(undefined)

      setModalVisible(true)
    }

    const activateOrDeactivate = async (id: number, isActive) => {
      modalConfirm({
        title: (
          <div className="flex column center-items">
            {isActive ? <RollbackOutlined /> : <DeleteOutlined />}
          </div>
        ),
        content: LNotification(
          isActive
            ? "DO_YOU_WANT_TO_ACTIVATE_THIS_ITEM"
            : "DO_YOU_WANT_TO_DEACTIVATE_THIS_ITEM"
        ),
        onOk: async () => {
          await props.floorStaffStore.activateOrDeactivate(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = getColumns({
      title: L("APPROVAL_PROCESS_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table">
              {renderDotActive(item.isActive)}
              <img
                style={{ borderRadius: 100, width: "32px", height: "32px" }}
                src={item?.file?.fileUrl}
                alt="avatar"
              />
              {name}
            </a>
          </div>
          <Dropdown
            trigger={["click"]}
            menu={{
              items: [
                {
                  key: "active",
                  label: L(item.isActive ? "BTN_DEACTIVATE" : "BTN_ACTIVATE"),
                  onClick: () => activateOrDeactivate(item.id, !item.isActive),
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

    const { tableData, isLoading } = props.approvalProcessStore

    return (
      <>
        <DataTable
          filterComponent={
            <Row gutter={[8, 4]} className="mb-2">
              <Col span={5}>
                <Select
                  options={[]}
                  filterOption={filterOptions}
                  className="w-100"
                  showSearch
                  allowClear
                  placeholder={L("APPROVAL_PROCESS_FILTER_MODULE")}
                />
              </Col>
              <Col span={5}>
                <Select
                  options={[]}
                  filterOption={filterOptions}
                  className="w-100"
                  showSearch
                  allowClear
                  placeholder={L("APPROVAL_PROCESS_FILTER_STATUS")}
                />
              </Col>
            </Row>
          }
          filterMasterModule={ModuleEnum.AGENCYMASTER}
          onCreate={gotoDetail}
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"APPROVAL_PROCESS_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            // total: tableData?.totalCount ?? 0,
            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            rowKey={(record) => record?.id}
            columns={columns}
            dataSource={tableData?.items ?? []}
            loading={isLoading}
            pagination={false}
            scroll={{
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>

        <ModalApprovalProcessDetail
          id={id}
          visible={modalVisible}
          onCancel={() => setModalVisible(false)}
          onOk={getAll}
        />
      </>
    )
  })
)

export default withRouter(ApprovalProcess)
