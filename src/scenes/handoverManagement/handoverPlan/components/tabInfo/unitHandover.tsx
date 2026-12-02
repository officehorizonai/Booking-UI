import React, { useEffect, useState } from "react"
import "./unitHandover.less"
import { Checkbox } from "antd"
import withRouter from "@components/Layout/Router/withRouter"
type Props = {
  towers: any[]
  disabled: boolean
  onChange?: (value) => void
}

const UnitHandover = (props: Props) => {
  const [checkedUnits, setCheckedUnits] = useState<{
    [floorKey: string]: number[]
  }>({})

  useEffect(() => {
    const selectedUnitIds = Object.values(checkedUnits).flat()
    props.onChange && props.onChange(selectedUnitIds)
  }, [checkedUnits])

  const handleCheckAll = (floorKey: any, unitIds: any[], checked: boolean) => {
    setCheckedUnits((prev) => ({
      ...prev,
      [floorKey]: checked ? unitIds : [],
    }))
  }

  const handleChangeGroup = (floorKey: string, values: number[]) => {
    setCheckedUnits((prev) => ({
      ...prev,
      [floorKey]: values,
    }))
  }

  return (
    <div className="tower-units">
      {props.towers?.map((tower, towerIndex) => {
        const totalUnits = tower.floors.reduce(
          (sum, floor) => sum + floor.units.length,
          0
        )
        return (
          <div className="tower" key={towerIndex}>
            <div className="tower-title">
              {tower.name} ({totalUnits} Sản Phẩm)
            </div>
            {tower.floors.map((floor, floorIndex) => {
              const floorKey = `${towerIndex}-${floorIndex}`
              const unitIds = floor.units.map((u: any) => u.id)
              const checked = checkedUnits[floorKey]?.length === unitIds.length
              const indeterminate =
                checkedUnits[floorKey]?.length > 0 &&
                checkedUnits[floorKey]?.length < unitIds.length
              return (
                <div className="floor" key={floorIndex}>
                  <Checkbox
                    indeterminate={indeterminate}
                    checked={checked}
                    disabled={props.disabled}
                    onChange={(e) =>
                      handleCheckAll(floorKey, unitIds, e.target.checked)
                    }
                  >
                    <div className="floor-name">{floor.floorName}</div>
                  </Checkbox>

                  <Checkbox.Group
                    className="full-width unit-grid"
                    value={checkedUnits[floorKey] || []}
                    disabled={props.disabled}
                    onChange={(vals) =>
                      handleChangeGroup(floorKey, vals as number[])
                    }
                  >
                    {floor.units.map((unit) => (
                      <Checkbox key={unit.id} value={unit.id}>
                        {unit.unitName}
                      </Checkbox>
                    ))}
                  </Checkbox.Group>
                </div>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}

export default withRouter(UnitHandover)
