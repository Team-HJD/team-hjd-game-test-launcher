# 2027-01-01 GitHub 조직명 변경 검증

## 대상과 환경

`Team-HJD-21` → `Team-HJD`. GitHub에서 조직ID `183283930`, 저장소ID `1437240721`, nodeID `R_kgDOVaqNkQ`가 유지됨을 확인했다. 로컬 origin은 `https://github.com/Team-HJD/team-hjd-game-test-launcher.git`으로 변경했다. 기반 main은 `0f13783b6aacc8faaa2e8df7c732cb2afb5ff75f`다.

Windows/PowerShell7.7.0, MSVC19.38.33145, CMake3.31.6, Qt6.11.3, Node20.13.1, Python3.13.3. OS 세부 빌드는 재측정하지 않았다. GitHub CI Node22/Python3.13 결과는 아래 반영 기록과 구분한다.

## 원인과 수정

확정: native/웹 allowlist가 구 owner만 허용했고 사이트 동기화는 구주소를 포함한 signed payload와 신주소를 반환하는 GitHub metadata를 직접 비교해 거절했다. 공개 피드의 서명 손상이나 키 변경이 원인은 아니다.

양쪽 owner의 정확한 동일repo/tag/name만 허용하고 canonical API를 고정repo/org/node ID로 확인하도록 수정했다. 서명 bytes·서명키·sequence·expiry·자산 크기/hash·완전성·same-sequence 충돌 거부는 유지한다. 다운로드/지원·API·릴리즈 도구는 새 주소로 수정했다. 기존0.2.4 이하가 후속 업데이트를 받을 수 있도록 발행기는 legacy 자산 URL을 계속 서명한다. 공개 태그나 자산을 수정·재서명하지 않았다.

## 로컬 및 실제 외부 검사

- `node tools/test-release-feed.mjs`:24개 서명 회귀. 고정 공개키로 기존 v0.2.4/sequence5도 통과.
- `node tools/test-repository-rename.mjs`:74개. 동일 ID, legacy/current 경로, 미신뢰 namespace/서명·digest·상태 불일치 거부, 실패 시 게시 금지, 성공 시 서명 bytes 그대로 유지.
- 공개 사이트 allowlist·최신3개 설치 링크·브랜드 원본·CSS/JS hash 검사와 JS/Python/PowerShell 변경 도구 구문 검사 통과.
- 실제 `sync-published-launcher-feed.mjs`:immutable v0.2.4/정확11개 metadata 및6개 signed asset 크기·digest 통과. `sync-release-history.mjs`:10개 공개 기록 유지.
- Windows 전체 빌드/CTest11/11,48.97초. 서명 릴리즈 하위 assertion43개. updater workflow/health·bootstrap transaction·connection/consent·수동 게임 업데이트·PE보호·GUI 최대화 포함.
- Python 전체94개 중92개 통과/2개 POSIX 전용 skip,50.199초. 기존 운영용pwsh7.6.5를 테스트 자식PATH에서 사용한 최종결과다.
- 실제 Qt HTTPS `LauncherReleaseTests --verify-public-feeds`:기본 사이트·신주소·구주소 GitHub fallback의 고정 서명/동일 bytes5개 통과.
- 변경 전 main의 원래 웹 검증기로 현재 signed feed가 계속 수락됨을 확인.6개 legacy signed URL이 실제200으로 이동하고 크기가 metadata와 일치. legacy Windows payload62,211,410bytes의 전체SHA256 `efd533a502416a35159463a30afdc47e3f74d948d63f1049a42fce5225917918` 검증 후 native Store의 전체 파일 추출·검증 통과. 실제 사용자 설치는 변경하지 않았다.
- 피드SHA256은 기존 `6beef0265c2e517af1e94d4bda5049353d1513ca099a9bb89dc7e35fc6f410cc` 그대로다. 기존 공개Release437436474/v0.2.4/immutable과11개 자산을 덮어쓰지 않았다.

비공개 원문은 `.local/org-rename-20270101/`에 둔다. 개인키·인증정보·기기기록·게임파일·일시서명URL은 공개하지 않는다.

## 실행 환경의 최초 실패

제한 실행의CMake가compiler ABI 단계에서 진행하지 않아 종료한 뒤 공통 장애 기록에 따라 정상 승인 경로로 실행했다. 후자는 전체빌드/검사 성공. C1902를 직접 관측한 것은 아니므로 그 과거 오류로 확정하지 않는다.

첫 Python94개 검사에서1건은 앱에 동봉된 긴 pwsh 경로 때문에Windows Run259자 경계를 넘었다. 검사를 완화하지 않고 이미 운영에서 사용하는 짧은 pwsh7.6.5 경로를 테스트 자식의PATH에만 지정했다. 실제 운영 자동시작은 변경하지 않았다. 후속 결과는 아래에 기록한다.

## 반영 및 한계

- [PR8](https://github.com/Team-HJD/team-hjd-game-test-launcher/pull/8) 병합 완료. 소스 `8830c673a1cab1b135fa82ef7f8a15711f106987`, main merge `7f11f40e58f887f1219a480328ead02a61a3d92a`,2027-01-01 22:18:42KST.
- [PR 보안CI53143897401](https://github.com/Team-HJD/team-hjd-game-test-launcher/actions/runs/53143897401)와 [main 보안CI53144034726](https://github.com/Team-HJD/team-hjd-game-test-launcher/actions/runs/53144034726) 성공.
- [자동 Pages53144034738](https://github.com/Team-HJD/team-hjd-game-test-launcher/actions/runs/53144034738) 성공. 실제HTTPS의 index/privacy/releases/release-feed.js가 검토한 소스와 정규화 후 일치했다. 고정키 검증 피드bytes/SHA 그대로, 구버전latest API 리디렉션도 동일Release437436474로 성공. 새 조직명의latest WindowsSetup/ARM·IntelDMG 세 링크가 모두200/정확크기로 도달했다. `testlauncher.teamhjd.com`과HTTPS강제 설정은 유지했다. DNS는 담당 채팅의 범위로 이 작업에서 변경하지 않았다.

새 Setup/DMG나 새 서명 피드는 이번 변경에서 발행하지 않았다. Native 양쪽URL 수락 코드는 다음 정식 바이너리 릴리즈에 포함해야 하며ARM/Intel 전체 native·delivery를 다시 수행한다. 이번 Windows 검사로 Mac 실행·사람OTP·기존 사용자GUI 자동업데이트·게임플레이를 통과했다고 주장하지 않는다. 기존 설치본 경로의 실제 서명피드·완전한payload 전달 검사와 실제GUI 업데이트는 별개다. 현재사용자에게 재설치나 재인증을 요구하는 변경은 없다.
