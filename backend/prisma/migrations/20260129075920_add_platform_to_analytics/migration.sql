-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_analytics" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "postId" TEXT,
    "impressions" INTEGER NOT NULL DEFAULT 0,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "comments" INTEGER NOT NULL DEFAULT 0,
    "shares" INTEGER NOT NULL DEFAULT 0,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "engagementRate" REAL NOT NULL DEFAULT 0,
    "ctr" REAL NOT NULL DEFAULT 0,
    "predicted_performance" REAL,
    "platform" TEXT NOT NULL DEFAULT 'LinkedIn',
    "topic" TEXT,
    "postedAt" DATETIME NOT NULL,
    "analyzedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "analytics_postId_fkey" FOREIGN KEY ("postId") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
INSERT INTO "new_analytics" ("analyzedAt", "clicks", "comments", "ctr", "engagementRate", "id", "impressions", "likes", "postId", "postedAt", "predicted_performance", "shares", "topic", "updatedAt") SELECT "analyzedAt", "clicks", "comments", "ctr", "engagementRate", "id", "impressions", "likes", "postId", "postedAt", "predicted_performance", "shares", "topic", "updatedAt" FROM "analytics";
DROP TABLE "analytics";
ALTER TABLE "new_analytics" RENAME TO "analytics";
CREATE UNIQUE INDEX "analytics_postId_key" ON "analytics"("postId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
