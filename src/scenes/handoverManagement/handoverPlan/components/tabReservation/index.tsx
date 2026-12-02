import DataTable from "@components/DataTable"
import { L } from "@lib/abpUtility"
import HandoverStore from "@stores/handover/handoverStore"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import React, { useEffect, useState } from "react"
import getColumns from "./components/column"
import Table from "antd/lib/table"
import DetailModal from "./components/detail"

import { renderDotActive } from "@lib/helper"
import { MoreOutlined } from "@ant-design/icons"
import { Dropdown } from "antd"
import withRouter from "@components/Layout/Router/withRouter"
type Props = {
  handoverStore: HandoverStore
}

const HandoverReservation = inject(Stores.HandoverStore)(
  observer((props: Props) => {
    const [maxResultCount, setMaxResultCount] = useState(10)
    const [skipCount, setSkipCount] = useState(0)
    const [filters, setFilters] = useState({})

    const [modalVisible, setModalVisible] = useState(false)
    const [entityId, setEntityId] = useState<any>(undefined)
    useEffect(() => {
      props.handoverStore.getRevervationHandoverStatus()
      getAll()
      setFilters({})
    }, [])

    const getAll = () => {
      props.handoverStore.getAllReservationHandover({
        ...filters,
        maxResultCount,
        skipCount,
      })
    }

    const handleTableChange = (pagination: any) => {
      setSkipCount((pagination.current - 1) * maxResultCount)
      setMaxResultCount(pagination.pageSize)
    }
    const gotoDetail = (id) => {
      if (id) {
        setEntityId(id)
        setModalVisible(true)
      } else {
        setEntityId(undefined)
        setModalVisible(true)
      }
    }

    const handleComplete = async (id) => {
      props.handoverStore.handleComplete(id, filters)
    }
    const column = getColumns({
      title: L("HANDOVER_RESERVATION_LIST_UNIT"),
      dataIndex: "unit",
      key: "unit",

      render: (unit: any, item: any) => {
        return (
          <div className="action-column">
            <div className="data-area" onClick={() => gotoDetail(item.id)}>
              <a className="link-text-table">
                {renderDotActive(item.isActive)} {unit?.name}
              </a>
            </div>
            <Dropdown
              trigger={["click"]}
              menu={{
                items: [
                  {
                    key: "public",
                    label: L("PUBLIC_PLAN_HOVER"),
                    onClick: () => handleComplete(item.id),
                  },
                ].filter(Boolean),
              }}
              placement="bottomLeft"
            >
              <MoreOutlined className="custom-icon-more-action-row" />
            </Dropdown>
          </div>
        )
      },
    })

    return (
      <>
        <DataTable
          onRefresh={getAll}
          onCreate={() => gotoDetail(null)}
          pagination={{
            pageSize: maxResultCount,
            // total: props.handoverStore.planHandoverList?.totalCount ?? 0,
            total: 3,

            onChange: handleTableChange,
          }}
        >
          <Table
            size="middle"
            scroll={{ x: "max-content" }}
            rowKey="id"
            columns={column}
            pagination={false}
            loading={props.handoverStore.isLoading}
            dataSource={fakeData ?? []}
          />
        </DataTable>
        <DetailModal
          id={entityId}
          visible={modalVisible}
          onCancel={() => {
            setModalVisible(false)
          }}
          onOk={() => {
            getAll()
          }}
        />
      </>
    )
  })
)

export default withRouter(HandoverReservation)

