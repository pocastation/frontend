"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Wordmark from "@/components/Wordmark";
import { isMobileChromeHiddenRoute } from "@/components/mobile/shell-routes";
import { useAuth } from "@/lib/auth-context";
import { useNotifications } from "@/lib/notification-context";

// 상단 메뉴는 리디자인 검토 과정에서 일단 비웠었고, 콘텐츠를 갖춘 페이지가 생길 때마다 되살렸음
// (아티스트·매물 목록·즉시판매). 거래 완료 목록은 실페이지가 있지만 매물 목록의 하위 뷰라 주 네비 대신
// /auctions 상단 링크로만 진입시킨다(주 네비 과밀 방지).
//
// 스타(/artists)·인기 판매자(/sellers)는 #653에서 내렸다. 두 목록은 next.config의 redirects로
// 홈에 보내므로 여기에 되살리려면 그 항목부터 지워야 한다 — 링크만 되돌리면 홈으로 튕긴다.
// 상세(/artists/{id}·/sellers/{sellerId})는 대상이 아니다. 판매글 상세에서 들어가는 길이 살아 있다.
const NAV_LINKS: { href: string; label: string }[] = [
  { href: "/auctions", label: "제안판매" },
  { href: "/instant-sales", label: "즉시판매" },
  // 교환은 행사 캘린더에서 시작한다 — 교환글 목록은 회차 안에 있어 독립 진입점이 없다.
  { href: "/events", label: "교환" },
];

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";

function SearchIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.35-4.35" />
    </svg>
  );
}

