import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import AppDataStore from "@stores/appDataStore"
import BookingStore from "@stores/booking/bookingStore"
import { Col, Collapse, Row, Select } from "antd"
import { L } from "@lib/abpUtility"
import { useEffect, useState } from "react"
import FloorMapData from "./components/FloorMapData"
import { checkTTimeEnd, RenderDateRemaining, useIsMobile } from "@lib/helper"
import appDataService from "@services/appDataService"
const { Panel } = Collapse
interface IProps {
  bookingStore: BookingStore
  appDataStore: AppDataStore
  cartId: number
  tabKey?: string
  tabActive?: string
  fromModule: string
}

const FloorMapFilter = inject(
  Stores.BookingStore,
  Stores.AppDataStore
)(
  observer((props: IProps) => {
    const {
      appDataStore: { carts },
    } = props

    const [filters, setFilters] = useState({
      isActive: true,
      cartId: props.cartId ? props.cartId : carts[0]?.id,
    })
    const [towersInCart, setTowersInCart] = useState([])
    const [endBooking, setEndBooking] = useState<any>(undefined)
    const [activeKeys, setActiveKeys] = useState<any[]>([])
    const isMobile = useIsMobile()

    useEffect(() => {
      if (props.tabActive === props.tabActive) {
        onSelectCartId(props.cartId ?? carts[0]?.id)
      }
    }, [props.cartId, props.tabActive, props.tabKey])

    useEffect(() => {
      if (filters?.cartId) {
        setEndBooking(
          carts.find((cart) => cart.id === filters.cartId)?.endShowCart
        )
      } else {
        setEndBooking(undefined)
      }
    }, [filters?.cartId])

    const getListTowerByProject = async () => {
      const towers = await appDataService.GetListTower({
        getDataStackingPlan: true,
      })
      return towers ?? []
    }

    const onSelectCartId = async (cartId) => {
      if (cartId) {
        const projectId = carts.find((cart) => cart?.id === cartId)?.projectId
        if (projectId) {
          const towers = await getListTowerByProject()
          const listTower = towers?.filter(
            (tower) => tower?.projectId === projectId
          )

          // mở hết khi đổi project
          setActiveKeys(listTower.map((t) => String(t.id)))

          setTowersInCart(listTower)
        } else {
          setTowersInCart([])
        }

        setFilters((prev) => ({ ...prev, cartId: cartId }))
      }
    }
    const handleFilterChange = async (newFilter) => {
      setFilters((prevFilters) => {
        const updatedFilters = { ...prevFilters, ...newFilter }
        return updatedFilters
      })
    }

    const renderFilterComponent = () => (
      <Row gutter={[0, 8]}>
        <Col sm={{ span: 12 }}>
          <Select
            allowClear={false}
            placeholder={L("FLOOR_MAP_FILTER_CART")}
            value={filters.cartId}
            className="w-100"
            onChange={(value) => {
              onSelectCartId(value)
              handleFilterChange({ cartId: value })
            }}
            disabled={props.cartId ? true : false}
            options={carts.map((item) => ({
              id: item?.id,
              value: item?.id,
              label: (
                <div>
                  <span>{item?.name}</span> -
                  <span className="font-semibold">
                    {L("PROJECT")}: {item?.project?.projectName ?? "--"}
                  </span>
                </div>
              ),
            }))}
          />
        </Col>
        <Col sm={{ span: 12 }} className="flex center-items right-content">
          <div className="card-remaining">
            {endBooking && <RenderDateRemaining expiryDate={endBooking} />}
          </div>
        </Col>
      </Row>
    )

    return (
      <div
        style={{
          // maxHeight: "90vh",
          height: "100%",
          overflowY: "auto",
        }}
      >
        {renderFilterComponent()}
        <Collapse
          bordered
          className={isMobile ? "collapse-detail-mobile" : "mt-1"}
          activeKey={activeKeys}
          onChange={(keys) => setActiveKeys(keys)}
        >
          {/* Kiểm tra từ module khác "CART", thì mới kiểm tra endBooking */}
          {props.fromModule !== "CART" &&
            !checkTTimeEnd(endBooking) &&
            towersInCart?.map((item: any) => {
              return (
                <Panel
                  forceRender
                  className="collapse-panel-cusstom"
                  header={<strong>{L(item?.name)}</strong>}
                  key={item?.id}
                >
                  <FloorMapData
                    key={item?.id}
                    cartId={filters?.cartId}
                    towerId={item?.id}
                    towerName={item?.name}
                    tabKey={props.tabKey}
                    tabActive={props.tabActive}
                  />
                </Panel>
              )
            })}
          {/* Nếu từ module là "CART", bỏ qua kiểm tra endBooking và hiển thị luôn các tower */}
          {props.fromModule === "CART" &&
            towersInCart?.map((item: any) => {
              return (
                <Panel
                  forceRender
                  className="collapse-panel-cusstom"
                  header={<strong>{L(item?.name)}</strong>}
                  key={item?.id}
                >
                  <FloorMapData
                    key={item?.id}
                    cartId={filters?.cartId}
                    towerId={item?.id}
                    towerName={item?.name}
                    tabKey={props.tabKey}
                    tabActive={props.tabActive}
                  />
                </Panel>
              )
            })}
        </Collapse>
      </div>
    )
  })
)
export default withRouter(FloorMapFilter)
