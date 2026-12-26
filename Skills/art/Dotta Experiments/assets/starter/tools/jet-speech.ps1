# Speaks the lines of tools/jet-lines.json with the voices Windows brings along, as a stand-in until recorded or ElevenLabs voices are there (tools/jet-eleven.mjs).
# powershell.exe -ExecutionPolicy Bypass -File tools/jet-speech.ps1   -> tools/voices/<pilot>/<nn>.wav, then: python tools/jet-sounds.py voices
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[void][Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
[void][Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$how = [System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' } | Select-Object -First 1
function Wait-For($op, $type) { $t = $how.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
$who = @{ rook = @('Microsoft Mark', '1.18', '-8%'); frost = @('Microsoft Susan', '1.2', '-3%'); ember = @('Microsoft George', '1.3', '+9%') }
$lines = Get-Content "$PSScriptRoot\jet-lines.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
foreach ($p in $who.Keys) {
  $name, $rate, $pitch = $who[$p]; $s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -eq $name } | Select-Object -First 1
  $dir = "$PSScriptRoot\voices\$p"; New-Item -ItemType Directory -Force $dir | Out-Null; $i = 0
  foreach ($text in $lines.$p) {
    $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='$($s.Voice.Language)'><prosody rate='$rate' pitch='$pitch'>$([Security.SecurityElement]::Escape($text))</prosody></speak>"
    $st = Wait-For ($s.SynthesizeSsmlToStreamAsync($ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]); $r = New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0)); [void](Wait-For ($r.LoadAsync([uint32]$st.Size)) ([uint32])); $b = New-Object byte[] $st.Size; $r.ReadBytes($b); [IO.File]::WriteAllBytes(("{0}\{1:D2}.wav" -f $dir, $i), $b); $i++
  }
  "$p $i ($($s.Voice.DisplayName))"
}
