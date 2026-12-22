@echo off
rem Arranca el servidor de desarrollo de Expo con Node, Git y adb en el PATH
rem aunque la terminal se haya abierto antes de instalarlos.
set "PATH=%LOCALAPPDATA%\Programs\nodejs;C:\Program Files\Git\cmd;%LOCALAPPDATA%\Android\Sdk\platform-tools;%APPDATA%\npm;%PATH%"
cd /d "%~dp0"
npx expo start %*
