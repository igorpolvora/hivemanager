@echo off
setlocal
set BASEDIR=%~dp0
java -cp "%BASEDIR%\.mvn\wrapper\maven-wrapper.jar" org.apache.maven.wrapper.MavenWrapperMain %*
