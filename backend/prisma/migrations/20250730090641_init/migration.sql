/*
  Warnings:

  - You are about to drop the column `profilepict` on the `User` table. All the data in the column will be lost.
  - You are about to alter the column `password` on the `User` table. The data in that column could be lost. The data in that column will be cast from `Text` to `VarChar(255)`.

*/
-- AlterTable
ALTER TABLE "User" DROP COLUMN "profilepict",
ADD COLUMN     "profilePict" TEXT NOT NULL DEFAULT '',
ALTER COLUMN "password" SET DATA TYPE VARCHAR(255);
