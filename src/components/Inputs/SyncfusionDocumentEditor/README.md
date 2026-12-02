# Syncfusion Document Editor Component

Component React wrapper cho Syncfusion DocumentEditorContainerComponent với TypeScript support. Cung cấp tính năng editing tài liệu Word-like mạnh mẽ.

## Installation

Trước tiên, bạn cần cài đặt Syncfusion packages:

```bash
npm install @syncfusion/ej2-react-richtexteditor @syncfusion/ej2-base @syncfusion/ej2-inputs @syncfusion/ej2-lists @syncfusion/ej2-popups @syncfusion/ej2-buttons @syncfusion/ej2-navigations @syncfusion/ej2-splitbuttons
```

## Usage

### Basic Usage

```tsx
import React, { useRef } from "react"
import SyncfusionRichTextEditor, {
  SyncfusionRichTextEditorRef,
} from "@components/Inputs/SyncfusionDocumentEditor"

const MyComponent = () => {
  const editorRef = useRef<SyncfusionRichTextEditorRef>(null)
  const [content, setContent] = useState("")

  const handleChange = (value: string) => {
    setContent(value)
  }

  const insertText = () => {
    editorRef.current?.insertText("Hello World!")
  }

  return (
    <div>
      <SyncfusionRichTextEditor
        ref={editorRef}
        value={content}
        onChange={handleChange}
        height={400}
        placeholder="Nhập nội dung của bạn..."
      />
      <button onClick={insertText}>Insert Text</button>
    </div>
  )
}
```

### With Form Integration

```tsx
import { Form } from "antd"
import SyncfusionRichTextEditor from "@components/Inputs/SyncfusionDocumentEditor"

const FormExample = () => {
  const [form] = Form.useForm()

  return (
    <Form form={form}>
      <Form.Item
        name="content"
        label="Nội dung"
        rules={[{ required: true, message: "Vui lòng nhập nội dung" }]}
      >
        <SyncfusionRichTextEditor height={300} placeholder="Nhập nội dung..." />
      </Form.Item>
    </Form>
  )
}
```

## Props

| Prop              | Type                      | Default              | Description                     |
| ----------------- | ------------------------- | -------------------- | ------------------------------- |
| `value`           | `string`                  | `''`                 | Giá trị HTML content của editor |
| `onChange`        | `(value: string) => void` | -                    | Callback khi content thay đổi   |
| `placeholder`     | `string`                  | `'Nhập nội dung...'` | Placeholder text                |
| `height`          | `number \| string`        | `300`                | Chiều cao của editor            |
| `readonly`        | `boolean`                 | `false`              | Chế độ chỉ đọc                  |
| `toolbarSettings` | `object`                  | -                    | Cấu hình toolbar tùy chỉnh      |
| `enableTabKey`    | `boolean`                 | `true`               | Cho phép sử dụng phím Tab       |
| `showCharCount`   | `boolean`                 | `false`              | Hiển thị số ký tự               |
| `maxLength`       | `number`                  | -                    | Giới hạn số ký tự               |
| `className`       | `string`                  | -                    | CSS class name                  |
| `style`           | `React.CSSProperties`     | -                    | Inline styles                   |

## Ref Methods

| Method                                         | Parameters         | Description                 |
| ---------------------------------------------- | ------------------ | --------------------------- |
| `getValue()`                                   | -                  | Lấy HTML content hiện tại   |
| `setValue(value: string)`                      | `value`            | Set HTML content            |
| `insertText(text: string)`                     | `text`             | Chèn text vào vị trí cursor |
| `insertHtml(html: string)`                     | `html`             | Chèn HTML vào vị trí cursor |
| `focus()`                                      | -                  | Focus vào editor            |
| `getSelection()`                               | -                  | Lấy selection hiện tại      |
| `executeCommand(command: string, value?: any)` | `command`, `value` | Thực thi command            |

## Custom Toolbar

```tsx
const customToolbar = {
  items: [
    'Bold', 'Italic', 'Underline', '|',
    'FontName', 'FontSize', 'FontColor', '|',
    'Formats', 'Alignments', '|',
    'NumberFormatList', 'BulletFormatList', '|',
    'CreateLink', 'Image', '|',
    'SourceCode', 'Undo', 'Redo'
  ]
}

<SyncfusionRichTextEditor
  toolbarSettings={customToolbar}
  // other props...
/>
```

## Examples

### Insert Field at Cursor

```tsx
const handleInsertField = (fieldName: string) => {
  const fieldTag = `{${fieldName}}`
  editorRef.current?.insertText(fieldTag)
}
```

### Get Content

```tsx
const handleSave = () => {
  const content = editorRef.current?.getValue()
  console.log("Editor content:", content)
}
```

## Features

- ✅ Full Syncfusion RichTextEditor features
- ✅ TypeScript support
- ✅ Ref methods for programmatic control
- ✅ Form integration ready
- ✅ Customizable toolbar
- ✅ Image upload support
- ✅ Table support
- ✅ Link management
- ✅ Paste cleanup
- ✅ Character count
- ✅ Source code view
