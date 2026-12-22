CREATE TABLE IF NOT EXISTS api_usage_daily(day_utc TEXT PRIMARY KEY,request_count INTEGER NOT NULL DEFAULT 0,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_search_results_task ON search_results(task_id);
