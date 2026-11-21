---
id: kit-significant
title: significant(entries) — bỏ nhiễu đã biết, giữ lỗi thật
cat: C
summary: Lọc một mảng thông điệp lỗi, bỏ những dòng khớp danh sách nhiễu đã biết (mỗi dòng có chú thích lý do), trả về phần còn lại để assert bằng toEqual([]).
related: kit-fixtures, conv-significant-problems, array-filter, array-some-every, regexp, pw-expect-message
---

## Là gì

App thật nào cũng có **nhiễu** (noise): những lỗi console xuất hiện ở mọi lần tải trang nhưng không nói gì về chức năng bạn đang test (ví dụ một "beacon" thống kê không có server). Nếu bạn assert `problems.consoleErrors` rỗng, test sẽ đỏ mãi vì nhiễu đó.

**`significant(entries)`** nhận một **mảng chuỗi** (array of string) và trả về mảng mới **chỉ giữ những dòng không khớp** danh sách nhiễu `IGNORED_PROBLEMS`. Danh sách đó nằm ở **một chỗ duy nhất** (`fixtures.ts`), mỗi mục có một comment giải thích nhiễu đó là gì.

## Cú pháp

```ts
import { significant } from '@fixtures';

significant(entries: string[]): string[]

expect(significant(problems.consoleErrors), 'the page logged console errors').toEqual([]);
```

## Bên trong — từng bước

1. Một mảng **regex** (biểu thức chính quy, xem [regexp](#/syntax/regexp)) khai báo trong `fixtures.ts`:
   ```ts
   const IGNORED_PROBLEMS: RegExp[] = [
     // The mock app's analytics beacon has no backend; it fails on every page load by design.
     /analytics beacon unavailable/,
   ];
   ```
2. `entries.filter(entry => !IGNORED_PROBLEMS.some(pattern => pattern.test(entry)))` — giữ một dòng khi **không** pattern nào khớp nó ([filter](#/syntax/array-filter), [some](#/syntax/array-some-every)).
3. Không chạm tới trang, không `await`: là hàm thuần (pure function) — gọi lúc nào cũng được, kể cả cuối test.

Chạy thử logic đó:

```ts try
const IGNORED_PROBLEMS: RegExp[] = [/analytics beacon unavailable/];

function significant(entries: string[]): string[] {
  return entries.filter((entry) => !IGNORED_PROBLEMS.some((pattern) => pattern.test(entry)));
}

const consoleErrors = [
  'analytics beacon unavailable (404)',
  'TypeError: Cannot read properties of undefined (reading "rows")',
];
console.log(significant(consoleErrors));   // only the TypeError is left
console.log(significant(['analytics beacon unavailable'])); // [] → the test passes
```

## Ví dụ

Cuối mỗi spec, ba dòng, mỗi dòng một thông điệp nêu rõ loại lỗi:

```ts
test('…', async ({ page, problems }) => {
  // ... steps ...
  expect(significant(problems.consoleErrors), 'console errors').toEqual([]);
  expect(significant(problems.pageErrors), 'uncaught page errors').toEqual([]);
  expect(significant(problems.failedResponses), 'failed HTTP responses').toEqual([]);
});
```

Khi fail, Playwright in **chính các dòng còn lại** trong phần "Received" — bạn thấy ngay lỗi nào lọt qua.

## Bẫy nó chặn giúp bạn

- **Test đỏ vì nhiễu cố định** → người ta xoá hẳn kiểm tra lỗi console. `significant` giữ được kiểm tra mà không đỏ oan.
- **Bỏ qua lỗi bừa bãi**: vì danh sách nằm ở một chỗ và mỗi mục bắt buộc có comment, không ai lặng lẽ thêm `/.*/` vào một spec riêng.

## Lỗi hay gặp

- **Assert `.toEqual([])` trên mảng thô** (`problems.consoleErrors`) → đỏ vì nhiễu. Bọc bằng `significant(...)`.
- **Gọi `significant(problems)`** (cả object) → lỗi kiểu: hàm nhận `string[]`. Gọi từng mảng: `problems.consoleErrors`, `problems.pageErrors`, `problems.failedResponses`.
- **Viết regex nhiễu quá rộng** (`/error/`) → nuốt luôn lỗi thật. Pattern phải khớp đúng câu của nhiễu.
- **Đặt kiểm tra ở đầu test**: lúc đó chưa có gì xảy ra nên luôn rỗng. Kiểm tra ở **cuối**, sau mọi bước.
