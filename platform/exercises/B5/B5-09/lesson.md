# B5-09 — Kiểm tra phủ định cần **giữ**: tự viết `holdsFor`

Có những yêu cầu kiểu: "sau khi lưu, **Order Status không được đổi**". Câu đó có nghĩa là **trong một khoảng thời gian**, ví dụ 5 giây, chứ không phải "ngay lúc này".

## Vì sao `.not` không đủ

```ts
await expect(status).not.toHaveText('Blocked');
```

Web-first assertion dừng **ngay khi** điều kiện đúng. Status đang là `Open`, tức "không phải Blocked" đã đúng ngay lần hỏi đầu, nên dòng này pass sau vài mili giây. Nếu status đổi ở giây thứ 3 thì test đã kết thúc từ lâu, không ai thấy.

## Canh suốt khoảng thời gian: `holdsFor`

Ý tưởng: lặp lại một lần kiểm tra **nhiều lần** cho tới hết khoảng thời gian. Chỉ cần một lần sai là ném lỗi ngay.

```ts
async function holdsFor(check: () => Promise<void>, ms: number): Promise<void> {
  const end = Date.now() + ms;        // [A] thời điểm kết thúc, tính bằng ms
  do {
    await check();                    // sai thì ném lỗi ngay
    await new Promise((resolve) => setTimeout(resolve, 250));   // nghỉ ngắn giữa hai lần kiểm tra
  } while (Date.now() < end);
}
```

`check` là một hàm **value assertion** đọc trạng thái hiện tại, ví dụ:

```ts
const stillOpen = async () => {
  expect(await status.innerText(), 'Order Status changed while it had to stay Open').toBe('Open');
};
```

Khoảng nghỉ 250 ms ở đây **không phải** giấc ngủ để chờ app. Nó chỉ là nhịp lấy mẫu giữa các lần kiểm tra. Trong các bộ test doanh nghiệp thật, helper kiểu `holdsFor` nằm sẵn trong thư viện dùng chung (bạn sẽ gặp lại ở C6).

## Kiểm tra helper bằng một ca **phải fail**

Một helper phủ định chỉ đáng tin khi bạn đã thấy nó **bắt được** lỗi. URL query đổi được kịch bản: `/?statusChangeMs=3000` làm Order Status đổi thành `Blocked` ở **giây thứ 3**.

```ts
await expect(holdsFor(stillOpen, 5_000)).rejects.toThrow(/Order Status changed/);
```

## Đề bài

1. Chạy starter. Nó dùng `.not.toHaveText('Blocked')` ở cả hai kịch bản và **pass**, kể cả ở kịch bản status đổi ở giây thứ 3. Kiểm tra ẩn báo test kết thúc trước khi status kịp đổi.
2. Viết `holdsFor(check, ms)` như trên.
3. Phần 1, `page.goto('/')`: chờ status hiện `Open`, rồi `await holdsFor(stillOpen, 5_000)` phải **pass**.
4. Phần 2, `page.goto('/?statusChangeMs=3000')`: chờ status hiện `Open`, rồi khẳng định `holdsFor(stillOpen, 5_000)` **thất bại** bằng `.rejects.toThrow(...)`.

## Kiểm tra ẩn

- Luật: có `async function holdsFor`; phần 2 mở `?statusChangeMs=3000` và dùng `expect(holdsFor(...)).rejects`; không ngủ cả giây liền bằng `waitForTimeout`.
- Order Status đã thật sự đổi thành `Blocked` trong lúc test còn đang canh.
