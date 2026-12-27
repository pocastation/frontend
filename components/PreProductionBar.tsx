import { IS_PRODUCTION_SITE, SITE_URL, USES_PRODUCTION_API } from "@/lib/site";

/**
 * 상용이 아닌 지면임을 알리는 띠 — 화면 맨 위, 상용에서는 렌더되지 않는다.
 *
 * <p>화면이 상용과 똑같이 생겼으므로, 여기가 어디인지 말해주지 않으면 <b>연습이라 생각하고 누른
 * 입찰이 진짜 입찰</b>이 될 수 있다. 그래서 이 띠의 목적은 «어디인가»가 아니라 «무엇이 진짜인가»다.
 *
 * <p><b>문구는 이 빌드가 부르는 백엔드를 따라간다.</b> `staging.pocastation.com`은 검증용 백엔드와
 * 별도 DB를 쓰지만, 상용 API 주소로 빌드되는 미리보기(`release/*`, PR)는 실 데이터를 읽는다.
 * 한 문구로 고정하면 둘 중 한쪽에서 거짓말이 된다({@link USES_PRODUCTION_API}).
 *
 * <p>고정(sticky)하지 않는다. 스크롤하면 자연스럽게 밀려 올라가고, 그 아래 sticky 헤더·앱바가
 * 원래대로 `top-0`에 붙는다 — 높이를 계산해 얹는 방식은 헤더가 셋(데스크탑·모바일 셸·서브 앱바)이라
 * 어디선가 반드시 어긋난다.
 */
export default function PreProductionBar() {
  if (IS_PRODUCTION_SITE) return null;

  const host = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <div
      role="note"
      className="flex flex-wrap items-center justify-center gap-x-2 bg-text-1 px-3 py-1 text-center text-caption leading-tight text-white"
    >
      <span className="font-extrabold tabular-nums">{host}</span>
      <span className="text-white/70">
        상용이 아닙니다 · {USES_PRODUCTION_API ? "실 데이터를 그대로 씁니다" : "테스트 데이터를 씁니다"}
      </span>
    </div>
  );
}
