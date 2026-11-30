# Khóa lượt chạy tự động logs\qa-daily.lock — dùng chung cho run-daily.ps1 (dot-source) và skill qa-approve (xem trạng thái).
#   Xem trạng thái: powershell -NoProfile -ExecutionPolicy Bypass -File scripts\qa-lock.ps1 -Action status   → 1 dòng JSON
#
# Nội dung khóa (JSON): { version, createdAt, host, project, runner: {pid,name,startTime}, child: {pid,name,startTime}|null }
# Tiến trình chủ khóa CÒN HOẠT ĐỘNG khi: PID còn tồn tại, cùng tên tiến trình, và thời điểm khởi động khớp bản ghi
# (lệch ≤ 2 giây) — PID bị tiến trình khác dùng lại → coi là đã dừng. Khóa kiểu cũ (rỗng / không đọc được): tìm tiến
# trình lượt tự động (dòng lệnh chứa run-daily.ps1 / /qa-daily / automation-settings.json) khởi động TRƯỚC lúc tạo khóa.
# Chỉ giải phóng khóa khi XÁC NHẬN mọi tiến trình chủ đã dừng (không bao giờ giải phóng chỉ vì khóa đã cũ).
param([string]$Action = '')

$script:QaLockPath = Join-Path (Split-Path -Parent $PSScriptRoot) 'logs\qa-daily.lock'

function Get-QaProcInfo([int]$Id) {
  $p = Get-Process -Id $Id -ErrorAction SilentlyContinue
  if (-not $p) { return $null }
  $st = $null
  try { $st = $p.StartTime.ToUniversalTime().ToString('o') } catch { }
  return [pscustomobject]@{ pid = $Id; name = $p.ProcessName; startTime = $st }
}

function New-QaOwnerRecord([int]$Id) {
  $i = Get-QaProcInfo $Id
  if (-not $i) { return $null }
  return [ordered]@{ pid = $i.pid; name = $i.name; startTime = $i.startTime }
}

function Test-QaOwnerAlive($rec) {
  if (-not $rec -or -not $rec.pid) { return $false }
  $cur = Get-QaProcInfo ([int]$rec.pid)
  if (-not $cur) { return $false }
  if ($rec.name -and $cur.name -ne $rec.name) { return $false }
  if ($rec.startTime -and $cur.startTime) {
    $a = [datetime]::Parse($rec.startTime).ToUniversalTime()
    $b = [datetime]::Parse($cur.startTime).ToUniversalTime()
    if ([math]::Abs(($a - $b).TotalSeconds) -gt 2) { return $false }
  }
  return $true
}

# Tiến trình lượt tự động đang chạy, khởi động trước $before (dùng cho khóa kiểu cũ không có PID).
function Find-QaDailyProcess([datetime]$before) {
  Get-CimInstance Win32_Process -ErrorAction SilentlyContinue |
    Where-Object {
      $_.ProcessId -ne $PID -and $_.CommandLine -and
      $_.CommandLine -match 'run-daily\.ps1|/qa-daily|automation-settings\.json' -and
      $_.CreationDate -le $before.AddSeconds(2)
    } |
    Select-Object ProcessId, Name, CreationDate
}

function Get-QaLockStatus {
  if (-not (Test-Path $script:QaLockPath)) { return [pscustomobject]@{ state = 'free'; reason = 'không có khóa' } }
  $item = Get-Item $script:QaLockPath
  $info = $null
  try { $info = Get-Content $script:QaLockPath -Raw -ErrorAction Stop | ConvertFrom-Json } catch { }
  if ($info -and $info.runner) {
    $created = [datetime]::Parse($info.createdAt)
    $age = [math]::Round(((Get-Date) - $created).TotalHours, 2)
    $alive = @()
    if (Test-QaOwnerAlive $info.runner) { $alive += "runner $($info.runner.pid)" }
    if (Test-QaOwnerAlive $info.child) { $alive += "child $($info.child.pid)" }
    if ($alive.Count -gt 0) {
      $note = if ($age -gt 6) { " — chạy quá 6 giờ, QA nên kiểm tra (không tự giải phóng)" } else { '' }
      return [pscustomobject]@{ state = 'alive'; reason = "tiến trình chủ còn chạy: $($alive -join ', ')$note"; project = $info.project; createdAt = $info.createdAt; ageHours = $age }
    }
    return [pscustomobject]@{ state = 'stale'; reason = "tiến trình chủ (runner $($info.runner.pid)$(if ($info.child) { ", child $($info.child.pid)" })) đã dừng hoặc PID đã bị dùng lại"; project = $info.project; createdAt = $info.createdAt; ageHours = $age }
  }
  # Khóa kiểu cũ: không có PID → dựa vào tiến trình lượt tự động đang chạy.
  $created = $item.LastWriteTime
  $procs = @(Find-QaDailyProcess $created)
  $age = [math]::Round(((Get-Date) - $created).TotalHours, 2)
  if ($procs.Count -gt 0) {
    return [pscustomobject]@{ state = 'alive'; reason = "khóa kiểu cũ; còn tiến trình lượt tự động: $(($procs | ForEach-Object { $_.ProcessId }) -join ', ')"; createdAt = $created.ToString('o'); ageHours = $age }
  }
  return [pscustomobject]@{ state = 'stale'; reason = 'khóa kiểu cũ (không ghi PID); không còn tiến trình lượt tự động nào khởi động trước lúc tạo khóa'; createdAt = $created.ToString('o'); ageHours = $age }
}

