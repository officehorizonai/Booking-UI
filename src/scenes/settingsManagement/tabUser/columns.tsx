import { L } from "@lib/abpUtility"
import * as React from "react"
import AppConst from "@lib/appconst"
import { Tag } from "antd"
import SystemHistoryColumn from "@components/DataTable/sysyemColumn"
const { align } = AppConst

const columns = (actionColumn?) => {
  const data = [
    actionColumn,
    {
      title: L("EMAIL_ADDRESS"),
      dataIndex: "emailAddress",
      key: "emailAddress",
      ellipsis: false,
      width: 150,
      render: (text: string) => <>{text}</>,
    },
    {
      title: L("TEAM"),
      dataIndex: "userOrganizationUnit",
      key: "userOrganizationUnit",
      align: align.center,
      width: 130,
      render: (userOrganizationUnit) => (
        <>
          {userOrganizationUnit?.map((item, index) => (
            <Tag key={index} color={item?.isHead ? "purple " : "purple"}>
              {item?.organizationUnitName}
            </Tag>
          )) ?? []}
        </>
      ),
    },
    {
      title: L("AGENCY_MASTER"),
      dataIndex: "agencyMaster",
      key: "agencyMaster",
      ellipsis: false,
      width: 300,
      render: (agencyMaster) => <>{agencyMaster?.name}</>,
    },
    {
      title: L("ROLE"),
      dataIndex: "roleNames",
      key: "roleNames",
      width: 250,

      render: (roleNames) => (
        <>
          {roleNames?.map((item, index) => (
            <Tag key={index} color="blue">
              {item}
            </Tag>
          )) ?? []}
        </>
      ),
    },
    {
      title: L("PROJECT"),
      dataIndex: "assignedProjects",
      key: "assignedProjects",
      align: align.left,
      width: 300,
      render: (assignedProjects) => (
        <div className="text-truncate-2">{assignedProjects}</div>
      ),
    },

    SystemHistoryColumn,
  ]

  return data
}

export default columns
