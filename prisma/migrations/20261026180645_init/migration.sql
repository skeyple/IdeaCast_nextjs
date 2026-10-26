-- CreateTable
CREATE TABLE `users` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(80) NOT NULL,
    `university` VARCHAR(40) NOT NULL DEFAULT '',
    `email` VARCHAR(200) NOT NULL,
    `password_hash` VARCHAR(255) NOT NULL,
    `yandex_id` VARCHAR(32) NULL,
    `bio` VARCHAR(300) NOT NULL DEFAULT '',
    `wall_public` BOOLEAN NOT NULL DEFAULT true,
    `show_episodes` BOOLEAN NOT NULL DEFAULT true,
    `show_saved` BOOLEAN NOT NULL DEFAULT false,
    `show_liked` BOOLEAN NOT NULL DEFAULT false,
    `show_words` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_email_key`(`email`),
    UNIQUE INDEX `users_yandex_id_key`(`yandex_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `token_hash` CHAR(64) NOT NULL,
    `user_id` INTEGER NOT NULL,
    `expires_at` DATETIME(3) NOT NULL,

    INDEX `sessions_user_id_idx`(`user_id`),
    INDEX `sessions_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`token_hash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `podcasts` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NULL,
    `title` VARCHAR(120) NOT NULL,
    `description` VARCHAR(2000) NOT NULL DEFAULT '',
    `author` VARCHAR(80) NOT NULL,
    `university` VARCHAR(40) NOT NULL,
    `level` VARCHAR(4) NOT NULL,
    `topic` VARCHAR(20) NOT NULL,
    `tone` VARCHAR(20) NOT NULL,
    `seconds` INTEGER NOT NULL,
    `plays` INTEGER NOT NULL DEFAULT 0,
    `status` VARCHAR(16) NOT NULL DEFAULT 'draft',
    `audio_file` VARCHAR(100) NULL,
    `cover_file` VARCHAR(100) NULL,
    `published_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `podcasts_status_published_at_idx`(`status`, `published_at`),
    INDEX `podcasts_user_id_idx`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `likes` (
    `user_id` INTEGER NOT NULL,
    `podcast_id` INTEGER NOT NULL,

    INDEX `likes_podcast_id_idx`(`podcast_id`),
    PRIMARY KEY (`user_id`, `podcast_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `saved` (
    `user_id` INTEGER NOT NULL,
    `podcast_id` INTEGER NOT NULL,

    INDEX `saved_podcast_id_idx`(`podcast_id`),
    PRIMARY KEY (`user_id`, `podcast_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `transcript_lines` (
    `podcast_id` INTEGER NOT NULL,
    `idx` INTEGER NOT NULL,
    `t` DOUBLE NOT NULL,
    `end_t` DOUBLE NULL,
    `text` TEXT NOT NULL,
    `ru` TEXT NOT NULL,

    PRIMARY KEY (`podcast_id`, `idx`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `vocab` (
    `word` VARCHAR(40) NOT NULL,
    `ipa` VARCHAR(40) NOT NULL,
    `definition` VARCHAR(300) NOT NULL,
    `ru` VARCHAR(100) NOT NULL,

    PRIMARY KEY (`word`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `podcast_vocab` (
    `podcast_id` INTEGER NOT NULL,
    `word` VARCHAR(40) NOT NULL,
    `ipa` VARCHAR(40) NULL,
    `definition` VARCHAR(300) NULL,
    `ru` VARCHAR(100) NULL,

    INDEX `podcast_vocab_word_idx`(`word`),
    PRIMARY KEY (`podcast_id`, `word`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_words` (
    `user_id` INTEGER NOT NULL,
    `word` VARCHAR(40) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `user_words_word_idx`(`word`),
    PRIMARY KEY (`user_id`, `word`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `podcasts` ADD CONSTRAINT `podcasts_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `likes` ADD CONSTRAINT `likes_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `likes` ADD CONSTRAINT `likes_podcast_id_fkey` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `saved` ADD CONSTRAINT `saved_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `saved` ADD CONSTRAINT `saved_podcast_id_fkey` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `transcript_lines` ADD CONSTRAINT `transcript_lines_podcast_id_fkey` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `podcast_vocab` ADD CONSTRAINT `podcast_vocab_podcast_id_fkey` FOREIGN KEY (`podcast_id`) REFERENCES `podcasts`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `podcast_vocab` ADD CONSTRAINT `podcast_vocab_word_fkey` FOREIGN KEY (`word`) REFERENCES `vocab`(`word`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_words` ADD CONSTRAINT `user_words_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `user_words` ADD CONSTRAINT `user_words_word_fkey` FOREIGN KEY (`word`) REFERENCES `vocab`(`word`) ON DELETE CASCADE ON UPDATE CASCADE;
