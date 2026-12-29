INSERT INTO roles (code, name, is_system)
VALUES ('engine', 'Engine', true)
ON CONFLICT (code) DO NOTHING;
