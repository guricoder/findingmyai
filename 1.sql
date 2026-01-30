
CREATE TABLE ai_tools (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  description TEXT NOT NULL,
  url TEXT NOT NULL,
  pricing TEXT NOT NULL,
  is_verified BOOLEAN DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_ai_tools_category ON ai_tools(category);
CREATE INDEX idx_ai_tools_verified ON ai_tools(is_verified);
CREATE INDEX idx_ai_tools_name ON ai_tools(name);

CREATE TABLE tool_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  tool_id INTEGER,
  update_type TEXT NOT NULL,
  update_content TEXT NOT NULL,
  source TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tool_updates_tool_id ON tool_updates(tool_id);