/*
  밀지 않는다. 종을 아래로 2px 내렸던 적이 있는데(#711) 방향이 반대였다(#734).

  path의 bbox가 아니라 실제로 칠해지는 잉크를 래스터라이즈해 알파 가중 중심을 재면(viewBox 24,
  중심 12) 돋보기 11.893, 로그아웃 11.999, 종 12.244다. 종은 밑변 가로선과 추 때문에 원래도
  중심보다 아래에 실린다 — bbox만 보면 몸통이 위에 있는 것처럼 읽혀 반대 결론이 나온다.
*/
function BellIcon() {
  return (
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const { member, logout, isLoading } = useAuth();
  const { unreadCount } = useNotifications();
  const [searchInput, setSearchInput] = useState("");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const searchFieldId = useId();
  const mobileSearchFieldId = useId();

  // 페이지가 바뀌면 검색 입력을 비운다 — 검색어가 다른 화면까지 따라다니지 않게. 이전 pathname을
  // 렌더 중에 비교해 리셋하는 React 권장 패턴(effect 안 setState 대신).
  const [lastPathname, setLastPathname] = useState(pathname);
  if (pathname !== lastPathname) {
    setLastPathname(pathname);
    setSearchInput("");
  }

  // 모바일 화면을 갖춘 라우트에서는 모바일 폭에서만 이 헤더를 접는다 — 셸의 상단바나
  // 상세의 사진 위 뒤로가기가 대신한다. 데스크탑 폭과 나머지 경로는 그대로다.
  const foldOnMobile = isMobileChromeHiddenRoute(pathname);

  /*
    사전예약(#605)은 모바일에서 워드마크만 남긴다 — 알림 벨·햄버거는 그리지 않는다.

    헤더를 통째로 접지 않는 이유는 로고다. 홍보 링크로 들어온 사람이 서비스로 넘어가는 길이
    본문 하단의 「지금 올라온 상품 둘러보기」 하나만 남으면 지면이 막다른 길이 된다.
    데스크탑은 그대로다 — 지면이 넓어 액션이 랜딩을 방해하지 않는다.
  */
  const bareOnMobile = pathname === "/intro";

  const isAdminMember = member?.role === "ADMIN" || member?.role === "ROLE_ADMIN";
  const navLinks = isAdminMember ? [...NAV_LINKS, { href: "/admin", label: "관리자" }] : NAV_LINKS;

  async function handleLogout() {
    setIsMenuOpen(false);
    await logout();
    router.push("/");
  }

  function closeMenu() {
    setIsMenuOpen(false);
  }

  // 헤더 검색은 "제출(Enter/돋보기) 시 통합 검색 화면으로". 타이핑 중에는 아무 페이지도
  // 이동하지 않고, 제출하면 /search?q=로 넘긴다(#882). 예전에는 /auctions?q=로 보내서
  // 제안판매만 검색됐다 — 모바일 돋보기(/search)와 같은 검색어인데 결과가 달랐다.
  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsMenuOpen(false);
    const q = searchInput.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <header className={pathname === "/admin" || pathname.startsWith("/admin/") ? "hdr max-lg:hidden" : foldOnMobile ? "hdr max-sm:hidden" : "hdr"}>
      <div className="pg hdr-in">
        <Link href="/" onClick={closeMenu} className="logo" aria-label="포카스테이션 홈">
          {/* eslint-disable-next-line no-restricted-syntax -- 로고는 글자 크기 단계 밖이다(#769) */}
          <Wordmark className="text-[19px] leading-none" />
        </Link>

        <form className="srch" role="search" onSubmit={handleSearchSubmit}>
          <button type="submit" className="srch-ic" aria-label="검색">
            <SearchIcon />
          </button>
          <input
            id={searchFieldId}
            type="search"
            aria-label="스타, 멤버, 앨범 검색"
            placeholder="스타, 멤버, 앨범 검색..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </form>

        <nav aria-label="주요 메뉴" className="gnv">
          {navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              onClick={closeMenu}
              className={(link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)) ? "on" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hdr-r">
          <Link
            href="/notifications"
            className="ic-btn relative"
            aria-label={member && unreadCount > 0 ? `알림 ${unreadCount}개` : "알림"}
          >
            <BellIcon />
            {member && unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-caption font-extrabold leading-none text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </Link>
          <Link href={member ? "/auctions/new" : "/login"} className="btn btn-p sell-btn">
            <PlusIcon />
            <span className="btn-txt">판매 등록</span>
          </Link>

          {isLoading ? (
            <div className="auth-skel" aria-hidden="true" />
          ) : member ? (
            <>
              <Link href="/mypage" onClick={closeMenu} className="user-chip" title="마이페이지">
                <span className="user-av">{member.nickname.slice(0, 1).toUpperCase()}</span>
                <span className="user-nm">{member.nickname}</span>
              </Link>
              <button type="button" onClick={handleLogout} className="ic-btn" aria-label="로그아웃" title="로그아웃">
                <LogoutIcon />
              </button>
            </>
          ) : (
            <Link href="/login" className="btn btn-o">
              로그인
            </Link>
          )}
        </div>

        {/* 모바일 전용 알림 벨 — 데스크탑 벨(hdr-r)은 모바일에서 숨겨져 있어 여기에 별도로 둔다. */}
        {!bareOnMobile && (
          <>
            <Link
              href="/notifications"
              onClick={closeMenu}
              aria-label={member && unreadCount > 0 ? `알림 ${unreadCount}개` : "알림"}
              className={`relative ml-auto mr-1 flex h-9 w-9 items-center justify-center rounded-control text-text-1 sm:hidden ${FOCUS_RING}`}
            >
              <BellIcon />
              {member && unreadCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-caption font-extrabold leading-none text-white">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>

            <button
              type="button"
              aria-label={isMenuOpen ? "메뉴 닫기" : "메뉴 열기"}
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
              onClick={() => setIsMenuOpen((open) => !open)}
              className={`flex h-9 w-9 items-center justify-center rounded-control text-text-1 sm:hidden ${FOCUS_RING}`}
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                {isMenuOpen ? (
                  <>
                    <path d="M6 6l12 12" />
                    <path d="M18 6 6 18" />
                  </>
                ) : (
                  <>
                    <path d="M4 6h16" />
                    <path d="M4 12h16" />
                    <path d="M4 18h16" />
                  </>
                )}
              </svg>
            </button>
          </>
        )}
      </div>

      {/* 열림 상태로 /intro에 도착하면(뒤로가기 등) 닫을 버튼이 없다 — 경로로도 함께 막는다. */}
      {isMenuOpen && !bareOnMobile && (
        <div id="mobile-menu" className="border-t border-border bg-white px-4 py-3 sm:hidden">
          <form className="relative mb-3" role="search" onSubmit={handleSearchSubmit}>
            <label htmlFor={mobileSearchFieldId} className="sr-only">
              스타, 멤버, 앨범 검색
            </label>
            <button type="submit" aria-label="검색" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-3">
              <SearchIcon />
            </button>
            <input
              id={mobileSearchFieldId}
              type="search"
              placeholder="스타, 멤버, 앨범 검색..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className={`w-full rounded-control border border-border bg-bg py-2 pl-9 pr-4 text-body outline-none focus:border-primary ${FOCUS_RING}`}
            />
          </form>

          <nav aria-label="주요 메뉴" className="flex flex-col">
            {navLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={closeMenu}
                className={`rounded-control px-2 py-3 text-body font-semibold text-text-2 transition-colors hover:bg-surface-2 hover:text-text-1 ${FOCUS_RING}`}
              >
                {link.label}
              </Link>
            ))}
          </nav>
          <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3">
            {isLoading ? null : member ? (
              <>
                <Link
                  href="/auctions/new"
                  onClick={closeMenu}
                  className={`flex h-11 items-center justify-center rounded-card bg-primary text-body font-bold text-white ${FOCUS_RING}`}
                >
                  판매 등록
                </Link>
                <div className="flex items-center justify-between px-1">
                  <Link href="/mypage" onClick={closeMenu} className={`text-body font-semibold text-text-2 ${FOCUS_RING}`}>
                    {member.nickname}님 마이페이지 →
                  </Link>
                  <button
                    onClick={handleLogout}
                    className={`rounded-control border border-border-2 bg-white px-4 py-2 text-body font-bold text-text-2 ${FOCUS_RING}`}
                  >
                    로그아웃
                  </button>
                </div>
              </>
            ) : (
              <Link
                href="/login"
                onClick={closeMenu}
                className={`flex h-11 items-center justify-center rounded-card bg-primary text-body font-bold text-white ${FOCUS_RING}`}
              >
                로그인
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
