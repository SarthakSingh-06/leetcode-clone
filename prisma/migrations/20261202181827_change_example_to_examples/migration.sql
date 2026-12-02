/*
  Warnings:

  - You are about to drop the column `example` on the `problems` table. All the data in the column will be lost.
  - Added the required column `examples` to the `problems` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "problems" DROP COLUMN "example",
ADD COLUMN     "examples" JSONB NOT NULL;
