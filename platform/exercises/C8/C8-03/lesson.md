# C8-03 — Tuỳ chọn: đọc hiểu một spec thật

Khi đã viết được spec của riêng mình, kỹ năng tiếp theo là **đọc nhanh** spec của người khác: nhìn một dòng là biết nó thuộc lớp nào và vì sao nó có mặt.

- **[A]** — ngôn ngữ (TypeScript/JavaScript): `const`, `if`, arrow function, template literal, `try/finally`…
- **[B]** — Playwright: `test`, `test.step`, `expect`, `page`, `test.setTimeout`…
- **[C]** — framework của bộ test: các helper và quy ước (`runStamp`, `seededAlready`, `openOrderWhen`, `restoreQuietly`…).

## Phần trên nền tảng

Đọc spec mẫu dưới đây (nó có đúng hình dạng của các spec về cảnh báo trong bộ test doanh nghiệp), rồi trả lời các câu hỏi. Số trong ngoặc là số dòng.

```ts
( 1) /** TC-6100 — An unconfirmed order older than 10 days carries the overdue alert. ... */
( 2) automatedOn('practice-test');
( 3) const RUN = runStamp('alerts-overdue');
( 4) const SO = `${RUN}1SOTST`;
( 5) test.beforeAll(async () => {
( 6)   if (seededAlready(RUN)) return;
( 7)   await publishMessages([salesOrders(salesOrder({ salesOrderNumber: SO, confirmedQuantity: 0, createdDaysAgo: 20 }))]);
( 8)   markSeeded(RUN);
( 9) });
(10) test('overdue alert', { tag: ['@case:6100', '@steps:1,2'] }, async ({ page, problems }) => {
(11)   test.setTimeout(patience(90_000) + patience(60_000) + 30_000);
(12)   await openAuthenticatedApp(page);
(13)   const order = await test.step('1 — find the order', async () => {
(14)     const found = await openOrderWhen(page,
(15)       { dashboard: 'Sales Orders', keyField: 'Sales Order Number', order: SO },
(16)       (s) => s.values['Active Stage'] === 'Pending Confirmation' && has('PEND-CONF', 'PEND-OVERDUE')(s.alerts),
(17)       `${SO} is not pending with both alerts yet`);
(18)     await attachStepShot(page, 1, 'order found'); return found; });
(19)   try { await test.step('2 — both alerts', async () => {
(20)       expectAlert(order.alerts, 'PEND-CONF', SO);
(21)       expectAlert(order.alerts, 'PEND-OVERDUE', SO);
(22)       await attachStepShot(page, 2, 'alerts tab');
(23)     });
(24)   }
(25)   finally {
(26)     await restoreQuietly(order.restore, 'the Sales Orders filter'); }
(27)   // ...
(28)   // ...
(29)   expect(significant(problems.pageErrors), 'the page threw errors').toEqual([]);
(30) });
```

## Phần ngoài nền tảng (tự làm)

Trên máy làm việc, mở một spec **thật** trong bộ test của nhóm bạn (chọn một spec bạn chưa từng đọc). Với từng dòng, ghi nhãn [A]/[B]/[C] và một câu giải thích *vì sao* dòng đó có mặt. Mang bản giải thích tới buổi review. Không chép spec hay dữ liệu thật của công ty lên nền tảng này.

## Kiểm tra ẩn

- 7 câu trắc nghiệm được chấm điểm.
