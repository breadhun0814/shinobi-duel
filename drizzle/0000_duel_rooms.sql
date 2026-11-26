CREATE TABLE duel_rooms (
 code TEXT PRIMARY KEY NOT NULL,
 data TEXT NOT NULL,
 version INTEGER NOT NULL DEFAULT 0,
 touched INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX duel_rooms_touched ON duel_rooms(touched);
--> statement-breakpoint
CREATE TABLE duel_rates (
 key TEXT PRIMARY KEY NOT NULL,
 bucket INTEGER NOT NULL,
 hits INTEGER NOT NULL
);
--> statement-breakpoint
CREATE INDEX duel_rates_bucket ON duel_rates(bucket);
