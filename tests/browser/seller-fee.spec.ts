import { expect, test } from "@playwright/test";
import { sellerFeePercent, sellerPayout } from "../../lib/fees";

// 기대값은 백엔드 FeePolicy의 구간·반올림(원 단위 HALF_UP) 결과다.
for (const [price, percent, payout] of [
  [500, 3.5, 482],
  [29_999, 3.5, 28_949],
  [30_000, 3.5, 28_950],
  [30_001, 3, 29_101],
  [30_500, 3, 29_585],
  [50_000, 3, 48_500],
  [100_000, 3, 97_000],
  [100_001, 2.5, 97_501],
  [100_500, 2.5, 97_987],
  [150_000, 2.5, 146_250],
]) {
  test(`판매자 수수료 ${percent}% (${price.toLocaleString("ko-KR")}원)`, () => {
    expect(sellerFeePercent(price)).toBe(percent);
    expect(sellerPayout(price)).toBe(payout);
  });
}
