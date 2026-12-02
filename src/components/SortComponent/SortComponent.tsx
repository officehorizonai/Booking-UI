import { Col, Row, Switch } from "antd"
import { useEffect, useState } from "react"
import {
  DragDropContext,
  Draggable,
  DropResult,
  Droppable,
} from "react-beautiful-dnd"
import "./index.less"
import { MenuOutlined, PercentageOutlined } from "@ant-design/icons"
import { ReactComponent as Dolar } from "@assets/icons/dolar.svg"
import { formatNumber } from "@lib/helper"

const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)

  return result
}

const SortComponent = ({ data, onChange }) => {
  const [sortItems, setSortItems] = useState(data || [])

  useEffect(() => {
    if (data) {
      setSortItems(data)
    }
  }, [data])

  const updateAndEmit = (items) => {
    const updated = items.map((item, index) => ({
      ...item,
      index,
    }))
    setSortItems(updated)
    onChange(updated)
  }

  const onDragEnd = ({ source: src, destination: des }: DropResult) => {
    if (!des || src.droppableId !== des.droppableId) return
    const reordered = reorder(sortItems, src.index, des.index)
    updateAndEmit(reordered)
  }

  return (
    <Row gutter={[16, 8]}>
      <Col sm={{ span: 24 }}>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="d-flex mt-3">
            <Droppable droppableId="sortItem" direction="vertical">
              {(providedSortItems) => (
                <div
                  style={{ flex: "0 1 100%" }}
                  ref={providedSortItems.innerRef}
                >
                  {(sortItems || []).map((item: any, inx) => (
                    <Draggable
                      key={`f-drag-${item.id}`}
                      draggableId={`f-${item.id}`}
                      index={inx}
                    >
                      {(dragProvided) => (
                        <div
                          className="sort-item mb-2 mr-1 d-flex"
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                        >
                          <MenuOutlined
                            style={{
                              color:
                                item?.type === "special"
                                  ? "#961212"
                                  : "#AC9D64",
                              fontSize: "20px",
                            }}
                            className="mr-2"
                          />
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              border:
                                item?.type === "special"
                                  ? "1px solid #961212"
                                  : "1px solid #ccc",
                              padding: "5px 10px",
                              width: "100%",
                              borderRadius: "5px",
                            }}
                            className="d-flex align-items-center"
                          >
                            <div className="d-flex">
                              <Switch
                                size="small"
                                checked={item.isSelect}
                                onChange={(checked) => {
                                  const newItems = [...sortItems]
                                  newItems[inx] = {
                                    ...newItems[inx],
                                    isSelect: checked,
                                  }
                                  updateAndEmit(newItems)
                                }}
                              />
                              <span className="ml-2">{item.name}</span>
                            </div>
                            <div className="d-flex align-items-center">
                              {item?.amount ? (
                                <Dolar />
                              ) : (
                                <PercentageOutlined
                                  style={{
                                    color:
                                      item?.type === "special"
                                        ? "#961212"
                                        : "#AC9D64",
                                  }}
                                />
                              )}
                              <span
                                className="ml-2"
                                style={{
                                  color:
                                    item?.type === "special"
                                      ? "#961212"
                                      : "#AC9D64",
                                }}
                              >
                                {item?.amount
                                  ? formatNumber(item.amount)
                                  : item?.percentage}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {providedSortItems.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </DragDropContext>
      </Col>
    </Row>
  )
}

export default SortComponent
