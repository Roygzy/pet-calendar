; SPDX-License-Identifier: AGPL-3.0-only
; Per-user installation. User data stays in the browser profile on removal.
Unicode true
RequestExecutionLevel user
SetCompressor /SOLID lzma
!include "MUI2.nsh"
!include "x64.nsh"
!define PRODUCT "Pet Calendar 2027"
!define UNKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\PetCalendarCommunity"
Name "${PRODUCT}"
OutFile "${BUILD}/PetCalendar-Setup.exe"
InstallDir "$LOCALAPPDATA\Programs\PetCalendarCommunity"
VIProductVersion "2.2.1.0"
VIAddVersionKey "ProductName" "${PRODUCT}"
VIAddVersionKey "CompanyName" "Pet Calendar contributors"
VIAddVersionKey "FileDescription" "${PRODUCT} · Community Setup"
VIAddVersionKey "LegalCopyright" "© 2026 Pet Calendar contributors"
VIAddVersionKey "FileVersion" "2.2.1"
!define MUI_ABORTWARNING
!define MUI_FINISHPAGE_RUN "$INSTDIR\PetCalendar-2027.exe"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
!insertmacro MUI_LANGUAGE "SimpChinese"
Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Windows x64 required. 请使用 64 位 Windows。"
    Abort
  ${EndIf}
  !insertmacro MUI_LANGDLL_DISPLAY
FunctionEnd
Section "Calendar"
  SetShellVarContext current
  SetOutPath "$INSTDIR"
  File "${BUILD}/PetCalendar-2027.exe"
  File "${BUILD}/Pip.ico"
  File "/oname=LICENSE.txt" "../LICENSE"
  File "../NOTICE.md"
  File "../web/poetry-license.txt"
  WriteUninstaller "$INSTDIR\Uninstall.exe"
  CreateShortcut "$SMPROGRAMS\${PRODUCT}.lnk" "$INSTDIR\PetCalendar-2027.exe" "" "$INSTDIR\Pip.ico"
  CreateShortcut "$DESKTOP\${PRODUCT}.lnk" "$INSTDIR\PetCalendar-2027.exe" "" "$INSTDIR\Pip.ico"
  WriteRegStr HKCU "${UNKEY}" "DisplayName" "${PRODUCT}"
  WriteRegStr HKCU "${UNKEY}" "DisplayVersion" "2.2.1"
  WriteRegStr HKCU "${UNKEY}" "Publisher" "Pet Calendar contributors"
  WriteRegStr HKCU "${UNKEY}" "DisplayIcon" "$INSTDIR\Pip.ico"
  WriteRegStr HKCU "${UNKEY}" "UninstallString" '"$INSTDIR\Uninstall.exe"'
  WriteRegDWORD HKCU "${UNKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNKEY}" "NoRepair" 1
SectionEnd
Section "Uninstall"
  SetShellVarContext current
  Delete "$SMPROGRAMS\${PRODUCT}.lnk"
  Delete "$DESKTOP\${PRODUCT}.lnk"
  Delete "$INSTDIR\PetCalendar-2027.exe"
  Delete "$INSTDIR\Pip.ico"
  Delete "$INSTDIR\LICENSE.txt"
  Delete "$INSTDIR\NOTICE.md"
  Delete "$INSTDIR\poetry-license.txt"
  Delete "$INSTDIR\Uninstall.exe"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "${UNKEY}"
SectionEnd
