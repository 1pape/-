Dim shell, serverScript, edgePath, launchUrl
Set shell = CreateObject("WScript.Shell")

serverScript = "c:\Users\宇1830\CodeBuddy\20261207100808"
edgePath = "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
launchUrl = "http://localhost:8000/launch.html?t=" & Timer

' 如果服务器没在运行，后台启动它
Dim running
running = False
Dim objWMIService, colProcesses, objProcess
Set objWMIService = GetObject("winmgmts:\\.\root\cimv2")
Set colProcesses = objWMIService.ExecQuery("Select * from Win32_Process Where Name = 'python.exe'")
For Each objProcess In colProcesses
  If InStr(objProcess.CommandLine, "http.server") > 0 Then
    running = True
  End If
Next

If Not running Then
  shell.CurrentDirectory = serverScript
  shell.Run "python -m http.server 8000", 0, False
  WScript.Sleep 1500
End If

' 用 Edge 应用模式打开（独立窗口，无地址栏）
shell.Run """" & edgePath & """ --app=""" & launchUrl & """", 1, False
