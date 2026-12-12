// VaultKeyGateWindow.cs
// Reusable Unity Editor plugin gate for https://vault.nsawill.co.uk
// Place inside any Editor/ folder in your Unity plugin or package.
//
// Usage:
//   VaultKeyGate.EnsureUnlocked(
//     projectTitle: "My Unity Tool",
//     buildId: 1,
//     onUnlocked: () => MyToolWindow.ShowWindow()
//   );

using System;
using System.Text;
using UnityEditor;
using UnityEngine;
using UnityEngine.Networking;

namespace VaultKeyGate
{
    public static class VaultKeyGate
    {
        private const string DefaultVaultUrl = "https://vault.nsawill.co.uk";

        public static string ActiveToken { get; private set; } = "";
        public static string ActiveVaultUrl { get; private set; } = DefaultVaultUrl;
        public static int ActiveProjectId { get; private set; } = 0;

        [Serializable]
        private class LoginRequest
        {
            public string email;
            public string password;
        }

        [Serializable]
        private class LoginResponse
        {
            public string token;
            public string error;
        }

        [Serializable]
        private class UnlockRequest
        {
            public string platform;
        }

        [Serializable]
        private class UnlockResponse
        {
            public bool ok;
            public string error;
            public string version;
        }

        public static void EnsureUnlocked(
            string projectTitle,
            int projectId,
            Action onUnlocked,
            string vaultUrl = DefaultVaultUrl
        )
        {
            string baseUrl = vaultUrl.TrimEnd('/');
            string envToken = Environment.GetEnvironmentVariable("VAULT_TOKEN") ?? "";
            if (!string.IsNullOrEmpty(envToken))
            {
                VerifyToken(baseUrl, projectId, envToken, (ok, _, _) =>
                {
                    if (ok)
                    {
                        SetProcessSession(baseUrl, projectId, envToken);
                        onUnlocked?.Invoke();
                        return;
                    }
                    VaultKeyGateWindow.Open(projectTitle, projectId, baseUrl, onUnlocked);
                });
                return;
            }
            VaultKeyGateWindow.Open(projectTitle, projectId, baseUrl, onUnlocked);
        }

        private static void SetProcessSession(string baseUrl, int projectId, string token)
        {
            ActiveToken = token;
            ActiveVaultUrl = baseUrl;
            ActiveProjectId = projectId;
            Environment.SetEnvironmentVariable("VAULT_TOKEN", token);
            Environment.SetEnvironmentVariable("VAULT_URL", baseUrl);
            Environment.SetEnvironmentVariable("VAULT_PROJECT_ID", projectId.ToString());
        }

        internal static void LoginAndUnlock(
            string baseUrl,
            int projectId,
            string email,
            string password,
            Action<bool, string> done
        )
        {
            string body = JsonUtility.ToJson(new LoginRequest
            {
                email = email.Trim(),
                password = password,
            });
            PostJson(baseUrl + "/api/login", body, null, (ok, _, raw) =>
            {
                var parsed = ParseJson<LoginResponse>(raw);
                if (!ok || parsed == null || string.IsNullOrEmpty(parsed.token))
                {
                    done(false, parsed?.error ?? "Invalid email or password");
                    return;
                }
                VerifyToken(baseUrl, projectId, parsed.token, (unlocked, _, err) =>
                {
                    if (!unlocked)
                    {
                        done(false, err);
                        return;
                    }
                    SetProcessSession(baseUrl, projectId, parsed.token);
                    done(true, "");
                });
            });
        }

        private static void VerifyToken(
            string baseUrl,
            int projectId,
            string token,
            Action<bool, long, string> done
        )
        {
            string body = JsonUtility.ToJson(new UnlockRequest { platform = "unity-editor" });
            string url = $"{baseUrl}/api/projects/{projectId}/unlock";
            PostJson(url, body, token, (ok, status, raw) =>
            {
                var parsed = ParseJson<UnlockResponse>(raw);
                if (ok && parsed != null && parsed.ok)
                {
                    done(true, status, "");
                    return;
                }
                done(false, status, parsed?.error ?? $"Access denied (HTTP {status})");
            });
        }

        private static void PostJson(
            string url,
            string jsonBody,
            string bearerToken,
            Action<bool, long, string> callback
        )
        {
            var req = new UnityWebRequest(url, "POST");
            req.uploadHandler = new UploadHandlerRaw(Encoding.UTF8.GetBytes(jsonBody));
            req.downloadHandler = new DownloadHandlerBuffer();
            req.SetRequestHeader("Content-Type", "application/json");
            if (!string.IsNullOrEmpty(bearerToken))
            {
                req.SetRequestHeader("Authorization", "Bearer " + bearerToken);
            }

            var op = req.SendWebRequest();
            op.completed += _ =>
            {
                bool ok = req.result == UnityWebRequest.Result.Success && req.responseCode == 200;
                long code = req.responseCode;
                string text = req.downloadHandler?.text ?? "";
                req.Dispose();
                callback(ok, code, text);
            };
        }

        private static T ParseJson<T>(string raw) where T : class
        {
            if (string.IsNullOrEmpty(raw)) return null;
            try
            {
                return JsonUtility.FromJson<T>(raw);
            }
            catch
            {
                return null;
            }
        }
    }

    public class VaultKeyGateWindow : EditorWindow
    {
        private string _projectTitle = "Vault Plugin";
        private int _buildId;
        private string _vaultUrl = "https://vault.nsawill.co.uk";
        private Action _onUnlocked;

        private string _email = "";
        private string _password = "";
        private bool _busy;
        private string _error = "";

        public static void Open(
            string projectTitle,
            int buildId,
            string vaultUrl,
            Action onUnlocked
        )
        {
            var win = GetWindow<VaultKeyGateWindow>(true, projectTitle + " · Vault Key Gate");
            win.minSize = new Vector2(360, 230);
            win.maxSize = new Vector2(440, 280);
            win._projectTitle = projectTitle;
            win._buildId = buildId;
            win._vaultUrl = vaultUrl;
            win._onUnlocked = onUnlocked;
            win._email = "";
            win._password = "";
            win._error = "";
            win.ShowUtility();
        }

        private void OnGUI()
        {
            GUILayout.Space(10);
            EditorGUILayout.LabelField(_projectTitle, EditorStyles.boldLabel);
            EditorGUILayout.LabelField(
                "Sign in with your vault.nsawill.co.uk account",
                EditorStyles.miniLabel
            );
            GUILayout.Space(8);

            _email = EditorGUILayout.TextField("Vault email", _email);
            _password = EditorGUILayout.PasswordField("Password", _password);

            if (!string.IsNullOrEmpty(_error))
            {
                GUILayout.Space(6);
                EditorGUILayout.HelpBox(_error, MessageType.Error);
            }

            GUILayout.Space(10);
            GUI.enabled = !_busy;
            if (GUILayout.Button(_busy ? "Verifying..." : "Verify & Unlock", GUILayout.Height(30)))
            {
                _busy = true;
                _error = "";
                string submittedPassword = _password;
                _password = "";
                VaultKeyGate.LoginAndUnlock(
                    _vaultUrl,
                    _buildId,
                    _email,
                    submittedPassword,
                    (ok, err) =>
                    {
                        _busy = false;
                        if (!ok)
                        {
                            _error = err;
                            Repaint();
                            return;
                        }
                        Close();
                        _onUnlocked?.Invoke();
                    }
                );
            }
            GUI.enabled = true;
        }
    }
}
