import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./column"
import { Dropdown, Table } from "antd"
import { isGranted, L, LNotification } from "@lib/abpUtility"

import {
  DeleteOutlined,
  MoreOutlined,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import FilterGroupPanel from "@components/DataTable/FilterGroupPanel"

import LoanProgramDetail from "./components/LoanProgramDetail"
import LoanProgramStore from "@stores/loanProgram/loanProgramStore"
import { appPermissions } from "@lib/appconst"

interface IProps {
  loanProgramStore: LoanProgramStore
}

const LoanProgramPage = inject(Stores.LoanProgramStore)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)
    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.loanProgramStore.getAll({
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
      if (id) {
        setEntityId(id)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
        setModalVisible(true)
      }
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
          await props.loanProgramStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const columns = gettColumns({
      title: L("LOAN_PROGRAM_NAME"),
      dataIndex: "name",
      key: "name",
      fixed: "left",
      width: 250,
      ellipsis: false,
      render: (name: string, item: any) => (
        <div className="action-column py-1">
          <div
            className="data-area"
            onClick={
              isGranted(appPermissions.loanProgram.detail)
                ? () => gotoDetail(item.id)
                : undefined
            }
          >
            <a className="link-text-table ">
              {/* {renderDotActive(item.isActive)} */}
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
                  onClick: isGranted(appPermissions.loanProgram.delete)
                    ? () => activateOrDeactivate(item.id, !item.isActive)
                    : undefined,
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

    const {
      loanProgramStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          multiActionComponent={
            <FilterGroupPanel handleSearch={handleFilterChange} />
          }
          createPermission={appPermissions.loanProgram.createUpdate}
          onCreate={
            isGranted(appPermissions.loanProgram.createUpdate)
              ? () => gotoDetail()
              : undefined
          }
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"LOAN_PROGRAM_FILTER_KEYWORD"}
          pagination={{
            pageSize: maxResultCount,
            total: tableData?.totalCount ?? 0,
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
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <LoanProgramDetail
          id={entityId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
            getAll()
          }}
        />
      </>
    )
  })
)
export default withRouter(LoanProgramPage)
