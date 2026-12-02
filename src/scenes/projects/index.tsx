import {
  CalendarFilled,
  LayoutOutlined,
  TableOutlined,
} from "@ant-design/icons"
import { isGranted, L } from "@lib/abpUtility"
import { Segmented } from "antd"
import _ from "lodash"
import { useEffect, useState } from "react"
import ProjectLayoutView from "./components/projectLayoutView"
import StackingPlan from "@scenes/stackingPlan"
import ProjectTableView from "./components/projectTableView"
import Stores from "@stores/storeIdentifier"
import { inject, observer } from "mobx-react"
import ProjectMasterStore from "@stores/master-data/projectMasterStore"
import MasterDataStore from "@stores/master-data/masterDataStore"
import { appPermissions } from "@lib/appconst"

const viewKeys = {
  grid: {
    value: "GRID",
    icon: <TableOutlined />,
  },
  layout: {
    value: "LAYOUT",
    icon: <LayoutOutlined />,
  },
  stackingPlan: {
    value: "STACKING_PLAN",
    icon: <CalendarFilled />,
  },
}
type IProps = {
  projectMasterStore: ProjectMasterStore
  masterDataStore: MasterDataStore
}
const ProjectsManagement = inject(
  Stores.ProjectMasterStore,
  Stores.MasterDataStore
)(
  observer(({ ...props }: IProps) => {
    const [viewActive, setViewActive] = useState(viewKeys.grid.value)
    const [projectId, setProjectId] = useState<any>(null)
    useEffect(() => {
      const fetchData = async () => {
        await Promise.all([
          props.projectMasterStore.getListTownShip({
            isInCludingProjects: true,
          }),
        ])
      }
      fetchData()
    }, [])
    const goToDetail = (id: any) => {
      if (isGranted(appPermissions.masterData.project.detail)) {
        setProjectId(id)
        setViewActive(viewKeys.layout.value)
      }
    }
    return (
      <div className="flex column h-100 w-100">
        <div className="bg-white flex space-between center-items p-2">
          <div className="text-size-24 text-semi-bold">
            {L("PROJECTS_TITLE_PROJECT")}
          </div>
          <Segmented
            size="large"
            value={viewActive}
            onChange={(value) => {
              setViewActive(value)
            }}
            options={Object.entries(viewKeys).map(([key, value]) => {
              return { key: value.value, value: value.value, icon: value.icon }
            })}
          />
        </div>
        <div className="flex flex-1 p-2 pb-0" style={{ minHeight: "50vh" }}>
          <div
            style={{
              display: viewActive === viewKeys.grid.value ? "block" : "none",
            }}
            className="w-100 h-100"
          >
            <ProjectTableView gotoDetail={(id) => goToDetail(id)} />
          </div>
          <div
            className="w-100 h-100"
            style={{
              display: viewActive === viewKeys.layout.value ? "block" : "none",
            }}
          >
            <ProjectLayoutView projectId={projectId} />
          </div>

          <div
            className="w-100 h-100"
            style={{
              display:
                viewActive === viewKeys.stackingPlan.value ? "block" : "none",
            }}
          >
            <StackingPlan />
          </div>
        </div>
      </div>
    )
  })
)
export default ProjectsManagement
