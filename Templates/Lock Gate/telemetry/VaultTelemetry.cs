// VaultTelemetry.cs
// Reusable Unity game / Editor plugin session telemetry client for https://vault.nsawill.co.uk
// Buffers gameplay or plugin events and flushes on exit using the user's Vault Bearer token.

using System;
using System.Collections.Generic;
using System.Text;
using UnityEngine;
using UnityEngine.Networking;

namespace VaultKeyGate
{
    public class VaultTelemetrySession
    {
        private readonly string _vaultUrl;
        private readonly int _projectId;
        private readonly string _buildVersion;
        private readonly string _appType;
        private readonly string _platform;
        private readonly float _sampleRateHz;
        private readonly string _startedAt;
        private readonly float _startTime;
        private readonly List<string> _eventJson = new List<string>();
        private string _bearerToken;
        private bool _flushed;

        public VaultTelemetrySession(
            int projectId = 0,
            string bearerToken = "",
            string buildVersion = "",
            string appType = "game",
            string platform = "unity",
            float sampleRateHz = 0f,
            string vaultUrl = ""
        )
        {
            string resolvedUrl = FirstNonEmpty(
                vaultUrl,
                ReadArg("-vaultUrl"),
                Environment.GetEnvironmentVariable("VAULT_URL"),
                "https://vault.nsawill.co.uk"
            );
            string resolvedToken = FirstNonEmpty(
                bearerToken,
                ReadArg("-vaultToken"),
                Environment.GetEnvironmentVariable("VAULT_TOKEN")
            );
            string resolvedVersion = FirstNonEmpty(
                buildVersion,
                Environment.GetEnvironmentVariable("VAULT_BUILD_VERSION")
            );
            int resolvedProjectId = projectId;
            if (resolvedProjectId <= 0)
            {
                string rawId = FirstNonEmpty(
                    ReadArg("-vaultProjectId"),
                    Environment.GetEnvironmentVariable("VAULT_PROJECT_ID")
                );
                int.TryParse(rawId, out resolvedProjectId);
            }

            _vaultUrl = resolvedUrl.TrimEnd('/');
            _projectId = resolvedProjectId;
            _bearerToken = resolvedToken;
            _buildVersion = resolvedVersion;
            _appType = appType ?? "game";
            _platform = platform ?? "unity";
            _sampleRateHz = sampleRateHz;
            _startedAt = DateTime.UtcNow.ToString("o");
            _startTime = Time.realtimeSinceStartup;
        }

        private static string FirstNonEmpty(params string[] values)
        {
            foreach (string v in values)
            {
                if (!string.IsNullOrEmpty(v)) return v.Trim();
            }
            return "";
        }

        private static string ReadArg(string flagName)
        {
            string[] args = Environment.GetCommandLineArgs();
            for (int i = 0; i < args.Length - 1; i++)
            {
                if (string.Equals(args[i], flagName, StringComparison.OrdinalIgnoreCase))
                {
                    return args[i + 1];
                }
            }
            return "";
        }

        public void Track(string eventType, string label = "", float? value = null)
        {
            if (_eventJson.Count >= 5000) return;
            var ci = System.Globalization.CultureInfo.InvariantCulture;
            float t = Mathf.Round((Time.realtimeSinceStartup - _startTime) * 100f) / 100f;
            string valPart = value.HasValue
                ? $",\"value\":{value.Value.ToString(ci)}"
                : "";
            string row =
                $"{{\"type\":{Quote(eventType)},\"label\":{Quote(label)}," +
                $"\"t\":{t.ToString(ci)}{valPart}}}";
            _eventJson.Add(row);
        }

        public void TrackPosition(
            Vector3 pos,
            string label = "player",
            string eventType = "position"
        )
        {
            if (_eventJson.Count >= 5000) return;
            var ci = System.Globalization.CultureInfo.InvariantCulture;
            float t = Mathf.Round((Time.realtimeSinceStartup - _startTime) * 100f) / 100f;
            string row =
                $"{{\"type\":{Quote(eventType)},\"label\":{Quote(label)}," +
                $"\"x\":{pos.x.ToString(ci)},\"y\":{pos.y.ToString(ci)}," +
                $"\"z\":{pos.z.ToString(ci)},\"t\":{t.ToString(ci)}}}";
            _eventJson.Add(row);
        }

        public void TrackError(string label, string detail = "")
        {
            if (_eventJson.Count >= 5000) return;
            var ci = System.Globalization.CultureInfo.InvariantCulture;
            float t = Mathf.Round((Time.realtimeSinceStartup - _startTime) * 100f) / 100f;
            string row =
                $"{{\"type\":\"error\",\"label\":{Quote(label)}," +
                $"\"t\":{t.ToString(ci)},\"meta\":{{\"detail\":{Quote(detail)}}}}}";
            _eventJson.Add(row);
        }

        public void Flush()
        {
            if (_flushed || string.IsNullOrEmpty(_bearerToken)) return;
            _flushed = true;
            var ci = System.Globalization.CultureInfo.InvariantCulture;
            float dur = Mathf.Max(0f, Time.realtimeSinceStartup - _startTime);
            string endedAt = DateTime.UtcNow.ToString("o");
            string payload =
                "{" +
                $"\"build_version\":{Quote(_buildVersion)}," +
                $"\"app_type\":{Quote(_appType)}," +
                $"\"platform\":{Quote(_platform)}," +
                $"\"started_at\":{Quote(_startedAt)}," +
                $"\"ended_at\":{Quote(endedAt)}," +
                $"\"duration_secs\":{dur.ToString(ci)}," +
                $"\"sample_rate_hz\":{_sampleRateHz.ToString(ci)}," +
                $"\"events\":[{string.Join(",", _eventJson)}]" +
                "}";

            var req = new UnityWebRequest($"{_vaultUrl}/api/projects/{_projectId}/telemetry", "POST");
            req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(payload));
            req.downloadHandler = new DownloadHandlerBuffer();
            req.SetRequestHeader("Content-Type", "application/json");
            req.SetRequestHeader("Authorization", "Bearer " + _bearerToken);
            var op = req.SendWebRequest();
            op.completed += _ => req.Dispose();
        }

        private static string Quote(string raw)
        {
            var sb = new StringBuilder();
            sb.Append('"');
            foreach (char ch in raw ?? "")
            {
                switch (ch)
                {
                    case '\\': sb.Append("\\\\"); break;
                    case '"': sb.Append("\\\""); break;
                    case '\r': sb.Append("\\r"); break;
                    case '\n': sb.Append("\\n"); break;
                    case '\t': sb.Append("\\t"); break;
                    default:
                        if (ch < 0x20)
                        {
                            sb.AppendFormat("\\u{0:x4}", (int)ch);
                        }
                        else
                        {
                            sb.Append(ch);
                        }
                        break;
                }
            }
            sb.Append('"');
            return sb.ToString();
        }
    }
}
