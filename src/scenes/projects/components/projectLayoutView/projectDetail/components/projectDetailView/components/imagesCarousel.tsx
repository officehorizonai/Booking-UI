import React, { useState, useEffect, useRef } from "react"
import { Carousel, Image, Spin, Empty, Card } from "antd"
import FileStore from "@stores/common/fileStore"
import { inject, observer } from "mobx-react"
import Stores from "@stores/storeIdentifier"
import withRouter from "@components/Layout/Router/withRouter"
import { LeftOutlined, RightOutlined } from "@ant-design/icons"

interface ImagesProps {
  fileStore: FileStore

  uniqueId: string
}

const ImagesCarousel: React.FC<ImagesProps> = inject(Stores.FileStore)(
  observer(({ uniqueId, ...props }) => {
    const [imageList, setImageList] = useState<any[]>([])
    const [loading, setLoading] = useState<boolean>(false)
    const [currentIndex, setCurrentIndex] = useState(0)
    const carouselRef = useRef<any>(null)
    useEffect(() => {
      const fetchImages = async () => {
        setLoading(true)
        try {
          initFiles()
        } catch (error) {
          setImageList([])
        } finally {
          setLoading(false)
        }
      }
      if (uniqueId) fetchImages()
    }, [uniqueId])
    const initFiles = async () => {
      if (!uniqueId) {
        setImageList([])
        return
      }

      await props.fileStore.getFiles(uniqueId)
      setImageList(props.fileStore.currentFiles)
    }
    const handleAfterChange = (index: number) => {
      setCurrentIndex(index)
    }
    const handlePrev = () => {
      carouselRef.current?.prev()
    }

    const handleNext = () => {
      carouselRef.current?.next()
    }
    return (
      <Card>
        {loading ? (
          <Spin style={{ width: "100%", margin: "40px 0" }} />
        ) : imageList.length === 0 ? (
          <Empty description="Không có ảnh" />
        ) : (
          <>
            <Carousel ref={carouselRef} afterChange={handleAfterChange}>
              {imageList.map((item, index) => (
                <div key={index}>
                  <div
                    style={{
                      overflow: "hidden",
                    }}
                  >
                    <Image
                      src={item.url}
                      alt={item.title}
                      height={200}
                      width="100%"
                      style={{ objectFit: "cover", borderRadius: 8 }}
                    />
                  </div>
                </div>
              ))}
            </Carousel>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginTop: 8,
                color: "#999",
              }}
            >
              <LeftOutlined
                style={{
                  marginRight: 16,
                }}
                onClick={() => {
                  handlePrev()
                }}
              />
              <span style={{ fontSize: 16 }}>
                {currentIndex + 1}/{imageList.length}
              </span>
              <RightOutlined
                style={{
                  marginLeft: 16,
                }}
                onClick={() => {
                  handleNext()
                }}
              />
            </div>
          </>
        )}
      </Card>
    )
  })
)

export default withRouter(ImagesCarousel)
