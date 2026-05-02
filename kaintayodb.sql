-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: May 02, 2026 at 12:18 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.1.25

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `kaintayodb`
--

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','staff') DEFAULT 'admin',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `full_name`, `email`, `username`, `password`, `role`, `created_at`) VALUES
(2, 'Administrator', 'admin@kaintayo.com', 'admin', 'admin@123', 'admin', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `menu_items`
--

CREATE TABLE `menu_items` (
  `id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `category` enum('meals','extras','drinks') NOT NULL,
  `description` text DEFAULT NULL,
  `price` decimal(10,2) NOT NULL DEFAULT 0.00,
  `image` varchar(255) DEFAULT NULL,
  `available` tinyint(1) DEFAULT 1,
  `status` enum('available','soldout') DEFAULT 'available',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `menu_items`
--

INSERT INTO `menu_items` (`id`, `name`, `category`, `description`, `price`, `image`, `available`, `status`, `created_at`) VALUES
(1, 'Chicksilog', 'meals', 'Fried chicken with garlic rice and egg', 110.00, 'PICTURES/chicksilog.png', 1, 'available', '2026-04-26 19:06:14'),
(2, 'Cornsilog', 'meals', 'Corned beef with garlic rice and egg', 89.00, 'PICTURES/cornsilog.png', 1, 'available', '2026-04-26 19:06:14'),
(3, 'Footsilog', 'meals', 'Grilled fish with garlic rice and egg', 89.00, 'PICTURES/footsilog.png', 1, 'available', '2026-04-26 19:06:14'),
(4, 'Malingsilog', 'meals', 'Smoked fish with garlic rice and egg', 89.00, 'PICTURES/malingsilog.png', 1, 'available', '2026-04-26 19:06:14'),
(5, 'Tapsilog', 'meals', 'Beef tapa with garlic rice and egg', 89.00, 'PICTURES/tapsilog.png', 1, 'available', '2026-04-26 19:06:14'),
(6, 'Hotsilog', 'meals', 'Hot dog with garlic rice and egg', 79.00, 'PICTURES/hotsilog.png', 1, 'available', '2026-04-26 19:06:14'),
(7, 'Bacon & Egg', 'meals', 'Crispy bacon with garlic rice and egg', 109.00, 'PICTURES/bacon.png', 1, 'available', '2026-04-26 19:06:14'),
(8, 'Sausage Silog', 'meals', 'Grilled sausage with garlic rice and egg', 109.00, 'PICTURES/sausage.png', 1, 'available', '2026-04-26 19:06:14'),
(10, 'Garlic Rice', 'extras', 'Fluffy garlic rice', 17.00, 'PICTURES/garlicrice.png', 1, 'available', '2026-04-26 19:06:14'),
(11, 'Fried Egg', 'extras', 'Sunny side up egg', 15.00, 'PICTURES/friedegg.png', 1, 'available', '2026-04-26 19:06:14');

-- --------------------------------------------------------

--
-- Table structure for table `orders`
--

CREATE TABLE `orders` (
  `order_id` int(11) NOT NULL,
  `order_number` varchar(20) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(20) NOT NULL,
  `address` text NOT NULL,
  `notes` text DEFAULT NULL,
  `payment_method` enum('cod','card','gcash') NOT NULL DEFAULT 'cod',
  `subtotal` decimal(10,2) NOT NULL DEFAULT 0.00,
  `delivery_fee` decimal(10,2) NOT NULL DEFAULT 50.00,
  `total` decimal(10,2) NOT NULL DEFAULT 0.00,
  `status` enum('placed','preparing','cooking','ready','delivered') NOT NULL DEFAULT 'placed',
  `created_at` datetime DEFAULT current_timestamp(),
  `updated_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `orders`
--

INSERT INTO `orders` (`order_id`, `order_number`, `user_id`, `full_name`, `email`, `phone`, `address`, `notes`, `payment_method`, `subtotal`, `delivery_fee`, `total`, `status`, `created_at`, `updated_at`) VALUES
(1, 'KT127740765', 1, 'Ron Carlo Tanaliga', 'tanaliga@gmail.com', '09954453521', 'g.delpilarstreet', 'add rice', 'cod', 89.00, 50.00, 139.00, 'delivered', '2026-04-02 19:02:20', '2026-04-02 19:02:20'),
(2, 'KT608335495', 2, 'lebron james', 'leborn@gmail.com', '098765432321', 'fzdsfg', 'dzfhdfgh', 'cod', 381.00, 50.00, 431.00, 'delivered', '2026-04-19 22:18:55', '2026-04-19 22:39:05'),
(3, 'KT121349056', 3, 'james hardenfgh', 'jamesharden@gmail.com', '09898765432', 'dfkjghlksudf', 'dghdfg', 'cod', 327.00, 50.00, 377.00, 'delivered', '2026-04-25 20:49:09', '2026-04-25 20:54:21'),
(4, 'KT603750134', 4, 'adelaida', 'tanaliga@gmail.com', '09876543211', 'sdfsdfg', 'sgdfg', 'cod', 287.00, 50.00, 337.00, 'delivered', '2026-05-01 10:49:10', '2026-05-01 10:54:35'),
(5, 'KT687430188', 3, 'james', 'james@gmail.com', '09273567586849735689', 'fgxjcghjk', 'fdghdfj', 'cod', 198.00, 50.00, 248.00, 'delivered', '2026-05-02 10:03:50', '2026-05-02 10:05:59'),
(6, 'KT688704108', 5, 'lina', 'lina@gmail.com', '67567567567', 'fdhjgchjk', 'gchkvhjkf', 'card', 178.00, 50.00, 228.00, 'ready', '2026-05-02 10:25:04', '2026-05-02 10:25:28');

-- --------------------------------------------------------

--
-- Table structure for table `order_items`
--

CREATE TABLE `order_items` (
  `item_id` int(11) NOT NULL,
  `order_id` int(11) NOT NULL,
  `menu_item_id` int(11) NOT NULL,
  `name` varchar(100) NOT NULL,
  `price` decimal(10,2) NOT NULL,
  `quantity` int(11) NOT NULL DEFAULT 1,
  `subtotal` decimal(10,2) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `order_items`
--

INSERT INTO `order_items` (`item_id`, `order_id`, `menu_item_id`, `name`, `price`, `quantity`, `subtotal`) VALUES
(1, 1, 2, 'Cornsilog', 89.00, 1, 89.00),
(2, 2, 3, 'Footsilog', 89.00, 1, 89.00),
(3, 2, 2, 'Cornsilog', 89.00, 1, 89.00),
(4, 2, 7, 'Bacon & Egg', 109.00, 1, 109.00),
(5, 2, 6, 'Hotsilog', 79.00, 1, 79.00),
(6, 2, 11, 'Fried Egg', 15.00, 1, 15.00),
(7, 3, 1, 'Chicksilog', 109.00, 1, 109.00),
(8, 3, 7, 'Bacon & Egg', 109.00, 1, 109.00),
(9, 3, 8, 'Sausage Silog', 109.00, 1, 109.00),
(10, 4, 4, 'Malingsilog', 89.00, 1, 89.00),
(11, 4, 8, 'Sausage Silog', 109.00, 1, 109.00),
(12, 4, 5, 'Tapsilog', 89.00, 1, 89.00),
(13, 5, 4, 'Malingsilog', 89.00, 1, 89.00),
(14, 5, 8, 'Sausage Silog', 109.00, 1, 109.00),
(15, 6, 2, 'Cornsilog', 89.00, 1, 89.00),
(16, 6, 4, 'Malingsilog', 89.00, 1, 89.00);

-- --------------------------------------------------------

--
-- Table structure for table `system_settings`
--

CREATE TABLE `system_settings` (
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `system_settings`
--

INSERT INTO `system_settings` (`setting_key`, `setting_value`) VALUES
('delivery_fee', '70'),
('delivery_time', '30-45 minutes'),
('hours_friday', '7:00 AM - 10:00 PM'),
('hours_monday', '7:00 AM - 9:00 PM'),
('hours_saturday', '7:00 AM - 10:00 PM'),
('hours_sunday', '8:00 AM - 7:00 PM'),
('hours_thursday', '7:00 AM - 9:00 PM'),
('hours_tuesday', '7:00 AM - 9:00 PM'),
('hours_wednesday', '7:00 AM - 9:00 PM'),
('hub_address', '123 Food Street, Quezon City'),
('hub_contact', '+63 912 345 6789'),
('hub_email', 'hello@kaintayo.com'),
('hub_name', 'Kain Tayo Food Hub'),
('refresh_interval', '30');

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `user_id` int(11) NOT NULL,
  `full_name` varchar(100) NOT NULL,
  `email` varchar(100) NOT NULL,
  `phone` varchar(11) NOT NULL,
  `password` varchar(255) NOT NULL,
  `created_at` datetime NOT NULL DEFAULT current_timestamp(),
  `updated_at` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`user_id`, `full_name`, `email`, `phone`, `password`, `created_at`, `updated_at`) VALUES
(1, 'Tanaliga Ron Carlo', 'tanaliga@gmail.com', '09954453521', '$2y$10$yky61dPXAeNGHOLX6yOu8uqIpb53Kk4aB9ug6y8gKwzD/vAnOcWIq', '2026-04-02 18:48:07', '2026-04-02 18:48:07'),
(2, 'Lebron James', 'lebron@gmail.com', '09954453456', '$2y$10$Sfcu6GmeLNJ2JnPL87AJ0.d31lO36QZ.MwOYL9hqW1v9HFMN.Nj3y', '2026-04-19 22:17:57', '2026-04-19 22:17:57'),
(3, 'James Harden', 'jamesharden@gmail.com', '09876543212', '$2y$10$GXr4QMXjwiHhT/M5ZXFEHupip1SRl7ukAdTpaCAM/gLW7/DrrPllm', '2026-04-25 20:46:02', '2026-04-25 20:46:02'),
(4, 'Adelaida A. Tanaliga', 'adelaida@gmail.com', '09876543211', '$2y$10$0Y2ydYmL39.RAo6YeIyTZOPVbk7D1pGcmoM6CRue9r.hQXTqOcXKO', '2026-05-01 10:48:13', '2026-05-01 10:48:13'),
(5, 'Lina walker', 'lina@gmail.com', '09987654321', '$2y$10$nkCD2zgqXfkkqdh3yEC46.zQWoCToG.tEedzoR4SyQ.oa62A.nuHC', '2026-05-02 10:18:22', '2026-05-02 10:18:22');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`),
  ADD UNIQUE KEY `username` (`username`);

--
-- Indexes for table `menu_items`
--
ALTER TABLE `menu_items`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `orders`
--
ALTER TABLE `orders`
  ADD PRIMARY KEY (`order_id`),
  ADD UNIQUE KEY `order_number` (`order_number`),
  ADD KEY `user_id` (`user_id`);

--
-- Indexes for table `order_items`
--
ALTER TABLE `order_items`
  ADD PRIMARY KEY (`item_id`),
  ADD KEY `order_id` (`order_id`);

--
-- Indexes for table `system_settings`
--
ALTER TABLE `system_settings`
  ADD PRIMARY KEY (`setting_key`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `menu_items`
--
ALTER TABLE `menu_items`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `orders`
--
ALTER TABLE `orders`
  MODIFY `order_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `order_items`
--
ALTER TABLE `order_items`
  MODIFY `item_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=17;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `user_id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `orders`
--
ALTER TABLE `orders`
  ADD CONSTRAINT `orders_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`user_id`) ON DELETE SET NULL;

--
-- Constraints for table `order_items`
--
ALTER TABLE `order_items`
  ADD CONSTRAINT `order_items_ibfk_1` FOREIGN KEY (`order_id`) REFERENCES `orders` (`order_id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
