---
name: book-playwright
description: Viết hoặc sửa test Playwright cho AnhTester Book trong repo này. Dùng khi thêm TC, sửa Page Object, client API hoặc xử lý test đỏ.
---
# Viết test cho Book

Đọc trước: `memories/systems/book.md` và `.claude/rules/automation_rules.md`.

Khuôn test API:
```ts
test(...tc('BK_AUTH_TC_069', 'Đăng nhập thành công'), async ({ auth, data }) => {
  const { email, password } = await arrange('Tạo tài khoản', () => data.createUser('a'));
  const result = await act('Đăng nhập', () => auth.login({ email, password }));
  await assert('200, đúng schema token', () => expectResponse(result, 200, TokenSchema));
});
```

Khuôn test Web: dùng `test` từ `src/fixtures/web.fixture`, dựng tài khoản bằng `data.createUser()`, chỉ thao tác qua Page Object.

Trước khi xong: `npm run typecheck`, chạy test vừa viết, chạy trọn suite.
