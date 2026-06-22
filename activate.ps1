# Add Python and GitHub CLI to the PATH of the current session
$Env:Path += ";C:\Users\HP\AppData\Local\Programs\Python\Python312"
$Env:Path += ";C:\Program Files\GitHub CLI"

# Activate the Python virtual environment
. .\venv\Scripts\Activate.ps1

Write-Host "Antigravity environment activated successfully!"
Write-Host "Python version: $(python --version)"
Write-Host "GitHub CLI version: $(gh --version)"
