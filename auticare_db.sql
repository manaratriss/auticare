-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Jun 13, 2026 at 11:27 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `auticare_db`
--

-- --------------------------------------------------------

--
-- Table structure for table `assessments`
--

CREATE TABLE `assessments` (
  `id` int(11) NOT NULL,
  `child_id` int(11) NOT NULL,
  `version_id` int(11) NOT NULL,
  `date_taken` datetime DEFAULT current_timestamp(),
  `total_raw_score` int(11) DEFAULT NULL,
  `total_weighted_score` int(11) DEFAULT NULL,
  `final_severity` varchar(50) DEFAULT NULL,
  `percentile_rank` varchar(50) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `assessments`
--

INSERT INTO `assessments` (`id`, `child_id`, `version_id`, `date_taken`, `total_raw_score`, `total_weighted_score`, `final_severity`, `percentile_rank`) VALUES
(1, 2, 1, '2026-04-28 07:00:45', 17, 9, 'High', '>90');

-- --------------------------------------------------------

--
-- Table structure for table `assessment_details`
--

CREATE TABLE `assessment_details` (
  `id` int(11) NOT NULL,
  `assessment_id` int(11) NOT NULL,
  `subscale_id` int(11) NOT NULL,
  `raw_score` int(11) NOT NULL,
  `weighted_score` int(11) NOT NULL,
  `yes_count` int(11) NOT NULL DEFAULT 0,
  `total_questions` int(11) NOT NULL DEFAULT 0,
  `is_weak` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `assessment_details`
--

INSERT INTO `assessment_details` (`id`, `assessment_id`, `subscale_id`, `raw_score`, `weighted_score`, `yes_count`, `total_questions`, `is_weak`) VALUES
(1, 1, 7, 4, 2, 1, 2, 1),
(2, 1, 8, 5, 3, 1, 2, 1),
(3, 1, 9, 2, 1, 0, 2, 0),
(4, 1, 10, 6, 3, 2, 2, 1);

-- --------------------------------------------------------

--
-- Table structure for table `autism_index_mapping`
--

CREATE TABLE `autism_index_mapping` (
  `id` int(11) NOT NULL,
  `version_id` int(11) NOT NULL,
  `child_type` enum('VERBAL','NON_VERBAL') NOT NULL,
  `total_weighted_score` int(11) NOT NULL,
  `autism_index` decimal(5,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `autism_index_mapping`
--

INSERT INTO `autism_index_mapping` (`id`, `version_id`, `child_type`, `total_weighted_score`, `autism_index`) VALUES
(1, 1, 'VERBAL', 0, 40.00),
(2, 1, 'VERBAL', 1, 45.00),
(3, 1, 'VERBAL', 2, 50.00),
(4, 1, 'VERBAL', 3, 55.00),
(5, 1, 'VERBAL', 4, 60.00),
(6, 1, 'VERBAL', 5, 65.00),
(7, 1, 'VERBAL', 6, 70.00),
(8, 1, 'VERBAL', 7, 75.00),
(9, 1, 'VERBAL', 8, 80.00),
(10, 1, 'VERBAL', 9, 85.00),
(11, 1, 'VERBAL', 10, 90.00),
(12, 1, 'VERBAL', 11, 95.00),
(13, 1, 'VERBAL', 12, 100.00),
(14, 1, 'VERBAL', 13, 105.00),
(15, 1, 'VERBAL', 14, 110.00),
(16, 1, 'VERBAL', 15, 115.00),
(17, 1, 'VERBAL', 16, 120.00),
(18, 1, 'VERBAL', 17, 125.00),
(19, 1, 'VERBAL', 18, 130.00),
(20, 1, 'NON_VERBAL', 0, 40.00),
(21, 1, 'NON_VERBAL', 1, 47.00),
(22, 1, 'NON_VERBAL', 2, 54.00),
(23, 1, 'NON_VERBAL', 3, 61.00),
(24, 1, 'NON_VERBAL', 4, 68.00),
(25, 1, 'NON_VERBAL', 5, 75.00),
(26, 1, 'NON_VERBAL', 6, 82.00),
(27, 1, 'NON_VERBAL', 7, 89.00),
(28, 1, 'NON_VERBAL', 8, 96.00),
(29, 1, 'NON_VERBAL', 9, 103.00),
(30, 1, 'NON_VERBAL', 10, 110.00),
(31, 1, 'NON_VERBAL', 11, 117.00),
(32, 1, 'NON_VERBAL', 12, 124.00);

-- --------------------------------------------------------

--
-- Table structure for table `children`
--

CREATE TABLE `children` (
  `id` int(11) NOT NULL,
  `parent_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `dob` date NOT NULL,
  `gender` enum('MALE','FEMALE') NOT NULL,
  `type` enum('VERBAL','NON_VERBAL') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `children`
--

INSERT INTO `children` (`id`, `parent_id`, `name`, `dob`, `gender`, `type`, `created_at`) VALUES
(1, 2, 'Ahmed', '2018-01-01', 'MALE', 'VERBAL', '2026-04-28 03:59:51'),
(2, 2, 'daf', '2026-04-28', 'MALE', 'NON_VERBAL', '2026-04-28 04:00:20');

-- --------------------------------------------------------

--
-- Table structure for table `child_card_game_progress`
--

CREATE TABLE `child_card_game_progress` (
  `id` int(11) NOT NULL,
  `child_id` int(11) NOT NULL,
  `card_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `completed_at` datetime DEFAULT NULL,
  `timing_warning_count` int(11) NOT NULL DEFAULT 0,
  `card_progress_id` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `child_card_game_progress`
--

INSERT INTO `child_card_game_progress` (`id`, `child_id`, `card_id`, `category_id`, `completed_at`, `timing_warning_count`, `card_progress_id`) VALUES
(1, 2, 1, 1, '2026-06-13 01:04:10', 6, 2),
(8, 2, 1, 3, '2026-06-13 01:04:41', 6, 2),
(15, 2, 1, 2, '2026-06-13 01:05:12', 3, 2),
(27, 2, 2, 1, '2026-06-14 00:22:37', 3, 3),
(31, 2, 3, 3, '2026-06-14 00:23:43', 3, 4),
(35, 2, 1, 1, '2026-06-14 00:25:07', 0, 5),
(36, 2, 1, 3, '2026-06-14 00:25:27', 1, 5),
(38, 2, 1, 2, '2026-06-14 00:26:01', 2, 5);

-- --------------------------------------------------------

--
-- Table structure for table `child_card_progress`
--

CREATE TABLE `child_card_progress` (
  `id` int(11) NOT NULL,
  `child_id` int(11) NOT NULL,
  `card_id` int(11) NOT NULL,
  `status` enum('OPENED','COMPLETED') NOT NULL DEFAULT 'OPENED',
  `opened_at` datetime NOT NULL DEFAULT current_timestamp(),
  `audio_completed_at` datetime DEFAULT NULL,
  `completed_at` datetime DEFAULT NULL,
  `timing_warning_count` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `child_card_progress`
--

INSERT INTO `child_card_progress` (`id`, `child_id`, `card_id`, `status`, `opened_at`, `audio_completed_at`, `completed_at`, `timing_warning_count`) VALUES
(1, 1, 1, 'OPENED', '2026-06-13 00:46:34', NULL, NULL, 0),
(2, 2, 1, 'COMPLETED', '2026-06-13 00:46:53', '2026-06-13 01:03:16', '2026-06-13 01:05:12', 15),
(3, 2, 2, 'COMPLETED', '2026-06-14 00:08:11', '2026-06-14 00:12:02', '2026-06-14 00:22:37', 3),
(4, 2, 3, 'COMPLETED', '2026-06-14 00:22:37', '2026-06-14 00:23:18', '2026-06-14 00:23:43', 3),
(5, 2, 1, 'COMPLETED', '2026-06-14 00:24:00', '2026-06-14 00:24:16', '2026-06-14 00:26:01', 3),
(6, 2, 2, 'OPENED', '2026-06-14 00:26:01', NULL, NULL, 0);

-- --------------------------------------------------------

--
-- Table structure for table `child_card_recordings`
--

CREATE TABLE `child_card_recordings` (
  `id` int(11) NOT NULL,
  `child_id` int(11) NOT NULL,
  `card_id` int(11) NOT NULL,
  `audio_url` varchar(500) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `card_progress_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

-- --------------------------------------------------------

--
-- Table structure for table `educational_cards`
--

CREATE TABLE `educational_cards` (
  `id` int(11) NOT NULL,
  `title_ar` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `image_url` varchar(500) NOT NULL,
  `audio_url` varchar(500) NOT NULL,
  `child_type` enum('VERBAL','NON_VERBAL','BOTH') NOT NULL,
  `sequence_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `educational_cards`
--

INSERT INTO `educational_cards` (`id`, `title_ar`, `description`, `image_url`, `audio_url`, `child_type`, `sequence_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'تحربة', NULL, '/uploads/skill-cards/image-1781300663799-543649331.jpg', '/uploads/skill-cards/audio-1781301377167-144636877.mp3', 'BOTH', 0, 1, '2026-06-12 21:44:23', '2026-06-12 21:56:17'),
(2, '2', '2', '/uploads/skill-cards/image-1781385008050-253347003.png', '/uploads/skill-cards/audio-1781384848600-386445215.mp3', 'NON_VERBAL', 1, 1, '2026-06-13 21:07:28', '2026-06-13 21:10:08'),
(3, '3', '3', '/uploads/skill-cards/image-1781384887492-125003627.png', '/uploads/skill-cards/audio-1781384887513-822058149.mp3', 'NON_VERBAL', 2, 1, '2026-06-13 21:08:07', '2026-06-13 21:08:07');

-- --------------------------------------------------------

--
-- Table structure for table `educational_card_games`
--

CREATE TABLE `educational_card_games` (
  `id` int(11) NOT NULL,
  `card_id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `educational_card_games`
--

INSERT INTO `educational_card_games` (`id`, `card_id`, `category_id`, `sort_order`) VALUES
(4, 1, 1, 0),
(5, 1, 3, 1),
(6, 1, 2, 2),
(8, 3, 3, 0),
(9, 2, 1, 0);

-- --------------------------------------------------------

--
-- Table structure for table `games`
--

CREATE TABLE `games` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `games`
--

INSERT INTO `games` (`id`, `name`, `description`, `created_at`, `updated_at`) VALUES
(1, 'Matching Game', 'Connect identical items (shapes, colors, etc.) by drawing lines.', '2026-04-29 10:08:08', '2026-04-29 10:08:08'),
(2, 'Multiple Choice Game', 'لعبة الاختيار من متعدد', '2026-05-26 00:09:59', '2026-05-26 00:09:59');

-- --------------------------------------------------------

--
-- Table structure for table `game_categories`
--

CREATE TABLE `game_categories` (
  `id` int(11) NOT NULL,
  `game_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `description` text DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `repeat_count` int(11) DEFAULT 1,
  `mode` enum('AUTO','MANUAL') DEFAULT 'AUTO'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `game_categories`
--

INSERT INTO `game_categories` (`id`, `game_id`, `name`, `description`, `created_at`, `updated_at`, `repeat_count`, `mode`) VALUES
(1, 1, 'colors', 'colors game\n', '2026-04-29 10:23:14', '2026-04-29 10:23:14', 1, 'AUTO'),
(2, 2, 'colors', '', '2026-05-26 00:12:14', '2026-05-26 00:17:40', 2, 'AUTO'),
(3, 1, 'test', '', '2026-05-26 00:31:36', '2026-05-26 00:31:36', 1, 'MANUAL');

-- --------------------------------------------------------

--
-- Table structure for table `game_items`
--

CREATE TABLE `game_items` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `image_url` varchar(255) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `stage_id` int(11) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `game_items`
--

INSERT INTO `game_items` (`id`, `category_id`, `image_url`, `created_at`, `updated_at`, `stage_id`) VALUES
(1, 1, '/uploads/games/image-1777458209994-203676781.jpeg', '2026-04-29 10:23:30', '2026-04-29 10:23:30', NULL),
(2, 1, '/uploads/games/image-1777458216780-580993803.jpeg', '2026-04-29 10:23:36', '2026-04-29 10:23:36', NULL),
(3, 1, '/uploads/games/image-1777458222713-623105794.jpeg', '2026-04-29 10:23:42', '2026-04-29 10:23:42', NULL),
(4, 2, '/uploads/games/image-1779754340392-233687900.png', '2026-05-26 00:12:20', '2026-05-26 00:12:20', NULL),
(5, 2, '/uploads/games/image-1779754343799-662039828.png', '2026-05-26 00:12:23', '2026-05-26 00:12:23', NULL),
(6, 2, '/uploads/games/image-1779754346693-868789232.jpg', '2026-05-26 00:12:26', '2026-05-26 00:12:26', NULL),
(7, 1, '/uploads/games/image-1779754916455-2671271.png', '2026-05-26 00:21:56', '2026-05-26 00:21:56', NULL),
(8, 1, '/uploads/games/image-1779754919180-105030433.png', '2026-05-26 00:21:59', '2026-05-26 00:21:59', NULL),
(9, 1, '/uploads/games/image-1779754922879-523848845.png', '2026-05-26 00:22:02', '2026-05-26 00:22:02', NULL),
(10, 1, '/uploads/games/image-1779754925438-96362414.png', '2026-05-26 00:22:05', '2026-05-26 00:22:05', NULL),
(11, 1, '/uploads/games/image-1779754929713-635545043.png', '2026-05-26 00:22:09', '2026-05-26 00:22:09', NULL),
(12, 3, '/uploads/games/image-1779755515050-159895693.png', '2026-05-26 00:31:55', '2026-05-26 00:31:55', 2),
(13, 3, '/uploads/games/image-1779755526815-190543182.png', '2026-05-26 00:32:06', '2026-05-26 00:32:06', 2),
(14, 3, '/uploads/games/image-1779755546244-334173477.png', '2026-05-26 00:32:26', '2026-05-26 00:32:26', 3),
(15, 3, '/uploads/games/image-1779755549621-681003784.png', '2026-05-26 00:32:29', '2026-05-26 00:32:29', 3);

-- --------------------------------------------------------

--
-- Table structure for table `game_stages`
--

CREATE TABLE `game_stages` (
  `id` int(11) NOT NULL,
  `category_id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `sort_order` int(11) DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `game_stages`
--

INSERT INTO `game_stages` (`id`, `category_id`, `name`, `sort_order`) VALUES
(2, 3, '1', 0),
(3, 3, '2', 1);

-- --------------------------------------------------------

--
-- Table structure for table `instruction_severity_content`
--

CREATE TABLE `instruction_severity_content` (
  `id` int(11) NOT NULL,
  `instruction_id` int(11) NOT NULL,
  `severity_label` varchar(100) NOT NULL,
  `content` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `instruction_severity_content`
--

INSERT INTO `instruction_severity_content` (`id`, `instruction_id`, `severity_label`, `content`, `created_at`, `updated_at`) VALUES
(1, 1, 'Very Low', '## للحالة البسيطة\n\n- زودي التفاعل مع أطفال آخرين\n- استخدمي ألعاب الأدوار والتمثيل\n- شجعيه على المشاركة في الأنشطة الجماعية', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(2, 1, 'Average', '## للحالة المتوسطة\n\n- استخدمي صور وكروت للتعبير عن المشاعر\n- تدخلي مبكراً قبل تفاقم العزلة\n- كرري الأنشطة الاجتماعية يومياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(3, 1, 'High', '## للحالة الشديدة\n\n- ركزي على التواصل البصري أولاً\n- استخدمي تواصل بديل (إشارة - صورة)\n- جلسات قصيرة (10-15 دقيقة)\n- قد يحتاج خطة مع متخصص', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(4, 2, 'Very Low', '## للحالة البسيطة\n\n- وسّعي مفرداته تدريجياً\n- استخدمي كتب وقصص مصورة\n- اسمحي له بوقت للرد', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(5, 2, 'Average', '## للحالة المتوسطة\n\n- استخدمي صور وكروت للتواصل\n- درّبيه على جمل قصيرة\n- كرري الأنشطة يومياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(6, 2, 'High', '## للحالة الشديدة\n\n- ركزي على كلمات مفردة أولاً\n- استخدمي تواصل بديل (إشارة - صورة - لوح تواصل)\n- جلسات قصيرة جداً\n- استشيري متخصص نطق وتخاطب', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(7, 3, 'Very Low', '## للحالة البسيطة\n\n- علميه يعبر بالكلام\n- دربيه على \"أنا زعلان / محتاج\"\n- روتين ثابت يومي', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(8, 3, 'Average', '## للحالة المتوسطة\n\n- استخدمي صور أو كروت للتعبير\n- تدخلي بدري قبل ما النوبة تكبر\n- فترات راحة كتير\n- تدريبه على التهدئة (كرة ضغط - تنفس بسيط)', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(9, 3, 'High', '## للحالة الشديدة\n\n- ركزي على الأمان الأول\n- استخدمي تواصل بديل (إشارة - صورة)\n- جلسات قصيرة (10-15 دقيقة)\n- فترات راحة كتير جداً\n- ممكن يحتاج خطة مع متخصص\n\n| الوقت | النشاط | المدة |\n|-------|--------|------|\n| الصباح | روتين النظافة | 30 دقيقة |\n| الصباح | نشاط تخاطب | 30-45 دقيقة |\n| منتصف اليوم | وقت الأكل | تدريب مهارات |\n| بعد الظهر | تدريب سلوك | 30 دقيقة |', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(10, 4, 'Very Low', '## للحالة البسيطة\n\n- عرّضيه لأصوات وملامس مختلفة تدريجياً\n- استخدمي ألعاب حسية (صلبة - ناعمة - باردة)', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(11, 4, 'Average', '## للحالة المتوسطة\n\n- وفّري مكان هادي للراحة الحسية\n- قللي المثيرات في البيئة\n- درّبيه على التقبل تدريجياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(12, 4, 'High', '## للحالة الشديدة\n\n- ركزي على بيئة آمنة وهادئة\n- تجنبي المثيرات القوية تماماً\n- استخدمي أدوات حسية متخصصة (سماعات تخفيف - نظارات)\n- استشيري معالج مهني', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(13, 5, 'Very Low', '## للحالة البسيطة\n\n- زيدي وقت التركيز تدريجياً\n- استخدمي أنشطة ممتعة تحفز التركيز', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(14, 5, 'Average', '## للحالة المتوسطة\n\n- جلسات قصيرة مع فترات راحة\n- استخدمي صور وجداول يومية\n- كرري الروتين يومياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(15, 5, 'High', '## للحالة الشديدة\n\n- ركزي على مهمة واحدة في كل مرة\n- جلسات قصيرة جداً (5-10 دقيقة)\n- استخدمي تعزيز فوري (مكافأة مباشرة)\n- وفّري بيئة بسيطة جداً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(16, 6, 'Very Low', '## للحالة البسيطة\n\n- علميه يقول \"أنا زعلان\" أو \"أنا خايف\"\n- استخدمي قصص عن المشاعر', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(17, 6, 'Average', '## للحالة المتوسطة\n\n- استخدمي كروت المشاعر\n- درّبيه على التنفس العميق\n- وفّري مكان هادئ للتهدئة', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(18, 6, 'High', '## للحالة الشديدة\n\n- ركزي على الأمان أولاً\n- استخدمي روتين ثابت للتهدئة\n- قد يحتاج دعم من متخصص\n- تعلمي قراءة علاماته المبكرة', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(19, 7, 'Very Low', '## للحالة البسيطة\n\n- زودي فرص اللعب المشترك\n- استخدمي الألعاب التفاعلية بالتناوب\n- شجعيه على المشاركة بالإشارة', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(20, 7, 'Average', '## للحالة المتوسطة\n\n- استخدمي صور وكروت للتعبير\n- تدخلي مبكراً قبل الانعزال\n- كرري الأنشطة الاجتماعية يومياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(21, 7, 'High', '## للحالة الشديدة\n\n- ركزي على التواصل البصري واللمس\n- استخدمي لوح تواصل أو إشارات\n- جلسات قصيرة جداً\n- قد يحتاج خطة مع متخصص', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(22, 8, 'Very Low', '## للحالة البسيطة\n\n- علميه إشارات بسيطة (عايز - خلاص - كمان)\n- استخدمي صور يومية (أكل - شرب - نوم)', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(23, 8, 'Average', '## للحالة المتوسطة\n\n- وسّعي لوح التواصل\n- اربطي الصور بالمواقف الحقيقية\n- كرري استخدام الكروت يومياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(24, 8, 'High', '## للحالة الشديدة\n\n- ركزي على إشارات أساسية فقط\n- استخدمي لوح تواصل متخصص (PECS)\n- استشيري متخصص تخاطب\n- جلسات قصيرة ومكررة', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(25, 9, 'Very Low', '## للحالة البسيطة\n\n- علميه يطلب المساعدة بالإشارة\n- روتين ثابت يومي\n- وفّري بديل آمن للسلوك المتكرر', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(26, 9, 'Average', '## للحالة المتوسطة\n\n- استخدمي كروت للتنبيه قبل التغيير\n- تدخلي مبكراً\n- كرة ضغط أو ألعاب حسية للتهدئة', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(27, 9, 'High', '## للحالة الشديدة\n\n- ركزي على الأمان أولاً\n- روتين صارم وثابت\n- وفّري مكان آمن للتهدئة\n- استشيري متخصص سلوك', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(28, 10, 'Very Low', '## للحالة البسيطة\n\n- عرّضيه لتجارب حسية متنوعة\n- استخدمي ألعاب ملموسة ومختلفة الملمس', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(29, 10, 'Average', '## للحالة المتوسطة\n\n- وفّري مكان هادي للراحة\n- قللي الأصوات والأضواء القوية\n- درّبيه على التقبل تدريجياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(30, 10, 'High', '## للحالة الشديدة\n\n- بيئة هادئة جداً\n- تجنبي المثيرات القوية تماماً\n- استخدمي أدوات حسية متخصصة\n- استشيري معالج مهني', '2026-04-28 03:59:51', '2026-04-28 03:59:51');

-- --------------------------------------------------------

--
-- Table structure for table `questions`
--

CREATE TABLE `questions` (
  `id` int(11) NOT NULL,
  `subscale_id` int(11) NOT NULL,
  `text_ar` text NOT NULL,
  `sort_order` int(11) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `questions`
--

INSERT INTO `questions` (`id`, `subscale_id`, `text_ar`, `sort_order`, `created_at`) VALUES
(1, 1, 'سؤال تجريبي 1 لـ التفاعل الاجتماعي', 1, '2026-04-28 03:59:51'),
(2, 1, 'سؤال تجريبي 2 لـ التفاعل الاجتماعي', 2, '2026-04-28 03:59:51'),
(3, 2, 'سؤال تجريبي 1 لـ التواصل اللفظي', 1, '2026-04-28 03:59:51'),
(4, 2, 'سؤال تجريبي 2 لـ التواصل اللفظي', 2, '2026-04-28 03:59:51'),
(5, 3, 'سؤال تجريبي 1 لـ السلوكيات المتكررة', 1, '2026-04-28 03:59:51'),
(6, 3, 'سؤال تجريبي 2 لـ السلوكيات المتكررة', 2, '2026-04-28 03:59:51'),
(7, 4, 'سؤال تجريبي 1 لـ التطور الحسي', 1, '2026-04-28 03:59:51'),
(8, 4, 'سؤال تجريبي 2 لـ التطور الحسي', 2, '2026-04-28 03:59:51'),
(9, 5, 'سؤال تجريبي 1 لـ الانتباه والتركيز', 1, '2026-04-28 03:59:51'),
(10, 5, 'سؤال تجريبي 2 لـ الانتباه والتركيز', 2, '2026-04-28 03:59:51'),
(11, 6, 'سؤال تجريبي 1 لـ الاستجابة الانفعالية', 1, '2026-04-28 03:59:51'),
(12, 6, 'سؤال تجريبي 2 لـ الاستجابة الانفعالية', 2, '2026-04-28 03:59:51'),
(13, 7, 'سؤال تجريبي 1 لـ التفاعل الاجتماعي', 1, '2026-04-28 03:59:51'),
(14, 7, 'سؤال تجريبي 2 لـ التفاعل الاجتماعي', 2, '2026-04-28 03:59:51'),
(15, 8, 'سؤال تجريبي 1 لـ التواصل غير اللفظي', 1, '2026-04-28 03:59:51'),
(16, 8, 'سؤال تجريبي 2 لـ التواصل غير اللفظي', 2, '2026-04-28 03:59:51'),
(17, 9, 'سؤال تجريبي 1 لـ السلوكيات المتكررة', 1, '2026-04-28 03:59:51'),
(18, 9, 'سؤال تجريبي 2 لـ السلوكيات المتكررة', 2, '2026-04-28 03:59:51'),
(19, 10, 'سؤال تجريبي 1 لـ التطور الحسي', 1, '2026-04-28 03:59:51'),
(20, 10, 'سؤال تجريبي 2 لـ التطور الحسي', 2, '2026-04-28 03:59:51');

-- --------------------------------------------------------

--
-- Table structure for table `scoring_conversions`
--

CREATE TABLE `scoring_conversions` (
  `id` int(11) NOT NULL,
  `version_id` int(11) NOT NULL,
  `subscale_id` int(11) NOT NULL,
  `raw_min` int(11) NOT NULL,
  `raw_max` int(11) NOT NULL,
  `weighted_score` int(11) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `scoring_conversions`
--

INSERT INTO `scoring_conversions` (`id`, `version_id`, `subscale_id`, `raw_min`, `raw_max`, `weighted_score`) VALUES
(1, 1, 1, 0, 2, 1),
(2, 1, 1, 3, 4, 2),
(3, 1, 1, 5, 6, 3),
(4, 1, 2, 0, 2, 1),
(5, 1, 2, 3, 4, 2),
(6, 1, 2, 5, 6, 3),
(7, 1, 3, 0, 2, 1),
(8, 1, 3, 3, 4, 2),
(9, 1, 3, 5, 6, 3),
(10, 1, 4, 0, 2, 1),
(11, 1, 4, 3, 4, 2),
(12, 1, 4, 5, 6, 3),
(13, 1, 5, 0, 2, 1),
(14, 1, 5, 3, 4, 2),
(15, 1, 5, 5, 6, 3),
(16, 1, 6, 0, 2, 1),
(17, 1, 6, 3, 4, 2),
(18, 1, 6, 5, 6, 3),
(19, 1, 7, 0, 2, 1),
(20, 1, 7, 3, 4, 2),
(21, 1, 7, 5, 6, 3),
(22, 1, 8, 0, 2, 1),
(23, 1, 8, 3, 4, 2),
(24, 1, 8, 5, 6, 3),
(25, 1, 9, 0, 2, 1),
(26, 1, 9, 3, 4, 2),
(27, 1, 9, 5, 6, 3),
(28, 1, 10, 0, 2, 1),
(29, 1, 10, 3, 4, 2),
(30, 1, 10, 5, 6, 3);

-- --------------------------------------------------------

--
-- Table structure for table `scoring_versions`
--

CREATE TABLE `scoring_versions` (
  `id` int(11) NOT NULL,
  `version_name` varchar(50) NOT NULL,
  `is_active` tinyint(1) DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `scoring_versions`
--

INSERT INTO `scoring_versions` (`id`, `version_name`, `is_active`, `created_at`) VALUES
(1, 'v1.0.0', 1, '2026-04-28 03:59:51');

-- --------------------------------------------------------

--
-- Table structure for table `severity_conversions`
--

CREATE TABLE `severity_conversions` (
  `id` int(11) NOT NULL,
  `version_id` int(11) NOT NULL,
  `index_min` decimal(5,2) NOT NULL,
  `index_max` decimal(5,2) NOT NULL,
  `severity_label` varchar(50) NOT NULL,
  `percentile_rank` varchar(50) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `severity_conversions`
--

INSERT INTO `severity_conversions` (`id`, `version_id`, `index_min`, `index_max`, `severity_label`, `percentile_rank`) VALUES
(1, 1, 0.00, 60.00, 'Very Low', '<30'),
(2, 1, 61.00, 90.00, 'Average', '30-70'),
(3, 1, 91.00, 150.00, 'High', '>90');

-- --------------------------------------------------------

--
-- Table structure for table `subscales`
--

CREATE TABLE `subscales` (
  `id` int(11) NOT NULL,
  `title_ar` varchar(255) NOT NULL,
  `title_en` varchar(255) DEFAULT NULL,
  `child_type` enum('VERBAL','NON_VERBAL','BOTH') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subscales`
--

INSERT INTO `subscales` (`id`, `title_ar`, `title_en`, `child_type`, `created_at`) VALUES
(1, 'التفاعل الاجتماعي', NULL, 'VERBAL', '2026-04-28 03:59:51'),
(2, 'التواصل اللفظي', NULL, 'VERBAL', '2026-04-28 03:59:51'),
(3, 'السلوكيات المتكررة', NULL, 'VERBAL', '2026-04-28 03:59:51'),
(4, 'التطور الحسي', NULL, 'VERBAL', '2026-04-28 03:59:51'),
(5, 'الانتباه والتركيز', NULL, 'VERBAL', '2026-04-28 03:59:51'),
(6, 'الاستجابة الانفعالية', NULL, 'VERBAL', '2026-04-28 03:59:51'),
(7, 'التفاعل الاجتماعي', NULL, 'NON_VERBAL', '2026-04-28 03:59:51'),
(8, 'التواصل غير اللفظي', NULL, 'NON_VERBAL', '2026-04-28 03:59:51'),
(9, 'السلوكيات المتكررة', NULL, 'NON_VERBAL', '2026-04-28 03:59:51'),
(10, 'التطور الحسي', NULL, 'NON_VERBAL', '2026-04-28 03:59:51');

-- --------------------------------------------------------

--
-- Table structure for table `subscale_instructions`
--

CREATE TABLE `subscale_instructions` (
  `id` int(11) NOT NULL,
  `subscale_id` int(11) NOT NULL,
  `general_content` longtext DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `subscale_instructions`
--

INSERT INTO `subscale_instructions` (`id`, `subscale_id`, `general_content`, `created_at`, `updated_at`) VALUES
(1, 1, '## إرشادات عامة للتفاعل الاجتماعي\n\n- **شجعي الطفل على التواصل البصري تدريجياً**\n- استخدمي الألعاب التفاعلية المشتركة\n- درّبيه على الرد عند مناداة اسمه', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(2, 2, '## إرشادات عامة للتواصل اللفظي\n\n- تحدثي معه ببطء ووضوح\n- كرري الكلمات والجمل البسيطة\n- استخدمي الإشارات مع الكلام\n- شجعيه على تقليد الأصوات', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(3, 3, '## إرشادات للسلوكيات المتكررة\n\n### قبل النوبة (علامات تحذيرية)\n- توتر وحركة زيادة\n- صراخ خفيف أو تذمر\n- رفض فجأة\n- يغطي ودانه أو عينه\n\n### هنا تدخلي بسرعة\n- قللي الصوت والإضاءة\n- خديه لمكان هادي\n- استخدمي كلام بسيط\n\n### أثناء النوبة\n- الأهم: متزعقيش ومتجادليش\n- خليكِ هادية وصوتك منخفض\n- بعدي أي حاجة ممكن تأذيه\n- كرري جملة قصيرة: \"أنا معاك\"\n\n### بعد النوبة\n- متلوميش ولا تعاقبيه\n- حضن واحتواء\n- علميه بديل: \"لما تزعل قول: عايز أرتاح\"', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(4, 4, '## إرشادات عامة للتطور الحسي\n\n- راقبي ردود أفعاله تجاه الأصوات والأضواء\n- وفّري بيئة هادئة عند الحاجة\n- قدمي له تجارب حسية متنوعة تدريجياً', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(5, 5, '## إرشادات عامة للانتباه والتركيز\n\n- قسّمي المهام لخطوات صغيرة\n- وفّري بيئة خالية من المشتتات\n- استخدمي مؤقت بصري (رمل - ألوان)', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(6, 6, '## إرشادات عامة للاستجابة الانفعالية\n\n- ساعديه على تسمية مشاعره\n- علميه استراتيجيات التهدئة\n- كوني قدوة في الهدوء والصبر', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(7, 7, '## إرشادات عامة للتفاعل الاجتماعي (غير لفظي)\n\n- شجعي التواصل البصري بالإشارة واللمس\n- استخدمي الألعاب التفاعلية\n- درّبيه على الرد عند مناداة اسمه بالإشارة', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(8, 8, '## إرشادات عامة للتواصل غير اللفظي\n\n- استخدمي الإشارات البسيطة (إشارة - إيماء)\n- درّبيه على الإشارة لما يحتاجه\n- وفّري لوح تواصل بصري', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(9, 9, '## إرشادات عامة للسلوكيات المتكررة (غير لفظي)\n\n- راقبي محفزات النوبة\n- وفّري روتين ثابت\n- علميه طريقة آمنة للتعبير عن الضيق', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(10, 10, '## إرشادات عامة للتطور الحسي (غير لفظي)\n\n- راقبي ردود أفعاله الحسية\n- وفّري بيئة مناسبة لحاجاته\n- قدّمي تجارب حسية ببطء', '2026-04-28 03:59:51', '2026-04-28 03:59:51');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(11) NOT NULL,
  `name` varchar(255) NOT NULL,
  `email` varchar(255) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `role` enum('ADMIN','PARENT','SUPERVISOR') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `password_hash`, `role`, `created_at`, `updated_at`) VALUES
(1, 'Admin User', 'admin@auticare.com', '$2b$10$qi/PlMpYCJK3ujZgxgBcgOB7us6nKvI3w/nuJicExCVAiGw/CU0Hm', 'ADMIN', '2026-04-28 03:59:51', '2026-04-28 03:59:51'),
(2, 'Parent User', 'parent@auticare.com', '$2b$10$qi/PlMpYCJK3ujZgxgBcgOB7us6nKvI3w/nuJicExCVAiGw/CU0Hm', 'PARENT', '2026-04-28 03:59:51', '2026-04-28 03:59:51');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `assessments`
--
ALTER TABLE `assessments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `child_id` (`child_id`),
  ADD KEY `version_id` (`version_id`);

--
-- Indexes for table `assessment_details`
--
ALTER TABLE `assessment_details`
  ADD PRIMARY KEY (`id`),
  ADD KEY `assessment_id` (`assessment_id`),
  ADD KEY `subscale_id` (`subscale_id`);

--
-- Indexes for table `autism_index_mapping`
--
ALTER TABLE `autism_index_mapping`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `unique_mapping` (`version_id`,`child_type`,`total_weighted_score`);

--
-- Indexes for table `children`
--
ALTER TABLE `children`
  ADD PRIMARY KEY (`id`),
  ADD KEY `parent_id` (`parent_id`);

--
-- Indexes for table `child_card_game_progress`
--
ALTER TABLE `child_card_game_progress`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_child_card_game_progress_attempt` (`card_progress_id`,`category_id`),
  ADD KEY `idx_ccgp_child_id` (`child_id`),
  ADD KEY `idx_ccgp_card_id` (`card_id`),
  ADD KEY `idx_ccgp_category_id` (`category_id`);

--
-- Indexes for table `child_card_progress`
--
ALTER TABLE `child_card_progress`
  ADD PRIMARY KEY (`id`),
  ADD KEY `card_id` (`card_id`),
  ADD KEY `idx_child_card_opened_at` (`child_id`,`opened_at`);

--
-- Indexes for table `child_card_recordings`
--
ALTER TABLE `child_card_recordings`
  ADD PRIMARY KEY (`id`),
  ADD KEY `card_id` (`card_id`),
  ADD KEY `idx_child_card_recordings` (`child_id`,`card_id`,`created_at`),
  ADD KEY `fk_child_card_recordings_attempt` (`card_progress_id`);

--
-- Indexes for table `educational_cards`
--
ALTER TABLE `educational_cards`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_educational_cards_sequence` (`child_type`,`is_active`,`sequence_order`);

--
-- Indexes for table `educational_card_games`
--
ALTER TABLE `educational_card_games`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_educational_card_category` (`card_id`,`category_id`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `idx_educational_card_games_order` (`card_id`,`sort_order`);

--
-- Indexes for table `games`
--
ALTER TABLE `games`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `game_categories`
--
ALTER TABLE `game_categories`
  ADD PRIMARY KEY (`id`),
  ADD KEY `game_id` (`game_id`);

--
-- Indexes for table `game_items`
--
ALTER TABLE `game_items`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`),
  ADD KEY `fk_stage` (`stage_id`);

--
-- Indexes for table `game_stages`
--
ALTER TABLE `game_stages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `category_id` (`category_id`);

--
-- Indexes for table `instruction_severity_content`
--
ALTER TABLE `instruction_severity_content`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_instruction_severity` (`instruction_id`,`severity_label`);

--
-- Indexes for table `questions`
--
ALTER TABLE `questions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `subscale_id` (`subscale_id`);

--
-- Indexes for table `scoring_conversions`
--
ALTER TABLE `scoring_conversions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `version_id` (`version_id`),
  ADD KEY `subscale_id` (`subscale_id`);

--
-- Indexes for table `scoring_versions`
--
ALTER TABLE `scoring_versions`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `severity_conversions`
--
ALTER TABLE `severity_conversions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_severity_version` (`version_id`);

--
-- Indexes for table `subscales`
--
ALTER TABLE `subscales`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `subscale_instructions`
--
ALTER TABLE `subscale_instructions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `subscale_id` (`subscale_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `assessments`
--
ALTER TABLE `assessments`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `assessment_details`
--
ALTER TABLE `assessment_details`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `autism_index_mapping`
--
ALTER TABLE `autism_index_mapping`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `children`
--
ALTER TABLE `children`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `child_card_game_progress`
--
ALTER TABLE `child_card_game_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=41;

--
-- AUTO_INCREMENT for table `child_card_progress`
--
ALTER TABLE `child_card_progress`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `child_card_recordings`
--
ALTER TABLE `child_card_recordings`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `educational_cards`
--
ALTER TABLE `educational_cards`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `educational_card_games`
--
ALTER TABLE `educational_card_games`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `games`
--
ALTER TABLE `games`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `game_categories`
--
ALTER TABLE `game_categories`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `game_items`
--
ALTER TABLE `game_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `game_stages`
--
ALTER TABLE `game_stages`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `instruction_severity_content`
--
ALTER TABLE `instruction_severity_content`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `questions`
--
ALTER TABLE `questions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=21;

--
-- AUTO_INCREMENT for table `scoring_conversions`
--
ALTER TABLE `scoring_conversions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `scoring_versions`
--
ALTER TABLE `scoring_versions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `severity_conversions`
--
ALTER TABLE `severity_conversions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `subscales`
--
ALTER TABLE `subscales`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `subscale_instructions`
--
ALTER TABLE `subscale_instructions`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `assessments`
--
ALTER TABLE `assessments`
  ADD CONSTRAINT `assessments_ibfk_1` FOREIGN KEY (`child_id`) REFERENCES `children` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `assessments_ibfk_2` FOREIGN KEY (`version_id`) REFERENCES `scoring_versions` (`id`);

--
-- Constraints for table `assessment_details`
--
ALTER TABLE `assessment_details`
  ADD CONSTRAINT `assessment_details_ibfk_1` FOREIGN KEY (`assessment_id`) REFERENCES `assessments` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `assessment_details_ibfk_2` FOREIGN KEY (`subscale_id`) REFERENCES `subscales` (`id`);

--
-- Constraints for table `autism_index_mapping`
--
ALTER TABLE `autism_index_mapping`
  ADD CONSTRAINT `fk_mapping_version` FOREIGN KEY (`version_id`) REFERENCES `scoring_versions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `children`
--
ALTER TABLE `children`
  ADD CONSTRAINT `children_ibfk_1` FOREIGN KEY (`parent_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `child_card_game_progress`
--
ALTER TABLE `child_card_game_progress`
  ADD CONSTRAINT `child_card_game_progress_ibfk_1` FOREIGN KEY (`child_id`) REFERENCES `children` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `child_card_game_progress_ibfk_2` FOREIGN KEY (`card_id`) REFERENCES `educational_cards` (`id`),
  ADD CONSTRAINT `child_card_game_progress_ibfk_3` FOREIGN KEY (`category_id`) REFERENCES `game_categories` (`id`),
  ADD CONSTRAINT `fk_child_card_game_progress_attempt` FOREIGN KEY (`card_progress_id`) REFERENCES `child_card_progress` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `child_card_progress`
--
ALTER TABLE `child_card_progress`
  ADD CONSTRAINT `child_card_progress_ibfk_1` FOREIGN KEY (`child_id`) REFERENCES `children` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `child_card_progress_ibfk_2` FOREIGN KEY (`card_id`) REFERENCES `educational_cards` (`id`);

--
-- Constraints for table `child_card_recordings`
--
ALTER TABLE `child_card_recordings`
  ADD CONSTRAINT `child_card_recordings_ibfk_1` FOREIGN KEY (`child_id`) REFERENCES `children` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `child_card_recordings_ibfk_2` FOREIGN KEY (`card_id`) REFERENCES `educational_cards` (`id`),
  ADD CONSTRAINT `fk_child_card_recordings_attempt` FOREIGN KEY (`card_progress_id`) REFERENCES `child_card_progress` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `educational_card_games`
--
ALTER TABLE `educational_card_games`
  ADD CONSTRAINT `educational_card_games_ibfk_1` FOREIGN KEY (`card_id`) REFERENCES `educational_cards` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `educational_card_games_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `game_categories` (`id`);

--
-- Constraints for table `game_categories`
--
ALTER TABLE `game_categories`
  ADD CONSTRAINT `game_categories_ibfk_1` FOREIGN KEY (`game_id`) REFERENCES `games` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `game_items`
--
ALTER TABLE `game_items`
  ADD CONSTRAINT `fk_stage` FOREIGN KEY (`stage_id`) REFERENCES `game_stages` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `game_items_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `game_categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `game_stages`
--
ALTER TABLE `game_stages`
  ADD CONSTRAINT `game_stages_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `game_categories` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `instruction_severity_content`
--
ALTER TABLE `instruction_severity_content`
  ADD CONSTRAINT `instruction_severity_content_ibfk_1` FOREIGN KEY (`instruction_id`) REFERENCES `subscale_instructions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `questions`
--
ALTER TABLE `questions`
  ADD CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`subscale_id`) REFERENCES `subscales` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `scoring_conversions`
--
ALTER TABLE `scoring_conversions`
  ADD CONSTRAINT `scoring_conversions_ibfk_1` FOREIGN KEY (`version_id`) REFERENCES `scoring_versions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `scoring_conversions_ibfk_2` FOREIGN KEY (`subscale_id`) REFERENCES `subscales` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `severity_conversions`
--
ALTER TABLE `severity_conversions`
  ADD CONSTRAINT `fk_severity_version` FOREIGN KEY (`version_id`) REFERENCES `scoring_versions` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `subscale_instructions`
--
ALTER TABLE `subscale_instructions`
  ADD CONSTRAINT `subscale_instructions_ibfk_1` FOREIGN KEY (`subscale_id`) REFERENCES `subscales` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
