import { test } from '@playwright/test';

/**
 * Dùng cho TC @KnownBug. Assertion luôn giữ kỳ vọng đúng của TC gốc.
 * - Lỗi còn tái hiện: đánh dấu test.fail(), báo cáo ghi "expected failure" kèm lý do.
 * - Lỗi không còn: test phải PASS thật, báo cáo có annotation `known-bug-fixed`.
 * - Hỏng theo kiểu khác: test FAIL như thường, không bị che.
 */
export function knownBug(reference: string, reproduced: boolean): void {
  test.info().annotations.push(
    reproduced
      ? { type: 'known-bug', description: reference }
      : { type: 'known-bug-fixed', description: `Không còn tái hiện: ${reference}` },
  );
  test.fail(reproduced, reference);
}

/** Dùng cho TC có kỳ vọng gốc đã lỗi thời. Kỳ vọng gốc được ghi lại trong báo cáo. */
export function specChanged(original: string, current: string): void {
  test.info().annotations.push({ type: 'spec-changed', description: `TC gốc: ${original} → hiện hành: ${current}` });
}
