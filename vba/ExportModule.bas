' --- Project: Config_Generator_for_WebAutomation ---
' Description: 
' 業務支援プラグイン用の設定ファイルをExcelから書き出すマクロ。
' --------------------------------------------------

Sub ExportSettingJSON()
    Dim ws As Worksheet
    Dim lastRow As Long
    Dim i As Long
    Dim json As String
    Dim filePath As String
    Dim gasUrl As String
    
    ' 汎用的なシート名「Settings」を対象とする
    On Error Resume Next
    Set ws = ThisWorkbook.Sheets("Settings")
    If ws Is Nothing Then
        MsgBox "「Settings」シートが見つかりません。シート名を確認してください。"
        Exit Sub
    End If
    On Error GoTo 0
    
    lastRow = ws.Cells(ws.Rows.Count, "A").End(xlUp).Row
    If lastRow < 2 Then
        MsgBox "設定データが入力されていません。"
        Exit Sub
    End If
    
    ' F1セルからGASのURL（配信エンジンURL）を取得
    gasUrl = ws.Range("F1").Value
    If gasUrl = "" Then
        MsgBox "F1セルに配信エンジンのURLをセットしてください。"
        Exit Sub
    End If
    
    ' JSONの組み立て
    json = "{"
    json = json & """gasUrl"":""" & CleanJS(gasUrl) & ""","
    json = json & """rules"": ["
    
    For i = 2 To lastRow
        json = json & "{"
        json = json & """name"":""" & CleanJS(ws.Cells(i, 1).Value) & ""","   ' 要素識別子
        json = json & """label"":""" & CleanJS(ws.Cells(i, 2).Value) & ""","  ' 画面表示ラベル
        json = json & """type"":""" & CleanJS(ws.Cells(i, 3).Value) & ""","   ' 処理タイプ
        json = json & """content"":""" & CleanJS(ws.Cells(i, 4).Value) & """" ' 挿入内容
        json = json & "}"
        If i < lastRow Then json = json & ","
    Next i
    
    json = json & "]}"
    
    ' 保存パスの設定
    filePath = ThisWorkbook.Path & "\setting.json"
    
    ' UTF-8形式で書き出し（ADODB.Streamを使用）
    Dim stream As Object
    Set stream = CreateObject("ADODB.Stream")
    With stream
        .Type = 2 ' adTypeText
        .Charset = "UTF-8"
        .Open
        .WriteText json
        .SaveToFile filePath, 2 ' adSaveCreateOverWrite
        .Close
    End With
    
    MsgBox "設定ファイル（JSON）を書き出しました。" & vbCrLf & _
           "保存先: " & filePath
End Sub

' --- 補助関数：文字列のエスケープ処理 ---
Function CleanJS(ByVal txt As String) As String
    If IsNull(txt) Then
        CleanJS = ""
        Exit Function
    End If
    
    ' JSON予約文字および改行のエスケープ
    txt = Replace(txt, "\", "\\")
    txt = Replace(txt, """", "\""")
    txt = Replace(txt, vbCrLf, "\n")
    txt = Replace(txt, vbLf, "\n")
    txt = Replace(txt, vbCr, "\n")
    CleanJS = txt
End Function