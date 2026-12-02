import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import { Card, Col, Collapse, Row } from "antd"
import FilterSelect from "@components/Filter/FilterSelect"
import { L } from "@lib/abpUtility"
import { useState } from "react"
import DataStackingPlan from "./DataStackingPlan"
const { Panel } = Collapse
interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
}

const StackingPlanFilter = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const {
      appDataStore: { projects, towersHasfilter },
    } = props
    const [filters, setFilters] = useState<any>()

    const [activeKeys, setActiveKeys] = useState<any[]>([])

    const onGetListTowerByProjectId = async (projectId: string) => {
      if (projectId) {
        await props.appDataStore.getListTowerWithFilter({
          projectId: projectId,
          getDataStackingPlan: true,
        })
      }
    }

    const renderFilterComponent = () => (
      <Row gutter={[8, 8]}>
        <Col sm={{ span: 12 }}>
          <FilterSelect
            allowClear={false}
            placeholder={L("STACKING_PLAN_FILTER_PROJECT")}
            value={filters?.projectId}
            onChange={(value) => {
              onGetListTowerByProjectId(value)
              setFilters({ ...filters, projectId: value })
            }}
            options={projects}
          />
        </Col>
      </Row>
    )

    return (
      <Card
        style={{
          // maxHeight: "90vh",
          height: "100%",
          overflowY: "auto",
        }}
      >
        {renderFilterComponent()}

        {filters?.projectId && (
          <Collapse
            bordered
            className="mt-1"
            activeKey={activeKeys}
            onChange={(keys) => setActiveKeys(keys)}
          >
            {towersHasfilter?.map((item: any) => {
              return (
                <Panel
                  forceRender
                  className="collapse-panel-cusstom"
                  header={<strong>{L(item?.name)}</strong>}
                  key={item?.id}
                >
                  <DataStackingPlan
                    projectId={filters?.projectId}
                    towerId={item?.id}
                  />
                </Panel>
              )
            })}
          </Collapse>
        )}
      </Card>
    )
  })
)
export default withRouter(StackingPlanFilter)
