import {
  Count,
  HtmlEditor,
  Image,
  Inject,
  Link,
  QuickToolbar,
  Resize,
  RichTextEditorComponent,
  Toolbar,
} from "@syncfusion/ej2-react-richtexteditor"
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react"

export interface SyncfusionRichTextProps {
  value?: string
  disabled?: boolean
  isNotEdit?: boolean
  onChange?: (value: string) => void
}

export interface SyncfusionRichTextRef {
  insertText: (text: string) => void
  focus: () => void
  getValue: () => string
  setValue: (text: string) => void
}

const SyncfusionRichTextTemplate = forwardRef<
  SyncfusionRichTextRef,
  SyncfusionRichTextProps
>(({ value, disabled, isNotEdit, onChange }, ref) => {
  const rteRef = useRef<RichTextEditorComponent>(null)
  const [currentValue, setCurrentValue] = useState(value || "")
  const selectionRef = useRef<Range | null>(null)

  // Sync value từ props
  useEffect(() => {
    setCurrentValue(value || "")
  }, [value])

  // Lưu selection khi user gõ hoặc click
  const handleSelectionChange = () => {
    const sel = document.getSelection()
    if (sel && sel.rangeCount > 0) {
      selectionRef.current = sel.getRangeAt(0).cloneRange()
    }
  }

  const handleEditorCreated = () => {
    const editor = rteRef.current?.contentModule?.getEditPanel?.()
    if (editor) {
      editor.addEventListener("keyup", handleSelectionChange)
      editor.addEventListener("mouseup", handleSelectionChange)
    }
  }

  useImperativeHandle(ref, () => ({
    getValue: () => currentValue,
    setValue: (val: string) => {
      if (rteRef.current) {
        rteRef.current.value = val
        setCurrentValue(val)
      }
    },
    focus: () => {
      rteRef.current?.focusIn()
    },
    insertText: (text: string) => {
      const rte = rteRef.current
      if (!rte) return

      rte.focusIn()
      const range = selectionRef.current
      if (range) {
        const sel = document.getSelection()
        if (!sel) return

        sel.removeAllRanges()
        sel.addRange(range)

        // Chèn text
        range.deleteContents()
        range.insertNode(document.createTextNode(text))
        range.collapse(false)

        sel.removeAllRanges()
        sel.addRange(range)

        // Cập nhật state
        const editor = rte.contentModule?.getEditPanel?.()
        if (editor) {
          const html = editor.innerHTML
          setCurrentValue(html)
          onChange?.(html)
        }

        // Lưu selection mới
        selectionRef.current = range.cloneRange()
      }
    },
  }))

  return (
    <RichTextEditorComponent
      ref={rteRef}
      enabled={!disabled}
      readonly={isNotEdit}
      value={currentValue}
      height={550}
      created={handleEditorCreated}
      change={(e) => {
        setCurrentValue(e?.value || "")
        onChange?.(e?.value || "")
      }}
    >
      <Inject
        services={[
          Link,
          Image,
          HtmlEditor,
          Toolbar,
          QuickToolbar,
          Count,
          Resize,
        ]}
      />
    </RichTextEditorComponent>
  )
})

export default SyncfusionRichTextTemplate
