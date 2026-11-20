# C1-08 — Debug: khung spec sai thứ tự

Mọi spec của framework đều có cùng một **khung** (skeleton), theo đúng thứ tự:

```ts
automatedOn('practice-test');                       // 1. spec dành cho môi trường nào

test('…', async ({ page, problems }) => {
  await openAuthenticatedApp(page);                 // 2. mở app đã đăng nhập
  const previous = await switchRole(page, Role.X);  // 3. đổi role (nếu cần), trên app ĐÃ mở
  try {
    await test.step('Step 1: …', async () => { …; await attachStepShot(page, 1, '…'); });
    await test.step('Step 2: …', async () => { …; await attachStepShot(page, 2, '…'); });
  } finally {
    await restoreQuietly(async () => { await switchRole(page, previous); }, `the role ${previous}`);  // 4. trả lại
  }
  expect(significant(problems.consoleErrors)).toEqual([]);   // 5. trang không "kêu ca" gì
  expect(significant(problems.pageErrors)).toEqual([]);
  expect(significant(problems.failedResponses)).toEqual([]);
});
```

Bước 5 hay bị quên nhất. Test có thể pass trong khi trang đang ném lỗi JavaScript hoặc có API trả 500, và những lỗi đó thường là bug thật.

## Đề bài

Spec dưới đây kiểm tra rằng user role Read Only được đưa thẳng tới dashboard **Sales Orders**. Nó fail ngay từ dòng đầu.

1. Chạy và **đọc log**: lỗi ở đâu, đang chờ phần tử nào, và vì sao phần tử đó chưa có?
2. Sắp lại khung cho đúng thứ tự.
3. Thêm bước 5: ba kiểm tra `significant(problems.*)`.

## Kiểm tra ẩn

- `openAuthenticatedApp` đứng trước `switchRole`; có đủ ba kiểm tra `problems`.
- App thật sự boot dưới role Read Only; có bằng chứng step 1.
