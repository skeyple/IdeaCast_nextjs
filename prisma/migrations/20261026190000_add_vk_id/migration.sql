-- AlterTable
ALTER TABLE `users` ADD COLUMN `vk_id` VARCHAR(32) NULL;

-- CreateIndex
CREATE UNIQUE INDEX `users_vk_id_key` ON `users`(`vk_id`);
