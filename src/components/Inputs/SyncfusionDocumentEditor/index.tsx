import { registerLicense } from "@syncfusion/ej2-base"
import {
  DocumentEditorContainerComponent,
  Inject,
  Toolbar,
} from "@syncfusion/ej2-react-documenteditor"
import React, {
  Component,
  ErrorInfo,
  ReactNode,
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react"
import "../../../styles/syncfusion.css"

registerLicense(process.env.REACT_APP_SYNCFUTION_LICENSE_KEY || "")

interface SyncfusionDocumentEditorProps {
  value?: string
  onChange?: (value: any) => void
  height?: number | string
  readonly?: boolean
  enableToolbar?: boolean
  className?: string
  style?: React.CSSProperties
}

export interface SyncfusionDocumentEditorRef {
  getValue: () => string
  setValue: (value: string) => void
  insertText: (text: string) => void
  focus: () => void
  openDocument: (documentData: any) => void
  saveAsBlob: (format: string) => Promise<Blob>
  print: () => void
  executeCommand: (command: string, value?: any) => void
}

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode
  fallback?: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
}

class DocumentEditorErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(
      "DocumentEditor Error Boundary caught an error:",
      error,
      errorInfo
    )
  }

  render() {
    return this.props.children
  }
}

const SyncfusionDocumentEditor = forwardRef<
  SyncfusionDocumentEditorRef,
  SyncfusionDocumentEditorProps
>(
  (
    {
      value = "",
      onChange,
      height = 600,
      readonly = false,
      enableToolbar = true,
      className = "",
    },
    ref
  ) => {
    const docEditorRef = useRef<DocumentEditorContainerComponent>(null)
    const isInitializedRef = useRef(false)
    const currentValueRef = useRef<string>("")

    // Expose methods through ref
    useImperativeHandle(
      ref,
      () => ({
        getValue: () => {
          try {
            if (docEditorRef.current?.documentEditor) {
              const content = docEditorRef.current.documentEditor.serialize()
              return content
            }
            return ""
          } catch (error) {
            console.error("Error getting document value:", error)
            return ""
          }
        },
        setValue: (value: string) => {
          try {
            if (docEditorRef.current?.documentEditor) {
              docEditorRef.current.documentEditor.open(value)
            }
          } catch (error) {
            console.error("Error setting document value:", error)
          }
        },
        insertText: (text: string) => {
          try {
            if (docEditorRef.current?.documentEditor) {
              docEditorRef.current.documentEditor.editor.insertText(text)
            }
          } catch (error) {
            console.error("Error inserting text:", error)
          }
        },
        focus: () => {
          try {
            if (docEditorRef.current?.documentEditor) {
              docEditorRef.current.documentEditor.focusIn()
            }
          } catch (error) {
            console.error("Error focusing document:", error)
          }
        },
        openDocument: (documentData: any) => {
          try {
            if (docEditorRef.current?.documentEditor) {
              docEditorRef.current.documentEditor.open(documentData)
            }
          } catch (error) {
            console.error("Error opening document:", error)
          }
        },
        saveAsBlob: async (format: string): Promise<Blob> => {
          try {
            if (docEditorRef.current?.documentEditor) {
              // Cast format to proper type
              return await docEditorRef.current.documentEditor.saveAsBlob(
                format as any
              )
            }
            throw new Error("Document editor not available")
          } catch (error) {
            console.error("Error saving as blob:", error)
            throw error
          }
        },
        print: () => {
          try {
            if (docEditorRef.current?.documentEditor) {
              docEditorRef.current.documentEditor.print()
            }
          } catch (error) {
            console.error("Error printing document:", error)
          }
        },
        executeCommand: (command: string, value?: any) => {
          try {
            if (
              docEditorRef.current?.documentEditor &&
              docEditorRef.current.documentEditor.editor
            ) {
              // Use the editor's available methods instead of executeCommand
              switch (command) {
                case "Bold":
                  docEditorRef.current.documentEditor.editor.toggleBold()
                  break
                case "Italic":
                  docEditorRef.current.documentEditor.editor.toggleItalic()
                  break
                case "Underline":
                  docEditorRef.current.documentEditor.editor.toggleUnderline()
                  break
                default:
                  console.warn(`Command '${command}' is not supported`)
              }
            }
          } catch (error) {
            console.error("Error executing command:", error)
          }
        },
      }),
      []
    )

    useEffect(() => {
      if (value && docEditorRef.current?.documentEditor) {
        try {
          // Only update if the value has actually changed and avoid during typing
          if (currentValueRef.current !== value) {
            currentValueRef.current = value
            docEditorRef.current.documentEditor.open(value)
          }
        } catch (error) {
          console.error("Error opening document in useEffect:", error)
        }
      }
    }, [value])

    const handleCreated = () => {
      try {
        if (docEditorRef.current?.documentEditor) {
          isInitializedRef.current = true
          if (readonly) {
            docEditorRef.current.documentEditor.isReadOnly = readonly
          }
          if (value) {
            currentValueRef.current = value
            docEditorRef.current.documentEditor.open(value)
          }
        }
      } catch (error) {
        console.error("Error opening document on created:", error)
      }
    }

    const handleContentChange = () => {
      try {
        if (
          onChange &&
          docEditorRef.current?.documentEditor &&
          isInitializedRef.current
        ) {
          // Debounce để tránh trigger quá nhiều lần
          setTimeout(() => {
            if (docEditorRef.current?.documentEditor) {
              const content = docEditorRef.current.documentEditor.serialize()
              // Chỉ trigger onChange nếu content thực sự thay đổi
              if (content !== currentValueRef.current) {
                currentValueRef.current = content
                onChange(content)
              }
            }
          }, 300) // Tăng debounce time để tránh cursor jumping
        }
      } catch (error) {
        console.error("Error handling content change:", error)
      }
    }

    return (
      <DocumentEditorErrorBoundary>
        <div className={className || ""}>
          <DocumentEditorContainerComponent
            ref={docEditorRef}
            height={typeof height === "number" ? `${height}px` : height}
            enableToolbar={enableToolbar}
            created={handleCreated}
            contentChange={handleContentChange}
            serviceUrl={
              "https://ej2services.syncfusion.com/production/web-services/api/documenteditor/"
            }
          >
            <Inject services={[Toolbar]} />
          </DocumentEditorContainerComponent>
        </div>
      </DocumentEditorErrorBoundary>
    )
  }
)
export default SyncfusionDocumentEditor
