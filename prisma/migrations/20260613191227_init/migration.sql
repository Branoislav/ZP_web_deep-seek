-- CreateTable
CREATE TABLE "Control" (
    "key" TEXT NOT NULL PRIMARY KEY,
    "type" TEXT NOT NULL,
    "disabled" BOOLEAN NOT NULL DEFAULT false
);

-- CreateTable
CREATE TABLE "Entry" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "page" INTEGER NOT NULL,
    "text1" TEXT NOT NULL,
    "text2" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Log" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "type" TEXT NOT NULL,
    "page" INTEGER NOT NULL,
    "controlKey" TEXT,
    CONSTRAINT "Log_controlKey_fkey" FOREIGN KEY ("controlKey") REFERENCES "Control" ("key") ON DELETE RESTRICT ON UPDATE CASCADE
);
