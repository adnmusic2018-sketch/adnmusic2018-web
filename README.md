# ADN MUSIC STUDIO — adnmusic2018.com

에이디엔뮤직(ADN 뮤직스튜디오) 공식 웹사이트. 정적 HTML/CSS/JS로 만들었고 GitHub Pages로 배포합니다.

## 구성

```
index.html              메인 페이지 (KR / EN / JP 전환)
404.html                없는 주소 안내
robots.txt, sitemap.xml 검색엔진용
assets/css/style.css    스타일
assets/js/i18n.js       한국어 / 영어 / 일본어 사전 + 전환
assets/js/main.js       헤더, 메뉴, 스크롤 등장, 이메일 복사, 문의 폼
assets/img/             이미지 (WebP), OG 이미지, 파비콘
```

## 수정 방법

- 문구: `assets/js/i18n.js`의 `EN`, `JA` 사전과 `index.html`의 한국어 원문을 함께 고칩니다.
- 단가·연락처: `index.html`의 `#price`, `#contact` 부분과 `assets/js/i18n.js` 사전을 함께 고칩니다.
- 이미지: `assets/img/`의 WebP 파일을 같은 파일명으로 교체하면 됩니다.

## 도메인 연결 (adnmusic2018.com)

DNS에 아래를 등록한 뒤, 저장소 Settings → Pages → Custom domain에 `adnmusic2018.com`을 입력합니다.

A 레코드 (호스트 `@`)

```
185.199.108.153
185.199.109.153
185.199.110.153
185.199.111.153
```

CNAME 레코드 (호스트 `www`)

```
adnmusic2018-sketch.github.io
```

HTTPS는 인증서 발급 후 "Enforce HTTPS"를 켭니다.
