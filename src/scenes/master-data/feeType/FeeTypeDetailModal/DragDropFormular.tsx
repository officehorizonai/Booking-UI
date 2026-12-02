import { Col, Row, Badge } from "antd"
import { useEffect, useState } from "react"
import {
  DragDropContext,
  Draggable,
  DropResult,
  Droppable,
} from "react-beautiful-dnd"

const reorder = (list, startIndex, endIndex) => {
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)
  return result
}

const DragDropFormular = ({ data, onChange }) => {
  const [sortItems, setSortItems] = useState(data || [])
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null)

  useEffect(() => {
    setSortItems(data || [])
  }, [data])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Delete" && selectedIndex !== null) {
        const updated = [...sortItems]
        updated.splice(selectedIndex, 1)
        updateAndEmit(updated)
        setSelectedIndex(null)
      }
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [sortItems, selectedIndex])

  const updateAndEmit = (items) => {
    const updated = items.map((item, index) => ({
      ...item,
      index,
    }))
    setSortItems(updated)
    onChange(updated)
  }

  const onDragEnd = ({ source, destination }: DropResult) => {
    if (!destination || source.droppableId !== destination.droppableId) return
    const reordered = reorder(sortItems, source.index, destination.index)
    updateAndEmit(reordered)
  }

  return (
    <Row gutter={[16, 8]}>
      <Col sm={{ span: 24 }}>
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="d-flex">
            <Droppable droppableId="sortItem" direction="horizontal">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  style={{ display: "flex", flexWrap: "wrap" }}
                >
                  {sortItems.map((item, inx) => (
                    <Draggable
                      key={`f-drag-${inx}`}
                      draggableId={`f-${inx}`}
                      index={inx}
                    >
                      {(dragProvided) => (
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                          onClick={() => setSelectedIndex(inx)}
                          style={{
                            ...dragProvided.draggableProps.style,
                            outline:
                              selectedIndex === inx
                                ? "2px solid #1890ff"
                                : "none",
                            borderRadius: 4,
                            margin: "2px",
                          }}
                        >
                          <Badge count="">
                            {item?.id ? (
                              <span
                                style={{
                                  backgroundColor: "#FFF5D6",
                                  borderRadius: "5px",
                                  padding: "2px 6px",
                                  display: "inline-block",
                                }}
                              >
                                [{item.name}]
                              </span>
                            ) : (
                              <span
                                style={{
                                  padding: "2px 4px",
                                  display: "inline-block",
                                }}
                              >
                                {item?.name}
                              </span>
                            )}
                          </Badge>
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </div>
        </DragDropContext>
      </Col>
    </Row>
  )
}

export default DragDropFormular
