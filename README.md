# 루리컴퍼니 푸드트럭 — 공식 홈페이지

전국 푸드트럭 섭외·케이터링·행사 대행 **루리컴퍼니**의 정적 홈페이지입니다.
GitHub Pages 프로젝트 사이트(저장소 `Foodtruck`, 브랜치 `main`, 루트 `/`)로 배포되어
`/Foodtruck/` 서브경로에서 동작합니다. 모든 내부 링크·이미지 경로는 상대경로입니다.

- 공개 주소: https://01076540402.github.io/Foodtruck/
- 저장소: https://github.com/01076540402/Foodtruck

## 구성

| 파일 | 설명 |
| --- | --- |
| `index.html` | 전체 페이지 (히어로·소개·서비스·메뉴·진행안내·갤러리·FAQ·문의·푸터) |
| `styles.css` | 디자인/반응형 스타일 |
| `script.js` | 헤더 상태, 모바일 메뉴, 스크롤 등장, 갤러리 라이트박스, 문의 메일 작성 |
| `robots.txt` | 검색·AI 크롤러 허용 + 사이트맵 위치 |
| `sitemap.xml` | 사이트맵(대표 이미지 포함) |
| `assets/img/` | 웹용으로 리사이즈·압축한 현장 사진 (원본 1~2MB → 55~450KB) |

## 배포 후 바꿔야 할 수 있는 값

도메인이 바뀌면 아래 네 파일의 주소를 함께 바꿔 주세요. (현재는 GitHub Pages 기본 주소 기준)

- `index.html` — `canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD `@id`/`url`/`image`/`logo`
- `robots.txt` — `Sitemap:`
- `sitemap.xml` — `<loc>`, `<image:loc>`
- `README.md` — 공개 주소

예: `https://01076540402.github.io/Foodtruck/` → `https://ruricompany.quv.kr/`

## 연락처 (사이트에 표기된 값)

- 전화 010-7654-0402 / 대표전화 061-282-0402
- 이메일 gmlthd0090@naver.com
- 주소 전남 목포시 교육로41번길 3, 4층
- 사업자등록번호 208-04-42714 · 대표 엄지수

## 사진 출처

`ruri-photos/real/`의 실제 운영 현장 사진 중 선별해 사용했습니다. (AI 생성 이미지 사용 안 함)
