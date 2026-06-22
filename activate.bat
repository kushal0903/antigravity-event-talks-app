@echo off
set "PATH=%PATH%;C:\Users\HP\AppData\Local\Programs\Python\Python312;C:\Program Files\GitHub CLI"
call .\venv\Scripts\activate.bat
echo Antigravity environment activated successfully!
python --version
gh --version
