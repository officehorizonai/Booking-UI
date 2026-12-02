import * as React from "react"

import { inject, observer } from "mobx-react"
import DataTable from "@components/DataTable"
import gettColumns from "./columns"
import { Button, Dropdown, Table } from "antd"
import { L, LNotification } from "@lib/abpUtility"

import {
  DeleteOutlined,
  MoreOutlined,
  PlusCircleFilled,
  RollbackOutlined,
} from "@ant-design/icons/lib/icons"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { renderDotActive } from "@lib/helper"
import modalConfirm from "@components/Modal/ModalConfirm"
import { useState, useEffect } from "react"
import ContractStore from "@stores/contract/contractStore"
import CreateContractFormBookingModal from "./createContract/CreateContractBooking"
import CreateContractFormProductModal from "./createContract/CreateContractProduct"
import AppDataStore from "@stores/appDataStore"
import DetailContract from "./detailContract/DetailContract"

interface IProps {
  contractStore: ContractStore
  appDataStore: AppDataStore
  tabKey: any
  tabSelected: any
}

const TypeCreateContract = {
  PRODUCT: "PRODUCT",
  BOOKING: "BOOKING",
}

const Contract = inject(
  Stores.ContractStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState<any>(undefined)

    const [modalContractProduct, setModalContractProduct] = useState(false)
    const [modalContractBooking, setModalContractBooking] =
      useState<boolean>(false)
    const [entityId, setEntityId] = useState<any>(undefined)
    const [modalDetailContract, setModalDetailContract] =
      useState<boolean>(false)
    useEffect(() => {
      if (props.tabSelected === props.tabKey) {
      }
    }, [props.tabSelected])

    useEffect(() => {
      getAll()
    }, [filters, maxResultCount, skipCount])

    const getAll = async () => {
      await props.contractStore.getAll({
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
        setModalDetailContract(true)
      } else {
        setEntityId(undefined)
        setModalDetailContract(true)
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
          await props.contractStore.active(id, isActive)
          handleTableChange({
            current: 1,
            pageSize: maxResultCount,
          })
          await getAll()
        },
      })
    }

    const onCreate = (typeCreate: string) => {
      setEntityId(undefined)
      switch (typeCreate) {
        case TypeCreateContract.PRODUCT:
          setModalContractProduct(true)
          break
        case TypeCreateContract.BOOKING:
          setModalContractBooking(true)
          break
        default:
          setModalContractProduct(false)
          setModalContractBooking(false)
      }
    }

    const columns = gettColumns({
      title: L("CONTRACT_LIST_DISPLAY_NAME"),
      dataIndex: "code",
      key: "code",
      width: 170,
      ellipsis: false,
      render: (code: string, item: any) => (
        <div className="action-column">
          <div className="data-area" onClick={() => gotoDetail(item.id)}>
            <a className="link-text-table small">
              {renderDotActive(item.isActive)} {code}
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

    const {
      contractStore: { tableData, isLoading },
    } = props
    return (
      <>
        <DataTable
          actionComponent={
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "product",
                    label: L("CREATE_PRODUCT_FROM_PRODUCT"),
                    onClick: () => onCreate(TypeCreateContract.PRODUCT),
                  },
                  {
                    key: "booking",
                    label: L("CREATE_PRODUCT_FROM_BOOKING"),
                    onClick: () => onCreate(TypeCreateContract.BOOKING),
                  },
                ],
              }}
              placement="bottomLeft"
            >
              <Button
                className="button-primary"
                icon={<PlusCircleFilled />}
                style={{
                  boxShadow: "0px 4px 8px rgba(110, 186, 196, 0.2)",
                }}
              />
            </Dropdown>
          }
          onRefresh={getAll}
          handleSearch={(val) => handleFilterChange(val)}
          searchPlaceholder={"CONTRACT_LIST_FILTER_KEYWORD"}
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
              x: "max-content",
              scrollToFirstRowOnChange: true,
            }}
          />
        </DataTable>
        <CreateContractFormProductModal
          visible={modalContractProduct}
          onCancel={() => {
            setModalContractProduct(false)
            setModalContractBooking(false)
          }}
          onOk={() => {
            getAll()
          }}
        />

        <CreateContractFormBookingModal
          visible={modalContractBooking}
          onCancel={() => {
            setModalContractProduct(false)
            setModalContractBooking(false)
          }}
          onOk={() => {
            getAll()
          }}
        />

        <DetailContract
          visible={modalDetailContract}
          contractId={entityId}
          onCancel={() => {
            setModalDetailContract(false)
            setEntityId(undefined)
            getAll()
          }}
        />
      </>
    )
  })
)
export default withRouter(Contract)
