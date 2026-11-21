---
id: canvas-verify-dom
title: Xác minh cú bấm canvas qua DOM — tiêu đề details panel
cat: C
summary: Bấm vào pixel thì không có phần tử nào để kiểm tra; bằng chứng duy nhất là một thay đổi trên DOM thật, như tiêu đề details panel đổi sang mã của hàng vừa mở.
related: canvas-coordinates, canvas-retry-late-paint, kit-details-panel, kit-open-grid-row, pw-expect-poll, pw-to-have-text, regexp-patterns
---

## Là gì

Khi bạn bấm một nút HTML, Playwright biết chắc nút đó nhận cú bấm. Khi bạn bấm một **điểm** trên canvas, không ai xác nhận gì cả: cú bấm có thể rơi vào chỗ trống, vào sai hàng, hoặc bị app bỏ qua vì grid đang vẽ lại. Test vẫn chạy tiếp như không có gì.

Vì vậy mọi thao tác trên canvas phải đi kèm một **kiểm tra trên DOM** (cây phần tử HTML thật của trang): tìm một **tác dụng phụ** mà chỉ cú bấm đúng mới tạo ra. Với grid của app luyện tập:

| Thao tác trên canvas | Tác dụng phụ trên DOM để kiểm tra |
|---|---|
| Double-click một hàng | `.details-panel__header > span` đổi từ `Please select a row` sang mã hàng (ví dụ `SO-10003`) |
| Chuột phải một hàng | `.context-menu` xuất hiện với link "Show Actions" |
| Cuộn canvas | thanh `.pagination__info` đổi "Row a - b" |

## Cú pháp

```ts
const subject = page.locator('.details-panel .details-panel__header > span');

// 1. "Có MỘT hàng nào đó được mở" — panel không còn mời chọn hàng, cũng không còn Loading…
await expect
  .poll(async () => ((await subject.textContent()) ?? '').trim(), { message: 'the details panel never named a row', timeout: 5_000 })
  .toMatch(/^(?!please select|loading)./i);

// 2. "ĐÚNG hàng được mở" — so với giá trị mong đợi
await expect(subject, 'row 2 should be SO-10003').toHaveText('SO-10003');
```

## Ví dụ — regex "không bắt đầu bằng…"

`^(?!please select|loading).` nghĩa là: ở đầu chuỗi, **không** được là "please select" hay "loading", và phải có ít nhất một ký tự. Thử:

```ts try
const named = /^(?!please select|loading)./i;
for (const header of ['Please select a row', 'Loading…', '', 'SO-10003', 'PO-20001']) {
  console.log(JSON.stringify(header), '→', named.test(header));
}
// "Please select a row" false, "Loading…" false, "" false, "SO-10003" true, "PO-20001" true
```

Trong spec, sau [`openGridRow`](#/syntax/kit-open-grid-row) (helper chỉ chờ "có một hàng"):

```ts
await openGridRow(page, grid, 3);
await expect(detailsPanelSubject(page), 'row 3 of the sorted grid should be SO-10004').toHaveText('SO-10004');
```

## Hai mức xác minh

1. **Có tác dụng**: cú bấm đã trúng một hàng. Đây là điều kiện để *thử lại* cú bấm ([canvas-retry-late-paint](#/syntax/canvas-retry-late-paint)).
2. **Đúng tác dụng**: hàng mở ra là hàng bạn muốn. Đây là điều kiện để *tin* kết quả. Thiếu mức 2, một lệch toạ độ (ví dụ do [deviceScaleFactor](#/syntax/canvas-device-scale-factor)) mở hàng 4 thay cho hàng 3, mà test vẫn xanh.

## Lỗi hay gặp

- **Không kiểm tra gì sau cú bấm** → bước sau fail ở chỗ chẳng liên quan ("no Active Stage field"), rất khó hiểu nguyên nhân.
- **Đọc tiêu đề ngay một lần** bằng `textContent()` → đọc phải `Loading…`. Dùng [`expect.poll`](#/syntax/pw-expect-poll) hoặc `toHaveText` (tự chờ).
- **Chỉ kiểm tra "khác Please select"** mà quên `Loading…` → coi "Loading…" là một mã hàng.
- **Chỉ kiểm tra mức 1** khi thứ tự hàng có ý nghĩa → không phát hiện mở nhầm hàng.
- **Kiểm tra panel của lần mở trước**: panel giữ tiêu đề cũ. Muốn chắc chắn, so với mã mong đợi, không chỉ "có chữ".
