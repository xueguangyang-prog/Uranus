-- Initial Uranus D1 schema
CREATE TABLE IF NOT EXISTS app_settings(setting_key TEXT PRIMARY KEY,ciphertext TEXT NOT NULL,iv TEXT NOT NULL,masked_suffix TEXT,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit_log(id TEXT PRIMARY KEY,action TEXT NOT NULL,actor TEXT NOT NULL DEFAULT 'admin',details TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS search_tasks(id TEXT PRIMARY KEY,query_text TEXT NOT NULL,country_code TEXT,region_label TEXT,language_code TEXT NOT NULL DEFAULT 'en',status TEXT NOT NULL DEFAULT 'draft',result_limit INTEGER NOT NULL DEFAULT 60,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,started_at TEXT,completed_at TEXT);
CREATE TABLE IF NOT EXISTS search_runs(id TEXT PRIMARY KEY,task_id TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',pages_completed INTEGER NOT NULL DEFAULT 0,results_seen INTEGER NOT NULL DEFAULT 0,next_page_token TEXT,token_expires_at TEXT,last_error_code TEXT,last_error_message TEXT,started_at TEXT,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(task_id) REFERENCES search_tasks(id));
CREATE TABLE IF NOT EXISTS places_index(place_id TEXT PRIMARY KEY,first_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,last_seen_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS search_results(task_id TEXT NOT NULL,place_id TEXT NOT NULL,discovered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,PRIMARY KEY(task_id,place_id),FOREIGN KEY(task_id) REFERENCES search_tasks(id),FOREIGN KEY(place_id) REFERENCES places_index(place_id));
CREATE TABLE IF NOT EXISTS leads(id TEXT PRIMARY KEY,lead_type TEXT NOT NULL CHECK(lead_type IN ('business','consumer')),display_name TEXT NOT NULL,country_code TEXT,city TEXT,website_url TEXT,status TEXT NOT NULL DEFAULT 'new',consent_status TEXT NOT NULL DEFAULT 'unknown',legal_basis TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS lead_sources(id TEXT PRIMARY KEY,lead_id TEXT NOT NULL,source_type TEXT NOT NULL,source_url TEXT,evidence_note TEXT,collected_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(lead_id) REFERENCES leads(id));
CREATE TABLE IF NOT EXISTS lead_contacts(id TEXT PRIMARY KEY,lead_id TEXT NOT NULL,contact_type TEXT NOT NULL,contact_value TEXT NOT NULL,is_verified INTEGER NOT NULL DEFAULT 0,permission_status TEXT NOT NULL DEFAULT 'unknown',created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(lead_id) REFERENCES leads(id));
CREATE TABLE IF NOT EXISTS lead_activities(id TEXT PRIMARY KEY,lead_id TEXT NOT NULL,activity_type TEXT NOT NULL,notes TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,FOREIGN KEY(lead_id) REFERENCES leads(id));
CREATE TABLE IF NOT EXISTS suppression_list(id TEXT PRIMARY KEY,contact_hash TEXT NOT NULL UNIQUE,reason TEXT,created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON search_tasks(status);
CREATE INDEX IF NOT EXISTS idx_runs_task ON search_runs(task_id);
CREATE INDEX IF NOT EXISTS idx_leads_type_status ON leads(lead_type,status);
CREATE INDEX IF NOT EXISTS idx_leads_country_city ON leads(country_code,city);
CREATE INDEX IF NOT EXISTS idx_activities_lead ON lead_activities(lead_id);
