-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_posts" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "schedule_id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "intent" TEXT NOT NULL,
    "time" TEXT NOT NULL,
    "reasoning" TEXT NOT NULL,
    "draft_content" TEXT,
    "graphic_idea" TEXT,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "is_editable" BOOLEAN NOT NULL DEFAULT true,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "posts_schedule_id_fkey" FOREIGN KEY ("schedule_id") REFERENCES "schedules" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_posts" ("created_at", "day", "draft_content", "graphic_idea", "id", "intent", "reasoning", "schedule_id", "time", "topic", "updated_at") SELECT "created_at", "day", "draft_content", "graphic_idea", "id", "intent", "reasoning", "schedule_id", "time", "topic", "updated_at" FROM "posts";
DROP TABLE "posts";
ALTER TABLE "new_posts" RENAME TO "posts";
CREATE TABLE "new_schedules" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "audience_role" TEXT NOT NULL,
    "audience_region" TEXT NOT NULL,
    "audience_stage" TEXT NOT NULL,
    "week_number" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "finalized_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_schedules" ("audience_region", "audience_role", "audience_stage", "created_at", "id", "updated_at") SELECT "audience_region", "audience_role", "audience_stage", "created_at", "id", "updated_at" FROM "schedules";
DROP TABLE "schedules";
ALTER TABLE "new_schedules" RENAME TO "schedules";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
