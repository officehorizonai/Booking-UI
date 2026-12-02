# Hướng dẫn dịch key (i18n) cho Agent

## Quy tắc đặt tên key

Theo chuẩn dự án: `mànHình_thànhPhần_keyCầnDịch`

Ví dụ: `FEEDBACK_FILTER_STATUS`, `MERGE_HISTORY_PENDING`, `LOYALTY_MEMBER_SEARCH`

---

## API dịch key

- **Endpoint:** `PUT https://bookingtest-api.namlongvn.com/api/services/app/Language/UpdateLanguageText?culture=vi`
- **Header:** `Authorization: Bearer <TOKEN>` và `Content-Type: application/json`

### Body mẫu — Tiếng Việt
```json
{
  "languageName": "vi",
  "sourceName": "WebLabel",
  "key": "TEN_KEY",
  "value": "Giá trị tiếng Việt"
}
```

### Body mẫu — Tiếng Anh
```json
{
  "languageName": "en",
  "sourceName": "WebLabel",
  "key": "TEN_KEY",
  "value": "English value"
}
```

> Luôn dịch cả 2 ngôn ngữ `vi` và `en` cho mỗi key mới.

---

## Cách thực hiện (bash script)

Khi có nhiều key, tạo file script tạm → chạy → xóa:

```bash
#!/bin/bash
TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9uYW1laWRlbnRpZmllciI6IjMyODYwIiwiaHR0cDovL3NjaGVtYXMueG1sc29hcC5vcmcvd3MvMjAwNS8wNS9pZGVudGl0eS9jbGFpbXMvbmFtZSI6IjAzMzIwNzkzNDEiLCJodHRwOi8vc2NoZW1hcy54bWxzb2FwLm9yZy93cy8yMDA1LzA1L2lkZW50aXR5L2NsYWltcy9lbWFpbGFkZHJlc3MiOiJraWV0dHVhbm5ndXllbjEzQGdtYWlsLmNvbSIsIkFzcE5ldC5JZGVudGl0eS5TZWN1cml0eVN0YW1wIjoiNTJMSFZVWDVCVlJPT0FSVUxLS0lDUlU0M1pLWlpNSVYiLCJodHRwOi8vc2NoZW1hcy5taWNyb3NvZnQuY29tL3dzLzIwMDgvMDYvaWRlbnRpdHkvY2xhaW1zL3JvbGUiOiIoU8OgbikgQWRtaW4gU8OgbiIsImh0dHA6Ly93d3cuYXNwbmV0Ym9pbGVycGxhdGUuY29tL2lkZW50aXR5L2NsYWltcy90ZW5hbnRJZCI6IjEiLCJqdGkiOiIxOGFlMWUwZC1hOWE4LTRkY2YtYjA2Yy1mNzFlMjMxZmU3NGUiLCJpYXQiOjE3ODE1NzY4NTksIlNlc3Npb25UeXBlSWQiOiIxIiwiU2Vzc2lvbklkIjoiMTIwNiIsIk91Q29kZSI6IkFHRU5DWSIsIm5iZiI6MTc4MTU3Njg1OSwiZXhwIjoxNzgxNjYzMjU5LCJpc3MiOiJQaWNvU29sdXRpb25fTkxHQ1JNIiwiYXVkIjoiUGljb1NvbHV0aW9uX05MR0NSTSJ9.C9BG9OxVGcwUkJVzqhbRx4WQMA9BFjX65kQF3nMocZw"
VI_URL="https://dev-namlong-api.sadec.co/api/services/app/Language/UpdateLanguageText?culture=vi"
EN_URL="https://dev-namlong-api.sadec.co/api/services/app/Language/UpdateLanguageText?culture=en"

call() {
  local label=$1
  local url=$2
  local body=$3
  local code
  code=$(curl -s -o /dev/null -w "%{http_code}" -X PUT "$url" \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$body")
  echo "$label: $code"
}

# Vietnamese
call "KEY_NAME vi" "$VI_URL" '{"languageName":"vi","sourceName":"WebLabel","key":"KEY_NAME","value":"Giá trị VI"}'

# English
call "KEY_NAME en" "$EN_URL" '{"languageName":"en","sourceName":"WebLabel","key":"KEY_NAME","value":"English value"}'

echo "=== DONE ==="
```

**Các bước:**
1. Lưu nội dung trên thành `translate_keys.sh`
2. Chạy: `bash translate_keys.sh`
3. Kiểm tra tất cả response `200` = thành công
4. Xóa file: `rm translate_keys.sh`

> **Quan trọng:** KHÔNG đặt `TOKEN=...` trực tiếp trên dòng lệnh bash (sẽ lỗi "not found on PATH"). Phải viết vào file script rồi chạy bằng `bash <file>`.

---

## Quy trình khi thêm màn hình mới

1. Xác định tất cả key `L('...')` mới trong file `.tsx`
2. Đặt tên key theo quy tắc `mànHình_thànhPhần_keyCầnDịch`
3. Tạo script, gọi API cho cả `vi` và `en`
4. Xác nhận response `200`
5. Xóa file script tạm

---

## Token

Token JWT do người dùng cung cấp khi yêu cầu dịch. Agent không tự lưu token — hỏi người dùng nếu chưa có.
