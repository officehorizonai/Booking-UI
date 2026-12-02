import React, { useEffect, useMemo, useState } from "react"
import { Badge, Collapse, Empty, Input } from "antd"

import _ from "lodash"
import withRouter from "@components/Layout/Router/withRouter"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import ProjectDetail from "./projectDetail"
import { isGranted, L } from "@lib/abpUtility"
import { MinusCircleOutlined, PlusCircleOutlined } from "@ant-design/icons"
import { appPermissions } from "@lib/appconst"
const { Search } = Input
const { Panel } = Collapse

type IProps = {
  projectMasterStore: ProjectMasterStore
  projectId?: any
}

const ProjectsLayoutView = inject(Stores.ProjectMasterStore)(
  observer(({ projectMasterStore, projectId, ...props }: IProps) => {
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
      null
    )
    const [activeKeyCollapse, setActiveKeyCollapse] = useState<any[]>([])
    const [searchText, setSearchText] = useState<string>("")

    useEffect(() => {
      setSelectedProjectId(projectId || null)
    }, [projectId])

    const projectsData: any = useMemo(() => {
      if (
        Array.isArray(projectMasterStore.townshipsForAdmin) &&
        projectMasterStore.townshipsForAdmin.length > 0
      ) {
        const data = projectMasterStore.townshipsForAdmin

        if (!searchText) {
          return data
        }

        // Lọc townships có chứa projects phù hợp với từ khóa tìm kiếm
        return data
          .map((township) => ({
            ...township,
            projects:
              township?.projects?.filter((project) => {
                const searchLower = searchText.toLowerCase()
                return (
                  project?.projectName?.toLowerCase().includes(searchLower) ||
                  project?.projectCode?.toLowerCase().includes(searchLower)
                )
              }) || [],
          }))
          .filter((township) => township.projects.length > 0)
      }
      return []
    }, [projectMasterStore.townshipsForAdmin, searchText])

    const handleSelect = (key: string) => {
      setSelectedProjectId(key)
    }

    const onCollapChange = (value) => {
      setActiveKeyCollapse(value)
    }

    const handleSearch = (value: string) => {
      setSearchText(value)
      // Mở rộng tất cả collapse khi có tìm kiếm
      if (value) {
        setActiveKeyCollapse(projectsData.map((_, index) => index))
      }
    }

    return (
      <div className="flex h-100 w-100">
        <div
          className="flex column h-100"
          style={{
            width: 260,
            background: "#fff",
            borderRight: "1px solid #eee",
            padding: 4,
          }}
        >
          <Search
            placeholder={L("FILTER_PROJECT_NAME")}
            allowClear
            className="mb-2"
            onChange={(e) => handleSearch(e.target.value)}
            onSearch={handleSearch}
          />
          <div style={{ overflowY: "auto" }}>
            <Collapse
              activeKey={activeKeyCollapse}
              onChange={onCollapChange}
              className="tree-colapse"
              ghost
              expandIcon={({ isActive }) => {
                return isActive ? (
                  <MinusCircleOutlined />
                ) : (
                  <PlusCircleOutlined />
                )
              }}
            >
              {projectsData.map((township, i) => (
                <Panel
                  key={i}
                  showArrow={township?.projects?.length > 0 ? true : false}
                  header={
                    <span
                      className="text-truncate-1"
                      style={{
                        marginLeft: township?.projects?.length > 0 ? 0 : 24,
                      }}
                      title={township.name}
                    >
                      <Badge
                        status={`${township.isActive ? "success" : "error"}`}
                      />{" "}
                      <strong>[{township.name}]</strong>
                    </span>
                  }
                >
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 8 }}
                  >
                    {township?.projects?.map((project, i) => {
                      const isSelected = selectedProjectId === project?.id
                      return (
                        <div
                          key={i}
                          onClick={() => handleSelect(project?.id)}
                          className={`ml-4 p-1 pointer flex center-items gap-1 rounded-lg ${
                            isSelected ? "bg-selected" : ""
                          } `}
                        >
                          <Badge
                            status={`${project.isActive ? "success" : "error"}`}
                          />
                          <span>
                            [{project?.projectCode}] {project?.projectName}
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </Panel>
              ))}
            </Collapse>
          </div>
        </div>
        <div
          className=" flex column gap-2 flex-1"
          style={{ maxWidth: "calc(100% - 260px)" }}
        >
          {selectedProjectId ? (
            isGranted(appPermissions.masterData.project.detail) && (
              <ProjectDetail projectId={selectedProjectId} />
            )
          ) : (
            <Empty />
          )}
        </div>
      </div>
    )
  })
)
export default withRouter(ProjectsLayoutView)
