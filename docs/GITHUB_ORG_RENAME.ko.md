# GitHub 조직명 변경과 기존 설치본 호환

2027-01-01 · `Team-HJD-21` → `Team-HJD`

현재 저장소는 `Team-HJD/team-hjd-game-test-launcher`입니다. GitHub API로 같은 조직ID `183283930`, 저장소ID `1437240721`, nodeID `R_kgDOVaqNkQ`를 확인했습니다. 기존 immutable v0.2.4와11개 자산은 수정하지 않습니다.

## 장애 원인

기존 `LauncherUpdate::assetUrl`과 웹 피드 검증기는 구 조직명만 허용했습니다. GitHub는 기존 서명된 `launcher-stable.json`의 내부 bytes를 바꾸지 않지만, Release API의 `browser_download_url`은 새 조직명으로 반환합니다. 따라서 원래의 사이트 동기화는 두 문자열이 다르다는 이유로 배포를 거부했습니다. 이는 정상 서명을 악성으로 오판한 URL 호환 오류이며 서명키 문제가 아닙니다.

## 적용 방식

- 공개 페이지의 다운로드·회사 GitHub·Release 링크, API·릴리즈 도구, 로컬 origin은 새 주소를 사용합니다. DNS는 대표 사이트 담당 채팅에서 관리합니다.
- 네이티브와 웹 검증기는 두 조직명의 **동일한 저장소/버전/파일명 경로만** 허용합니다. 다른 owner/repo/tag/file, HTTP, 사용자정보, query, fragment 등 기존 금지 조건을 유지합니다.
- 사이트 동기화는 고정 조직·저장소·node ID를 먼저 확인합니다. 새 metadata URL과 구 signed URL의 일치 여부를 두 개의 정확한 경로로 비교하고, 크기·digest·업로드 상태·서명·유효기간·sequence·충돌 거부를 계속 검사합니다. 검증한 서명 피드를 원래 bytes 그대로 게시합니다.
- 공개키와 publisher 개인키, 피드sequence, 기존 공개 태그·자산, origin/게임/인증 정책은 변경하지 않습니다.
- `Write-LauncherFeed.ps1`은 **구 조직명 자산 URL을 계속 서명**합니다. 새 native 코드는 아직 출시 전이므로 이 소스 패치만으로 기존 설치본의 URL allowlist가 바뀌었다고 판단하지 않습니다.

## 다음 바이너리 릴리즈

1. 이번 양쪽 owner 호환 코드를 포함하는 새 bridge 버전으로 Windows 필수 검사와 ARM/Intel 전체 native·delivery 검사를 수행합니다. C++ 변경이므로 Mac native 재사용은 허용하지 않습니다.
2. 새 버전도 legacy 자산 URL을 서명해 구 설치본이 받을 수 있도록 합니다. 공개 후 실제 구 설치본의 승인→검증→적용→health를 확인합니다.
3. 구 설치본 지원을 종료하기 전까지 signed URL을 새 조직명으로 전면 변경하지 않습니다. 종료하더라도 기존 immutable 릴리즈는 편집하지 않습니다. 회복 불가능한 구 설치본은 공식 최신 Setup/DMG로 복구합니다.

GitHub는 구 저장소 웹 주소를 리디렉트하지만 구 조직명이 다시 사용되면 해당 리디렉트가 사라질 수 있다고 안내합니다. 서명·해시 검사는 오염된 자산을 거부하지만 구 namespace의 가용성을 영구 보장하지는 않습니다. 기본 피드 도메인과 최신 설치기 복구 경로를 함께 유지합니다. [GitHub 조직명 변경 안내](https://docs.github.com/en/organizations/managing-organization-settings/renaming-an-organization)

## 검증 및 복구

```powershell
node tools/test-release-feed.mjs
node tools/test-repository-rename.mjs
node tools/check-download-site.mjs
node tools/sync-published-launcher-feed.mjs
node tools/sync-release-history.mjs
./tools/build-windows.ps1
./build/LauncherReleaseTests.exe --verify-public-feeds
```

합성 회귀는 서명된 양쪽 owner·혼합 피드 수락, 다른 출처·변조·ID불일치·digest불일치·미완성 자산 거부, 기존 서명 bytes 유지와 실패 시 게시 금지를 확인합니다. 실제 외부 검사는 별도로 서명 피드와 GitHub 전송을 확인합니다. 과거 테스트/릴리즈 기록의 구 조직명과 브랜드 원본 provenance는 역사적 정보이므로 일괄 수정하지 않습니다.

실제 결과는 [전환 검증 기록](GITHUB_ORG_RENAME_VALIDATION_20270101.md)에 기록합니다. 이 문서만으로 새 Windows/Mac 바이너리 출시나 사람이 수행한 기기 인증·게임플레이가 완료되었다고 판단하지 않습니다.
