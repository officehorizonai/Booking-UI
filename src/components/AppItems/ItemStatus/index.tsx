import React from "react"
import { hexToRGB } from "@lib/helper"

interface ItemStatusProps {
  color: string
  classname?: string
}

const ItemStatus: React.FC<ItemStatusProps> = ({ color, classname = "" }) => {
  const backgroundColor = `rgba(${hexToRGB(color)}, .2)`
  const borderColor = `rgba(${hexToRGB(color)}, 1)`

  return (
    <div className={`flex center-items gap-1 ${classname}`}>
      <span
        style={{
          width: "0.55rem",
          height: "0.55rem",
          borderRadius: "50%",
          backgroundColor,
          border: `1px solid ${borderColor}`,
        }}
      ></span>
    </div>
  )
}

export default ItemStatus
