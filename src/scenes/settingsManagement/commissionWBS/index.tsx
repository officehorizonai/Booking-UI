import React, { useCallback, useEffect, useRef, useState } from "react"

import { Col, Dropdown, Menu, message, Modal, Row, Table } from "antd"
import { MobXProviderContext, observer } from "mobx-react"

import { MoreOutlined } from "@ant-design/icons"
import withRouter from "@components/Layout/Router/withRouter"
import { appPermissions } from "@lib/appconst"
import { renderDotActive } from "@lib/helper"
import DataTable from "../../../components/DataTable"
import { isGranted, L, LNotification } from "../../../lib/abpUtility"
import Stores from "../../../stores/storeIdentifier"
import getColumns from "./columns"
import CreateOrUpdateModal from "./components/detailModal"

const confirm = Modal.confirm

const CommissionWBS = observer(() => {
  const { [Stores.CommissionWBSStore]: commissionWBSStore } =
    React.useContext(MobXProviderContext)

  const [modalVisible, setModalVisible] = useState(false)

  const [entityId, setEntityId] = useState<any>(undefined)

  const getAll = useCallback(async () => {
    await commissionWBSStore.getAll({})
  }, [commissionWBSStore])

  useEffect(() => {
    getAll()
  }, [])

  // Trigger getAll when skipCount, maxResultCount, or filter changes
  const isInitialMount = useRef(true)
  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false
      return
    }
    getAll()
  }, [])

  const createOrUpdateModalOpen = useCallback(
    async (id: any) => {
      if (
        isGranted(appPermissions.commissionWBS.update) ||
        isGranted(appPermissions.commissionWBS.create)
      ) {
        setEntityId(id)
        setModalVisible(true)
      } else {
        message.error(L("USE_NOT_HAVE_PERMISSION"))
      }
    },
    [commissionWBSStore]
  )

  const handleDelete = useCallback(
    (input: any) => {
      confirm({
        title: LNotification("DO_YOU_WANT_TO_DELETE_THIS_ITEM"),
        okText: L("BTN_YES"),
        cancelText: L("BTN_NO"),
        onOk() {
          commissionWBSStore.delete(input)
        },
      })
    },
    [commissionWBSStore]
  )

  const { tableData } = commissionWBSStore
  const columns = getColumns({
    title: L("COMMISSION_WBS_CODE"),
    dataIndex: "wbsCode",
    key: "wbsCode",
    width: 300,
    render: (text: string, item: any) => (
      <Row className="action-column">
        <Col sm={{ span: 21, offset: 0 }}>
          <a
            onClick={() => createOrUpdateModalOpen(item.id)}
            className="link-text-table"
          >
            {renderDotActive(item.isActive)}
            {text}
          </a>
        </Col>
        <Col sm={{ span: 3, offset: 0 }}>
          <Dropdown
            trigger={["click"]}
            overlay={
              <Menu>
                {isGranted(appPermissions.commissionWBS.delete) && (
                  <Menu.Item key={1} onClick={() => handleDelete(item.id)}>
                    {L("DELETE_COMMISSION_WBS")}
                  </Menu.Item>
                )}
              </Menu>
            }
            placement="bottomLeft"
          >
            <MoreOutlined className="custom-icon-more-action-row" />
          </Dropdown>
        </Col>
      </Row>
    ),
  })

  return (
    <>
      <DataTable
        onRefresh={() => getAll()}
        onCreate={
          isGranted(appPermissions.commissionWBS.create)
            ? () => createOrUpdateModalOpen(undefined)
            : undefined
        }
      >
        <Table
          size="middle"
          style={{ borderTop: "1px solid #ededed" }}
          rowKey="id"
          columns={columns}
          loading={commissionWBSStore.isLoading}
          dataSource={tableData ?? []}
        />
      </DataTable>

      <CreateOrUpdateModal
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        id={entityId}
        onOk={getAll}
      />
    </>
  )
})

export default withRouter(CommissionWBS)
