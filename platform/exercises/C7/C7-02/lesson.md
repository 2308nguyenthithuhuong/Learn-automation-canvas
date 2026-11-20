# C7-02 — Gom kết quả theo test case: kết quả tệ nhất thắng

Trong bộ test doanh nghiệp thật, mỗi spec **tự động hoá một test case** trong công cụ quản lý test case. Một test case lớn thường được tách thành **nhiều** test Playwright (mỗi test một nhóm step). Sau khi chạy, reporter phải báo **một** kết quả cho **mỗi case**.

Spec gắn case id bằng **tag** [B]:

```ts
test('9001: stage is Pending Confirmation', { tag: ['@case:9001', '@steps:2'] }, async () => { ... });
```

Trong reporter, `test.tags` là mảng `['@case:9001', '@steps:2']`.

## Quy tắc "kết quả tệ nhất thắng" (worst-outcome-wins)

Thứ hạng: `failed` > `skipped` > `passed`.

- Một test fail → cả case **failed**.
- Không có test nào fail nhưng có test bị skip → case **skipped** (case chưa được chạy trọn).
- Mọi test đều pass → case **passed**.
- `timedOut` và `interrupted` tính là `failed`.

```ts
const RANK = { passed: 0, skipped: 1, failed: 2 } as const;
type Outcome = keyof typeof RANK;
const worse = (a: Outcome, b: Outcome): Outcome => (RANK[b] > RANK[a] ? b : a);
```

## Đề bài

Nền tảng chạy một bộ test cố định (một số test **cố tình** fail / skip / hết giờ) cùng reporter của bạn.

1. Với mỗi test xong (`onTestEnd`), tìm tag bắt đầu bằng `@case:`. Test **không có** tag case thì bỏ qua.
2. Gom theo case id: đếm số test, giữ kết quả **tệ nhất**.
3. Trong `onEnd`, ghi `results.json` vào `process.env.RUN_OUTPUT`:

```json
{
  "cases": [
    { "id": "9001", "outcome": "failed", "tests": 3 },
    { "id": "9002", "outcome": "passed", "tests": 2 }
  ]
}
```

(`outcome` chỉ là một trong `passed` / `skipped` / `failed`.)

Starter đang giữ kết quả của test **cuối cùng** của mỗi case, và ghi nguyên `result.status`. Chạy thử rồi đọc `results.json` trong tab kết quả để thấy nó sai ở đâu.

## Kiểm tra ẩn

- `results.json` có đúng 4 case với đúng kết quả và số test của từng case.
- Luật: đọc `test.tags`; không viết cứng id của case.