function New-QaLockFile {
  try {
    $fs = [System.IO.File]::Open($script:QaLockPath, [System.IO.FileMode]::CreateNew, [System.IO.FileAccess]::Write, [System.IO.FileShare]::None)
  }
  catch [System.IO.IOException] { return $false }
  try {
    $data = [ordered]@{ version = 2; createdAt = (Get-Date).ToString('o'); host = $env:COMPUTERNAME; project = $null; runner = (New-QaOwnerRecord $PID); child = $null }
    $bytes = [System.Text.Encoding]::UTF8.GetBytes(($data | ConvertTo-Json -Compress -Depth 4))
    $fs.Write($bytes, 0, $bytes.Length)
  }
  finally { $fs.Close() }
  return $true
}

# Lấy khóa. Trả về @{ ok; message }. Khóa sót chỉ được nhận lại khi Get-QaLockStatus xác nhận 'stale';
# bản khóa cũ được giữ lại thành qa-daily.lock.stale-<thời gian> để đối chiếu.
function Enter-QaLock {
  if (New-QaLockFile) { return @{ ok = $true; message = 'đã lấy khóa' } }
  $st = Get-QaLockStatus
  if ($st.state -eq 'alive') { return @{ ok = $false; message = "Lượt trước còn chạy, bỏ qua ($($st.reason))." } }
  if ($st.state -eq 'stale') {
    $dest = "$($script:QaLockPath).stale-$(Get-Date -Format 'yyyyMMdd-HHmmss')"
    try { Move-Item -LiteralPath $script:QaLockPath -Destination $dest -ErrorAction Stop }
    catch { return @{ ok = $false; message = 'Khóa sót vừa bị lượt khác xử lý, bỏ qua.' } }
    if (New-QaLockFile) { return @{ ok = $true; message = "Đã nhận lại khóa sót ($($st.reason)); bản cũ: $(Split-Path -Leaf $dest)" } }
    return @{ ok = $false; message = 'Không tạo được khóa (lượt khác vừa chạy), bỏ qua.' }
  }
  if (New-QaLockFile) { return @{ ok = $true; message = 'đã lấy khóa' } }
  return @{ ok = $false; message = 'Không tạo được khóa, bỏ qua.' }
}

function Test-QaLockMine {
  try { $info = Get-Content $script:QaLockPath -Raw -ErrorAction Stop | ConvertFrom-Json } catch { return $false }
  return ($info.runner -and [int]$info.runner.pid -eq $PID)
}

# Ghi tiến trình con (claude) + project đang chạy vào khóa — chỉ khi khóa là của tiến trình này.
function Set-QaLockChild([int]$ChildId, [string]$Project) {
  if (-not (Test-QaLockMine)) { return }
  $info = Get-Content $script:QaLockPath -Raw | ConvertFrom-Json
  $data = [ordered]@{
    version = 2; createdAt = $info.createdAt; host = $info.host; project = $Project
    runner = $info.runner; child = $(if ($ChildId) { New-QaOwnerRecord $ChildId } else { $null })
  }
  $tmp = "$($script:QaLockPath).tmp"
  [System.IO.File]::WriteAllText($tmp, ($data | ConvertTo-Json -Compress -Depth 4), [System.Text.Encoding]::UTF8)
  Move-Item -LiteralPath $tmp -Destination $script:QaLockPath -Force
}

# Trả khóa — chỉ khi khóa là của tiến trình này.
function Exit-QaLock {
  if (Test-QaLockMine) { Remove-Item -LiteralPath $script:QaLockPath -Force -ErrorAction SilentlyContinue }
}

if ($Action -eq 'status') {
  Get-QaLockStatus | ConvertTo-Json -Compress
}
