# <img src="assets/MangoMD.svg" width="42" height="42" alt=""> MangoMD

Windows x64용 로컬 Markdown 편집기입니다. 파일명과 본문을 검색하고, 문서를 탭이나 분할 창으로 나란히 보며 편집할 수 있습니다. 표는 원본 데이터를 유지하면서 12가지 차트로 표시할 수 있으며, 연결된 노트는 그래프로 탐색합니다. 편집 용지를 설정한 후 인쇄하거나 PDF·Word·ODT·PNG로 내보낼 수 있습니다.

[공식 다운로드 페이지](https://mangomd.vercel.app/) · [최신 Windows 릴리스](https://github.com/myflair77/MangoMD/releases/latest)

설치 후 **도움말 → MangoMD 사용 가이드**를 누르면 가이드와 독서 모임 실습 자료가 앱 안에서 열립니다.

## 설치

Windows 탐색기에서 `.md` 또는 `.markdown` 파일을 우클릭하면 **MangoMD로 열기**와 **MangoMD로 PDF 변환**을 사용할 수 있습니다. Windows 11 간소화 메뉴에서는 **더 많은 옵션 표시**를 누르세요.

다운로드한 `MangoMD-Setup-<버전>-x64.exe`를 실행하세요. 설치 후 시작 메뉴의 MangoMD에서 문서를 열거나 `.md`, `.markdown`, `.txt`, `.json` 파일을 시작 화면에 끌어다 놓을 수 있습니다. 문서 탭은 우측·하단으로 분할하거나 새 창으로 이동할 수 있습니다.

설치 시 Windows **연결 프로그램**의 `.md`·`.markdown` 앱 후보에 MangoMD가 등록됩니다. 수동 설치의 마지막 화면에는 **Markdown 기본 앱 선택하기 (Windows 설정 열기)**가 기본으로 체크되어 있습니다. **마침**을 누르면 Windows 설정에서 기본 Markdown 앱을 선택할 수 있습니다. 앱 내 자동 업데이트와 무인 설치는 이 화면을 건너뜁니다. 기본 앱은 앱의 **설정 → Windows 기본 Markdown 앱 설정…**에서도 언제든 변경할 수 있습니다.

설치 파일은 코드 서명을 하지 않았습니다. 검증용 SHA-256은 `release/SHA256SUMS.txt`에 있습니다. 배포판은 실행할 때 별도의 로그인이나 외부 계정을 요구하지 않습니다.

문서 창에서는 상단 리본 바의 **파일**·**설정**·**도움말** 메뉴에서 저장·다른 이름으로 저장·내보내기(PDF/DOCX/ODT/PNG)·인쇄·시작 화면을 사용할 수 있습니다. **도움말 → 오류 문의·개선 건의 → myflair77@gmail.com**을 누르면 주소가 클립보드에 복사됩니다.

## 업데이트

앱을 시작할 때와 실행 중 4시간마다 새 버전을 확인합니다. **업데이트**를 누르면 설치 파일을 내려받아 검증한 뒤 기존 위치에 설치하고 다시 시작합니다. 저장하지 않은 문서가 있으면 작업을 마치고 앱을 종료할 때 설치합니다. **도움말 → 업데이트 확인**에서 직접 확인할 수도 있습니다.

Windows용 0.3.30부터는 이전 설치 파일의 캐시를 재사용해 변경된 블록만 내려받습니다. 캐시가 없거나 차등 다운로드를 검증할 수 없으면 설치 파일 전체를 받아 업데이트합니다. 0.3.29 이하에서 0.3.30으로 올릴 때는 기존 방식으로 전체 파일을 받습니다.

## 소스 및 재빌드

새 설치 파일을 배포할 때는 `package.json`의 버전을 올립니다. 설치 파일 이름은 `release/MangoMD-Setup-<버전>-x64.exe`입니다.

로컬 소스는 `upstream`의 `mangomd` 브랜치에 있습니다. `apps/markdown`이 편집기를, `apps/shell/src/main/mango.ts`가 MangoMD 창·메뉴·PDF 변환을 담당합니다. `tools/mangomd.patch`에 MangoMD 커스텀 변경 전체가 들어 있습니다.

빌드 PC에서 Git, Node.js 22.12 이상, npm 10 이상을 준비하고 프로젝트 루트에서 다음을 실행합니다.

```powershell
.\build.ps1
```

## Vercel 다운로드 페이지

1. GitHub의 버전별 릴리스에 설치 파일과 같은 이름의 `.exe.blockmap` 파일, `SHA256SUMS.txt`를 함께 올립니다. 이전 릴리스의 블록 맵도 유지합니다. 설치 파일의 HTTPS 다운로드 주소를 복사합니다.
2. Vercel 프로젝트의 Root Directory를 `vercel`로 지정합니다.
3. 환경 변수 `INSTALLER_URL`에 다운로드 주소를 넣고 배포합니다.

새 설치 파일로 교체한 후에는 `node tools/release.mjs`로 메타데이터를 갱신하세요. 로컬 미리보기는 `node vercel/build.mjs --local-preview`로 생성합니다.
