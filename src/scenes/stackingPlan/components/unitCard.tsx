import React from "react"
import { ShoppingCartOutlined } from "@ant-design/icons"
import withRouter from "@components/Layout/Router/withRouter"
import { UnitStatusInInqueueBookingEnum } from "@lib/enum"
import { formatNumber } from "@lib/helper"

interface IProps {
  goToDetail: (unitId) => void
  unit: any
  unitStatus?: any
}

const UnitCard = React.memo(
  ({ unit, goToDetail, unitStatus = [], ...props }: IProps) => {
    const currentStatus = unitStatus.find(
      (status) => status.id === unit.statusId
    )
    return (
      <>
        <div
          onClick={() => goToDetail(unit?.id)}
          className={`unit-card `}
          style={{
            color: currentStatus?.color ?? "#000",
            backgroundColor: currentStatus?.backgroundColor ?? "#fff",
            borderColor: currentStatus?.borderColor ?? "#000",
          }}
        >
          <div className="text-row-space-between">
            <div className="code">{unit?.unitName ?? "--"}</div>
          </div>
          <div className="flex text-row-space-between baseline-items">
            {unit?.maT_GROUP1 === "X02" && (
              <div className="price">
                {unit.price !== null ? formatNumber(unit.price) : ""}
              </div>
            )}
            {unit?.maT_GROUP1 === "X01" && (
              <div className="price">
                {unit.price !== null
                  ? formatNumber(unit.price + unit?.thueVAT)
                  : ""}
              </div>
            )}
          </div>

          <div className="cart flex justify-content-between items-center">
            <div className="text-row-space-between">
              {unit?.maT_GROUP1 === "X01" && unit.dienTichKV && (
                <div className="area">
                  {formatNumber(unit.dienTichKV)}
                  m²
                </div>
              )}
              {unit?.maT_GROUP1 === "X02" && unit.usableSize && (
                <div className="area">
                  {formatNumber(unit.usableSize)}
                  m²
                </div>
              )}
            </div>

            {unit.statusId === UnitStatusInInqueueBookingEnum.BOOKED &&
            unit?.totalCart > 0 ? (
              <div>
                <ShoppingCartOutlined /> <span>{unit?.totalCart}</span>
              </div>
            ) : (
              <div></div>
            )}
          </div>
        </div>
      </>
    )
  }
)
export default withRouter(UnitCard)
