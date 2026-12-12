# vault_telemetry.gd
# Reusable Godot 4 autoload telemetry client for https://vault.nsawill.co.uk
# Buffers gameplay events & sampled positions and flushes on exit via the user's Vault Bearer token.

extends Node

@export var vault_url: String = "https://vault.nsawill.co.uk"
@export var project_id: int = 0
@export var build_version: String = ""
@export var app_type: String = "game"
@export var sample_rate_hz: float = 1.0

var bearer_token: String = ""
var _started_at: String = ""
var _start_msec: int = 0
var _events: Array = []
var _summary: Dictionary = {}
var _flushed: bool = false
var _quitting: bool = false

func _read_cli_arg(flag_name: String) -> String:
	var all_args := PackedStringArray()
	all_args.append_array(OS.get_cmdline_args())
	all_args.append_array(OS.get_cmdline_user_args())
	for i in range(all_args.size() - 1):
		if all_args[i].to_lower() == flag_name.to_lower():
			return all_args[i + 1].strip_edges()
	return ""

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	get_tree().set_auto_accept_quit(false)
	if bearer_token.is_empty():
		var cli_tok := _read_cli_arg("-vaultToken")
		bearer_token = cli_tok if not cli_tok.is_empty() else OS.get_environment("VAULT_TOKEN").strip_edges()
	if vault_url.is_empty() or vault_url == "https://vault.nsawill.co.uk":
		var env_url := _read_cli_arg("-vaultUrl")
		if env_url.is_empty():
			env_url = OS.get_environment("VAULT_URL").strip_edges()
		if not env_url.is_empty():
			vault_url = env_url
	if project_id <= 0:
		var raw_id := _read_cli_arg("-vaultProjectId")
		if raw_id.is_empty():
			raw_id = OS.get_environment("VAULT_PROJECT_ID").strip_edges()
		if raw_id.is_valid_int():
			project_id = int(raw_id)
	if build_version.is_empty():
		build_version = OS.get_environment("VAULT_BUILD_VERSION").strip_edges()
	_started_at = Time.get_datetime_string_from_system(true) + "Z"
	_start_msec = Time.get_ticks_msec()

func track(event_type: String, label: String = "", value = null, meta: Dictionary = {}) -> void:
	if _events.size() >= 5000:
		return
	var entry := {
		"type": event_type,
		"label": label,
		"t": snappedf((Time.get_ticks_msec() - _start_msec) / 1000.0, 0.01),
		"meta": meta,
	}
	if value != null:
		entry["value"] = value
	_events.append(entry)

func track_position(pos: Vector3, label: String = "player", event_type: String = "position") -> void:
	if _events.size() >= 5000:
		return
	_events.append({
		"type": event_type,
		"label": label,
		"x": snappedf(pos.x, 0.01),
		"y": snappedf(pos.y, 0.01),
		"z": snappedf(pos.z, 0.01),
		"t": snappedf((Time.get_ticks_msec() - _start_msec) / 1000.0, 0.01),
	})

func track_error(label: String, detail: String = "") -> void:
	track("error", label, null, { "detail": detail })

func set_summary(key: String, value) -> void:
	_summary[key] = value

func flush() -> HTTPRequest:
	if _flushed or bearer_token.is_empty() or project_id <= 0:
		return null
	_flushed = true
	var payload := {
		"build_version": build_version,
		"app_type": app_type,
		"platform": OS.get_name().to_lower(),
		"started_at": _started_at,
		"ended_at": Time.get_datetime_string_from_system(true) + "Z",
		"duration_secs": snappedf((Time.get_ticks_msec() - _start_msec) / 1000.0, 0.01),
		"sample_rate_hz": sample_rate_hz,
		"summary": _summary,
		"events": _events,
	}
	var req := HTTPRequest.new()
	req.process_mode = Node.PROCESS_MODE_ALWAYS
	req.timeout = 2.5
	add_child(req)
	var headers := [
		"Content-Type: application/json",
		"Authorization: Bearer " + bearer_token,
	]
	var err := req.request(
		"%s/api/projects/%d/telemetry" % [vault_url.trim_suffix("/"), project_id],
		headers,
		HTTPClient.METHOD_POST,
		JSON.stringify(payload)
	)
	if err != OK:
		req.queue_free()
		return null
	return req

func _flush_and_quit() -> void:
	if _quitting:
		return
	_quitting = true
	var req := flush()
	if req != null:
		await req.request_completed
		req.queue_free()
	get_tree().quit()

func _notification(what: int) -> void:
	if what == NOTIFICATION_WM_CLOSE_REQUEST:
		_flush_and_quit()