const fakeData = [
  {
    uniqueId: "ae5f29b1-e1fa-4827-85ea-5b16365e4544",
    handoverId: 9,
    description: " Bàn giao căn hộ A10.02\n",
    fromDate: "2025-03-20T13:00:00+07:00",
    toDate: "2025-03-20T16:00:00+07:00",
    assignUserId: 2,
    isActive: true,
    reminderInMinute: null,
    handover: null,
    unit: {
      floorId: 10,
      buildingId: 1,
      projectId: 1,
      typeId: 50,
      name: "A10.02",
      fullUnitCode: "A10.02",
      code: "02",
      description: null,
      project: null,
      building: null,
      primaryUser: null,
      id: 129,
    },
    user: {
      phoneNumber: "0977531552",
      emailAddress: "EMAILADDRESS1988@YOPMAIL.COM",
      name: "Duyên",
      surname: "Lê Thị ",
      displayName: "Lê Thị Duyên",
      userName: "USER1988",
      avatarUrl: null,
      identityNumber: null,
      profilePictureId: null,
      gender: null,
      id: 1988,
    },
    assignUser: {
      phoneNumber: null,
      emailAddress: "adminpms@yopmail.com",
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      userName: "admin",
      avatarUrl: null,
      identityNumber: "094822444-12",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      gender: true,
      id: 2,
    },
    status: {
      nameId: "040e3837-2705-4774-b711-40850ef0c839",
      name: null,
      code: "SUBMITTED",
      sortOrder: 0,
      colorCode: "#6600CC",
      borderColorCode: "#FFE5FF",
      isIssueClosed: false,
      count: 0,
      id: 1,
    },
    creationTime: "2025-03-11T09:44:36.6251421Z",
    lastModificationTime: "2025-03-11T09:44:55.8080063Z",
    creatorUser: {
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      phoneNumber: null,
      userName: "admin",
      emailAddress: "adminpms@yopmail.com",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      id: 2,
    },
    lastModifierUser: {
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      phoneNumber: null,
      userName: "admin",
      emailAddress: "adminpms@yopmail.com",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      id: 2,
    },
    id: 10,
  },
  {
    uniqueId: "480ed51a-5298-4acf-a553-5c54f09c45f4",
    handoverId: 9,
    description: " Bàn giao căn hộ A10.01",
    fromDate: "2025-03-12T08:00:00+07:00",
    toDate: "2025-03-12T11:00:00+07:00",
    assignUserId: 2,
    isActive: true,
    reminderInMinute: null,
    handover: null,
    unit: {
      floorId: 10,
      buildingId: 1,
      projectId: 1,
      typeId: 50,
      name: "A10.01",
      fullUnitCode: "A10.01",
      code: "01",
      description: null,
      project: null,
      building: null,
      primaryUser: null,
      id: 128,
    },
    user: {
      phoneNumber: "0977531552",
      emailAddress: "EMAILADDRESS1988@YOPMAIL.COM",
      name: "Duyên",
      surname: "Lê Thị ",
      displayName: "Lê Thị Duyên",
      userName: "USER1988",
      avatarUrl: null,
      identityNumber: null,
      profilePictureId: null,
      gender: null,
      id: 1988,
    },
    assignUser: {
      phoneNumber: null,
      emailAddress: "adminpms@yopmail.com",
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      userName: "admin",
      avatarUrl: null,
      identityNumber: "094822444-12",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      gender: true,
      id: 2,
    },
    status: {
      nameId: "040e3837-2705-4774-b711-40850ef0c839",
      name: null,
      code: "SUBMITTED",
      sortOrder: 0,
      colorCode: "#6600CC",
      borderColorCode: "#FFE5FF",
      isIssueClosed: false,
      count: 0,
      id: 1,
    },
    creationTime: "2025-03-11T09:44:01.6462275Z",
    lastModificationTime: "2025-03-11T09:44:13.0298131Z",
    creatorUser: {
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      phoneNumber: null,
      userName: "admin",
      emailAddress: "adminpms@yopmail.com",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      id: 2,
    },
    lastModifierUser: {
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      phoneNumber: null,
      userName: "admin",
      emailAddress: "adminpms@yopmail.com",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      id: 2,
    },
    id: 9,
  },
  {
    uniqueId: "038f426a-3dde-43be-8479-20695baa55a9",
    handoverId: 10,
    description: " Bàn giao nội thất căn hộ A8.01",
    fromDate: "2025-03-17T08:00:00+07:00",
    toDate: "2025-03-17T11:00:00+07:00",
    assignUserId: 2,
    isActive: true,
    reminderInMinute: null,
    handover: null,
    unit: {
      floorId: 8,
      buildingId: 1,
      projectId: 1,
      typeId: 50,
      name: "A8.01",
      fullUnitCode: "A8.01",
      code: "01",
      description: null,
      project: null,
      building: null,
      primaryUser: null,
      id: 100,
    },
    user: {
      phoneNumber: "",
      emailAddress: "leenguyen1608@yopmail.com",
      name: "Lee",
      surname: "Nguyễn",
      displayName: "Lee Nguyễn",
      userName: "0948044448",
      avatarUrl: null,
      identityNumber: "333444556",
      profilePictureId: "fb762c31-6ea0-9c04-9d63-3a187be28c28",
      gender: false,
      id: 1972,
    },
    assignUser: {
      phoneNumber: null,
      emailAddress: "adminpms@yopmail.com",
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      userName: "admin",
      avatarUrl: null,
      identityNumber: "094822444-12",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      gender: true,
      id: 2,
    },
    status: {
      nameId: "032d4ea7-6382-4361-b0f9-52c6954564b6",
      name: null,
      code: "COMPLETED",
      sortOrder: 0,
      colorCode: "#06C170",
      borderColorCode: "#E5FFF4",
      isIssueClosed: false,
      count: 0,
      id: 5,
    },
    creationTime: "2025-03-11T09:42:46.3697399Z",
    lastModificationTime: "2025-03-11T09:45:00.349883Z",
    creatorUser: {
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      phoneNumber: null,
      userName: "admin",
      emailAddress: "adminpms@yopmail.com",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      id: 2,
    },
    lastModifierUser: {
      name: "PMS",
      surname: "Support",
      displayName: "PMS Support",
      phoneNumber: null,
      userName: "admin",
      emailAddress: "adminpms@yopmail.com",
      profilePictureId: "31955fcb-e1f9-9682-b76f-3a187721e7f1",
      id: 2,
    },
    id: 8,
  },
]
