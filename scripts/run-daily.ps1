﻿# Lượt chạy tự động cho MỌI project đang bật (projects/*/project.json có "enabled": true).
# Task Scheduler gọi file này (xem scripts/register-schedule.ps1).
# Chạy tay để thử: powershell -ExecutionPolicy Bypass -File scripts\run-daily.ps1
#
# Độ ổn định đa project:
#  - Khóa logs\qa-daily.lock (scripts/qa-lock.ps1): tạo NGUYÊN TỬ, ghi PID + tên + thời điểm khởi động của tiến trình
#    này và của claude đang chạy, cùng thời điểm tạo khóa → không chạy chồng. Khóa sót chỉ được nhận lại khi XÁC NHẬN
#    tiến trình chủ đã dừng (PID không còn / bị dùng lại); không bao giờ nhận lại chỉ vì khóa đã cũ.
#  - Đầu lượt: scripts/check-projects.mjs --repair --backup (state hỏng → khôi phục từ .bak; state tốt → sao lưu).
#  - Mỗi project 1 tiến trình claude riêng, giới hạn thời gian → 1 project lỗi / treo không làm dừng project khác.
$ErrorActionPreference = 'Stop'
$repo = Split-Path -Parent $PSScriptRoot
Set-Location $repo

$projectTimeoutMin = 50
$logDir = Join-Path $repo 'logs'
New-Item -ItemType Directory -Force $logDir | Out-Null
$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
$log = Join-Path $logDir "qa-daily-$stamp.log"

function Write-Log([string]$msg) {
  "$(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') $msg" | Out-File $log -Append -Encoding utf8
}

. (Join-Path $PSScriptRoot 'qa-lock.ps1')   # Enter-QaLock / Set-QaLockChild / Exit-QaLock

$acq = Enter-QaLock
if (-not $acq.ok) { Write-Log $acq.message; exit 0 }
if ($acq.message -ne 'đã lấy khóa') { Write-Log $acq.message }

try {
  # 1. Kiểm tra cấu hình + state mọi project; khôi phục state hỏng; sao lưu state tốt.
  Write-Log 'check-projects:'
  & node scripts/check-projects.mjs --repair --backup 2>&1 | Out-File $log -Append -Encoding utf8

  # 2. Từng project đang bật — tiến trình riêng, có giới hạn thời gian.
  $projects = @(& node scripts/check-projects.mjs --list-enabled)
  $claude = (Get-Command claude -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
  $settings = Join-Path $PSScriptRoot 'automation-settings.json'
  # Đánh dấu lượt tự động: qa-state.mjs / approve-check.mjs từ chối các lệnh chỉ dành cho QA (tạm dừng / tiếp tục,
  # xác nhận đã sửa flaky, dấu duyệt ghi tracker) — thêm 1 lớp ngoài luật quyền trong automation-settings.json.
  $env:QA_AUTO_RUN = '1'
  foreach ($key in $projects) {
    if (-not ($key -match '^[a-z0-9-]+$')) { continue }
    $out = Join-Path $logDir "qa-daily-$stamp-$key.out.log"
    $err = Join-Path $logDir "qa-daily-$stamp-$key.err.log"
    Write-Log "== Project ${key}: bắt đầu"
    try {
      # Email gửi qua SendGrid bằng scripts/send-mail.mjs (tự đọc .env.notify) — không đưa địa chỉ email vào prompt.
      $claudeArgs = @('-p', "`"/qa-daily $key`"", '--settings', "`"$settings`"",
        '--permission-mode', 'dontAsk', '--permission-prompts', 'none', '--no-session-persistence')
      $p = Start-Process -FilePath $claude -ArgumentList $claudeArgs -NoNewWindow -PassThru `
        -RedirectStandardOutput $out -RedirectStandardError $err
      Set-QaLockChild $p.Id $key
      if (-not $p.WaitForExit($projectTimeoutMin * 60 * 1000)) {
        & taskkill /PID $p.Id /T /F 2>&1 | Out-Null
        Write-Log "== Project ${key}: HẾT GIỜ ($projectTimeoutMin phút) → đã dừng; lượt sau làm tiếp phần dở (inFlight)."
      }
      else {
        Write-Log "== Project ${key}: xong (mã $($p.ExitCode))"
      }
    }
    catch {
      Write-Log "== Project ${key}: LỖI $($_.Exception.Message) → chuyển sang project khác."
    }
    finally {
      Set-QaLockChild 0 $null
    }
  }
}
catch {
  Write-Log "LỖI: $($_.Exception.Message)"
}
finally {
  Exit-QaLock
}
