/**
 * 사이트 기능 스위치. 값 하나만 바꿔 다시 빌드하면 켜고 끌 수 있다. 파일과 페이지 코드는 지우지 않는다.
 */

/**
 * 퀴즈를 사이트에 공개할지.
 * false: /quiz/ 페이지는 주소로는 열리지만 noindex가 붙고, 사이트맵·상단 메뉴·홈·관련 링크에서 빠진다.
 */
export const QUIZ_PUBLIC = false;

/** 사이트 어디에도 보이지 않게 숨길 도구 id. 도구 정보(tools.ts)는 그대로 둔다. */
export const HIDDEN_TOOL_IDS: readonly string[] = ["taro"];
