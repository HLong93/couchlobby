CREATE TABLE IF NOT EXISTS shipsite_plans(client_ref TEXT PRIMARY KEY,tier TEXT NOT NULL,status TEXT NOT NULL,current_period_end INTEGER NOT NULL);
CREATE TABLE rooms(id TEXT PRIMARY KEY,owner TEXT NOT NULL,request_id TEXT NOT NULL,digest TEXT NOT NULL,code TEXT UNIQUE,created INTEGER NOT NULL,expires INTEGER NOT NULL,game TEXT NOT NULL,seats INTEGER NOT NULL,UNIQUE(owner,request_id));
CREATE INDEX room_usage ON rooms(owner,created);
CREATE TABLE join_limits(bucket TEXT PRIMARY KEY,hits INTEGER NOT NULL,expires INTEGER NOT NULL);
