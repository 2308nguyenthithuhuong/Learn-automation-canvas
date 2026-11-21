---
id: conv-significant-problems
title: Quy ước — kết thúc test bằng significant(problems.*) rỗng
cat: C
summary: Cuối mỗi test, khẳng định trang không có lỗi console, lỗi JavaScript hay response hỏng nào đáng kể; significant() bỏ đi tiếng ồn đã biết, phần còn lại thường là bug thật.
related: kit-significant, kit-fixtures, pw-page-on, pw-expect-message, conv-import-fixtures, conv-failure-messages
---

## Là gì

Một test có thể **pass** trong khi trang đang ném lỗi JavaScript hoặc một API trả 500 ở nền. Người dùng không thấy ngay, nhưng đó thường là **bug thật**. Fixture **`problems`** của `@fixtures` ([kit-fixtures](#/syntax/kit-fixtures)) nghe trang từ giây đầu tiên và ghi lại ba loại:

| Danh sách | Ghi gì |
|---|---|
| `problems.consoleErrors` | mọi `console.error` của trang |
| `problems.pageErrors` | lỗi JavaScript không ai bắt (uncaught) |
| `problems.failedResponses` | mọi response có mã ≥ 400, dạng `"500 http://…/api/…"` |

Không phải dòng nào cũng đáng kể: app có những lỗi "đã biết" (ví dụ một beacon phân tích luôn fail). **`significant(entries)`** ([kit-significant](#/syntax/kit-significant)) lọc bỏ những tiếng ồn đã được ghi chú trong danh sách bỏ qua, trả phần còn lại.

Quy ước: **dòng cuối** của mỗi test khẳng định ba danh sách đã lọc đều **rỗng**.

## Cú pháp

```ts
test('...', async ({ page, problems }) => {
  // ... the test ...
  expect(significant(problems.consoleErrors), 'the page logged errors').toEqual([]);
  expect(significant(problems.pageErrors), 'the page threw').toEqual([]);
  expect(significant(problems.failedResponses), 'an API call failed').toEqual([]);
});
```

## Ví dụ — lọc thử

```ts try
const IGNORED = [/analytics beacon unavailable/];   // every entry needs a comment saying what it is
const significant = (entries: string[]) => entries.filter((e) => !IGNORED.some((p) => p.test(e)));

const consoleErrors = ['analytics beacon unavailable (retry later)', 'TypeError: cannot read "stage" of undefined'];
const failedResponses = ['500 http://127.0.0.1:4401/api/broken'];
console.log(significant(consoleErrors));     // only the TypeError is left: a real bug
console.log(significant(failedResponses));   // ['500 .../api/broken']
```

`toEqual([])` khi fail sẽ in **chính các dòng còn lại** trong báo cáo, nên người đọc thấy ngay lỗi gì.

## Lỗi hay gặp

- **Quên bước này** → bug thật của app trôi qua trong một test xanh.
- **Đặt kiểm tra bên trong `try`** → các lỗi mà bước dọn dẹp trong `finally` gây ra (ví dụ một API 500 khi gỡ bộ lọc) không được kiểm tra. Đặt nó **sau** khối `try/finally`, làm dòng cuối của test.
- **`expect(problems.consoleErrors).toEqual([])`** không có `significant` → fail vì tiếng ồn đã biết ở mọi test.
- **Thêm một regex vào danh sách bỏ qua mà không ghi chú** để test "xanh lại" → che bug. Mỗi mục bỏ qua phải có comment nói nó là gì.
- **Dùng `toHaveLength(0)`** → khi fail chỉ in "length 2", không in nội dung. `toEqual([])` in cả các dòng.
- **Destructure thiếu `problems`**: `async ({ page })` → không có biến `problems`. Viết `async ({ page, problems })`.
