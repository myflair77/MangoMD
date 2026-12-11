!define MANGO_MD_ID "MangoMD.Document"
!define MANGO_APP "Software\Classes\Applications\MangoMD.exe"
!define MANGO_CAPS "Software\MangoMD\Capabilities"
!define MANGO_MD_KEY "Software\Classes\${MANGO_MD_ID}"
!define MANGO_OPEN '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "%1"'
!define MANGO_PDF_CMD '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" "--mango-export-pdf=%1"'
!define MANGO_ICON '"$INSTDIR\resources\MangoMD-${VERSION}.ico",0'

!macro customHeader
  LangString mangoDefaultMdLabel ${LANG_KOREAN} "Markdown 기본 앱 선택하기 (Windows 설정 열기)"
  LangString mangoDefaultMdLabel ${LANG_ENGLISH} "Choose the default Markdown app (open Windows Settings)"
!macroend

!macro customFinishPage
  Function mangoOpenDefaultMdSettings
    ${If} $installMode == "all"
      StrCpy $1 "ms-settings:defaultapps?registeredAppMachine=MangoMD"
    ${Else}
      StrCpy $1 "ms-settings:defaultapps?registeredAppUser=MangoMD"
    ${EndIf}
    ${StdUtils.ExecShellAsUser} $0 "$WINDIR\explorer.exe" "open" "$1"
  FunctionEnd

  !insertmacro skipPageIfUpdated
  !define MUI_FINISHPAGE_SHOWREADME
  !define MUI_FINISHPAGE_SHOWREADME_TEXT "$(mangoDefaultMdLabel)"
  !define MUI_FINISHPAGE_SHOWREADME_FUNCTION mangoOpenDefaultMdSettings
  !insertmacro MUI_PAGE_FINISH
!macroend

!macro registerContextMenu EXT
  WriteRegStr SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.open" "" "MangoMD로 열기"
  WriteRegStr SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.open" "Icon" '${MANGO_ICON}'
  WriteRegStr SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.open\command" "" '${MANGO_OPEN}'
  WriteRegStr SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.pdf" "" "MangoMD로 PDF 변환"
  WriteRegStr SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.pdf" "Icon" '${MANGO_ICON}'
  WriteRegStr SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.pdf\command" "" '${MANGO_PDF_CMD}'
!macroend

!macro unregisterContextMenu EXT
  DeleteRegKey SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.open"
  DeleteRegKey SHCTX "Software\Classes\SystemFileAssociations\${EXT}\shell\MangoMD.pdf"
!macroend

!macro registerMdApp
  WriteRegStr SHCTX "${MANGO_MD_KEY}" "" "MangoMD Markdown 문서"
  WriteRegStr SHCTX "${MANGO_MD_KEY}\DefaultIcon" "" '${MANGO_ICON}'
  WriteRegStr SHCTX "${MANGO_MD_KEY}\shell\open\command" "" '${MANGO_OPEN}'
  WriteRegStr SHCTX "${MANGO_MD_KEY}\Application" "ApplicationName" "MangoMD"
  WriteRegStr SHCTX "${MANGO_MD_KEY}\Application" "ApplicationIcon" '${MANGO_ICON}'
  WriteRegNone SHCTX "Software\Classes\.md\OpenWithProgids" "${MANGO_MD_ID}"
  WriteRegNone SHCTX "Software\Classes\.markdown\OpenWithProgids" "${MANGO_MD_ID}"
  WriteRegStr SHCTX "${MANGO_APP}" "FriendlyAppName" "MangoMD"
  WriteRegStr SHCTX "${MANGO_APP}\SupportedTypes" ".md" ""
  WriteRegStr SHCTX "${MANGO_APP}\SupportedTypes" ".markdown" ""
  WriteRegStr SHCTX "${MANGO_APP}\DefaultIcon" "" '${MANGO_ICON}'
  WriteRegStr SHCTX "${MANGO_APP}\shell\open\command" "" '${MANGO_OPEN}'
  WriteRegStr SHCTX "${MANGO_CAPS}" "ApplicationName" "MangoMD"
  WriteRegStr SHCTX "${MANGO_CAPS}" "ApplicationDescription" "Markdown 뷰어 및 편집기"
  WriteRegStr SHCTX "${MANGO_CAPS}" "ApplicationIcon" '${MANGO_ICON}'
  WriteRegStr SHCTX "${MANGO_CAPS}\FileAssociations" ".md" "${MANGO_MD_ID}"
  WriteRegStr SHCTX "${MANGO_CAPS}\FileAssociations" ".markdown" "${MANGO_MD_ID}"
  WriteRegStr SHCTX "Software\RegisteredApplications" "MangoMD" "${MANGO_CAPS}"
  FileOpen $1 "$INSTDIR\resources\association-scope.txt" w
  ${If} $installMode == "all"
    FileWrite $1 "all"
  ${Else}
    FileWrite $1 "user"
  ${EndIf}
  FileClose $1
  !insertmacro registerContextMenu ".md"
  !insertmacro registerContextMenu ".markdown"
!macroend

!macro unregisterMdApp
  DeleteRegValue SHCTX "Software\RegisteredApplications" "MangoMD"
  DeleteRegKey SHCTX "${MANGO_CAPS}"
  DeleteRegKey /ifempty SHCTX "Software\MangoMD"
  DeleteRegValue SHCTX "Software\Classes\.md\OpenWithProgids" "${MANGO_MD_ID}"
  DeleteRegValue SHCTX "Software\Classes\.markdown\OpenWithProgids" "${MANGO_MD_ID}"
  DeleteRegKey SHCTX "${MANGO_MD_KEY}"
  DeleteRegKey SHCTX "${MANGO_APP}"
  !insertmacro unregisterContextMenu ".md"
  !insertmacro unregisterContextMenu ".markdown"
!macroend

!macro customInstall
  !insertmacro registerMdApp
  SetOutPath "$INSTDIR"
  ExecWait '"$INSTDIR\${APP_EXECUTABLE_FILENAME}" --refresh-mango-shortcuts'
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend

!macro customUnInstall
  !insertmacro unregisterMdApp
  System::Call 'shell32::SHChangeNotify(i 0x08000000, i 0, p 0, p 0)'
!macroend
