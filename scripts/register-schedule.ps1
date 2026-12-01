# Đăng ký lịch chạy tự động (dùng chung cho mọi project) trong giờ làm việc QA (09:00 – 18:00), thứ 2 – thứ 6:
#   09:00 · 11:00 · 13:30 · 15:30 · 17:00  (lượt cuối 17:00 để email tới trước 18:00)
# Chạy 1 lần: powershell -ExecutionPolicy Bypass -File scripts\register-schedule.ps1
# Gỡ lịch:    Unregister-ScheduledTask -TaskName 'QA-Automation-Daily' -Confirm:$false
$taskName = 'QA-Automation-Daily'

# Gỡ lịch cũ (tên cũ khi luồng chỉ dành cho SAT)
if (Get-ScheduledTask -TaskName 'SAT-Linear-Check' -ErrorAction SilentlyContinue) {
  Unregister-ScheduledTask -TaskName 'SAT-Linear-Check' -Confirm:$false
}

$script = Join-Path $PSScriptRoot 'run-daily.ps1'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' `
  -Argument "-NoProfile -WindowStyle Hidden -ExecutionPolicy Bypass -File `"$script`""
$days = 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'
$triggers = @('09:00', '11:00', '13:30', '15:30', '17:00') | ForEach-Object {
  New-ScheduledTaskTrigger -Weekly -DaysOfWeek $days -At $_
}
# -StartWhenAvailable: lỡ giờ (máy tắt) → chạy bù 1 lần khi máy bật lại.
# -WakeToRun: máy đang ngủ (sleep) → tự đánh thức để chạy. Máy TẮT HẲN thì không chạy được.
# Lượt trước chưa xong → lượt mới bỏ qua (mặc định IgnoreNew + file khóa trong run-daily.ps1).
# Giới hạn cả lượt = 6 giờ: mỗi project tự giới hạn 50 phút (run-daily.ps1) → đủ cho ~6 project; 2 giờ cũ cắt ngang
# từ project thứ 3 (D4). Lượt dài hơn khoảng cách 2 lịch → lịch sau tự bỏ qua (IgnoreNew + khóa), không chạy chồng.
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -WakeToRun `
  -ExecutionTimeLimit (New-TimeSpan -Hours 6)
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $triggers `
  -Settings $settings -Description 'QA automation: quét tracker các project đang bật, viết/chạy test, email QA' -Force
