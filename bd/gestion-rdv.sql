-- MariaDB dump 10.20-12.3.3-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: gestion_rdv
-- ------------------------------------------------------
-- Server version	12.3.3-MariaDB-ubu2404

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `avis`
--

DROP TABLE IF EXISTS `avis`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `avis` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `note` int(11) NOT NULL,
  `commentaire` text DEFAULT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `rendezVousId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `rendezVousId` (`rendezVousId`),
  FOREIGN KEY (`rendezVousId`) REFERENCES `rendez_vous` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `avis`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `avis` WRITE;
/*!40000 ALTER TABLE `avis` DISABLE KEYS */;
INSERT INTO `avis` VALUES
(1,4,'Belle coupe, mais un peu d’attente à l’arrivée.',1,'2026-12-10 05:39:17','2026-12-10 05:39:17',2),
(2,1,'Des incompétents, n’y allez surtout pas !',0,'2026-12-10 05:39:17','2026-12-10 05:39:17',3),
(3,5,'Rapide et bien fait.',1,'2026-12-10 05:39:18','2026-12-10 05:39:18',12),
(4,5,NULL,1,'2026-12-10 05:39:18','2026-12-10 05:39:18',13);
/*!40000 ALTER TABLE `avis` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `categories`
--

DROP TABLE IF EXISTS `categories`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `categories` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(100) NOT NULL,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nom` (`nom`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `categories`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `categories` WRITE;
/*!40000 ALTER TABLE `categories` DISABLE KEYS */;
INSERT INTO `categories` VALUES
(1,'Coiffure',1,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(2,'Mécanique',1,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(3,'Pneus',1,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(4,'Soins esthétiques',1,'2026-12-10 05:39:14','2026-12-10 05:39:14');
/*!40000 ALTER TABLE `categories` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `clients`
--

DROP TABLE IF EXISTS `clients`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `clients` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `prenom` varchar(100) NOT NULL,
  `nom` varchar(100) NOT NULL,
  `telephone` varchar(10) DEFAULT NULL,
  `adresse` varchar(255) DEFAULT NULL,
  `latitude` decimal(9,6) DEFAULT NULL,
  `longitude` decimal(9,6) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `userId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userId` (`userId`),
  FOREIGN KEY (`userId`) REFERENCES `utilisateurs` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `clients`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `clients` WRITE;
/*!40000 ALTER TABLE `clients` DISABLE KEYS */;
INSERT INTO `clients` VALUES
(1,'Alice','Tremblay','4185550201','1050, avenue Cartier, Québec (Québec) G1R 2S6',46.803497,-71.226036,'2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(2,'Benoît','Gagnon','4185550202','2600, boulevard Laurier, Québec (Québec) G1V 4T3',46.771824,-71.282172,'2026-12-10 05:39:14','2026-12-10 05:39:14',2),
(3,'Inès','Dufour',NULL,NULL,NULL,NULL,'2026-12-10 05:39:15','2026-12-10 05:39:15',7);
/*!40000 ALTER TABLE `clients` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `disponibilites`
--

DROP TABLE IF EXISTS `disponibilites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `disponibilites` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `jourSemaine` tinyint(4) NOT NULL,
  `heureDebut` time NOT NULL,
  `heureFin` time NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `entrepriseId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `entrepriseId` (`entrepriseId`),
  FOREIGN KEY (`entrepriseId`) REFERENCES `entreprises` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=161 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `disponibilites`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `disponibilites` WRITE;
/*!40000 ALTER TABLE `disponibilites` DISABLE KEYS */;
INSERT INTO `disponibilites` VALUES
(1,1,'08:00:00','12:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(2,2,'08:00:00','12:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(3,3,'08:00:00','12:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(4,4,'08:00:00','12:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(5,5,'08:00:00','12:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(6,1,'13:00:00','17:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(7,2,'13:00:00','17:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(8,3,'13:00:00','17:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(9,4,'13:00:00','17:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(10,5,'13:00:00','17:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',1),
(11,2,'09:00:00','18:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',2),
(12,3,'09:00:00','18:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',2),
(13,4,'09:00:00','18:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',2),
(14,5,'09:00:00','18:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',2),
(15,6,'09:00:00','15:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',2),
(16,1,'07:30:00','16:30:00','2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(17,2,'07:30:00','16:30:00','2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(18,3,'07:30:00','16:30:00','2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(19,4,'07:30:00','16:30:00','2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(20,5,'07:30:00','16:30:00','2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(21,6,'08:00:00','12:00:00','2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(22,2,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',4),
(23,3,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',4),
(24,4,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',4),
(25,5,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',4),
(26,6,'09:00:00','15:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',4),
(27,1,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',5),
(28,2,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',5),
(29,3,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',5),
(30,4,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',5),
(31,5,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',5),
(32,1,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',6),
(33,2,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',6),
(34,3,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',6),
(35,4,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',6),
(36,5,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',6),
(37,6,'08:00:00','12:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',6),
(38,1,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',7),
(39,2,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',7),
(40,3,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',7),
(41,4,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',7),
(42,5,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',7),
(43,2,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',8),
(44,3,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',8),
(45,4,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',8),
(46,5,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',8),
(47,6,'09:00:00','15:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',8),
(48,1,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',9),
(49,2,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',9),
(50,3,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',9),
(51,4,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',9),
(52,5,'08:00:00','17:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',9),
(53,2,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',10),
(54,3,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',10),
(55,4,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',10),
(56,5,'09:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',10),
(57,6,'09:00:00','15:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',10),
(58,1,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',11),
(59,2,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',11),
(60,3,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',11),
(61,4,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',11),
(62,5,'10:00:00','18:00:00','2026-12-10 05:39:15','2026-12-10 05:39:15',11),
(63,1,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',12),
(64,2,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',12),
(65,3,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',12),
(66,4,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',12),
(67,5,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',12),
(68,2,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',13),
(69,3,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',13),
(70,4,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',13),
(71,5,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',13),
(72,6,'09:00:00','15:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',13),
(73,2,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',14),
(74,3,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',14),
(75,4,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',14),
(76,5,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',14),
(77,6,'09:00:00','15:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',14),
(78,1,'10:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',15),
(79,2,'10:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',15),
(80,3,'10:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',15),
(81,4,'10:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',15),
(82,5,'10:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',15),
(83,2,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',16),
(84,3,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',16),
(85,4,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',16),
(86,5,'09:00:00','18:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',16),
(87,6,'09:00:00','15:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',16),
(88,1,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',17),
(89,2,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',17),
(90,3,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',17),
(91,4,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',17),
(92,5,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',17),
(93,1,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(94,2,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(95,3,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(96,4,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(97,5,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(98,6,'08:00:00','12:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(99,1,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',19),
(100,2,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',19),
(101,3,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',19),
(102,4,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',19),
(103,5,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',19),
(104,1,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(105,2,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(106,3,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(107,4,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(108,5,'08:00:00','17:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(109,6,'08:00:00','12:00:00','2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(110,1,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',21),
(111,2,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',21),
(112,3,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',21),
(113,4,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',21),
(114,5,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',21),
(115,2,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',22),
(116,3,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',22),
(117,4,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',22),
(118,5,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',22),
(119,6,'09:00:00','15:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',22),
(120,1,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',23),
(121,2,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',23),
(122,3,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',23),
(123,4,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',23),
(124,5,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',23),
(125,2,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',24),
(126,3,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',24),
(127,4,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',24),
(128,5,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',24),
(129,6,'09:00:00','15:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',24),
(130,1,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',25),
(131,2,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',25),
(132,3,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',25),
(133,4,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',25),
(134,5,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',25),
(135,1,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',26),
(136,2,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',26),
(137,3,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',26),
(138,4,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',26),
(139,5,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',26),
(140,2,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',27),
(141,3,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',27),
(142,4,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',27),
(143,5,'09:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',27),
(144,6,'09:00:00','15:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',27),
(145,1,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(146,2,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(147,3,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(148,4,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(149,5,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(150,6,'08:00:00','12:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(151,1,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',29),
(152,2,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',29),
(153,3,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',29),
(154,4,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',29),
(155,5,'10:00:00','18:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',29),
(156,1,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',30),
(157,2,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',30),
(158,3,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',30),
(159,4,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',30),
(160,5,'08:00:00','17:00:00','2026-12-10 05:39:17','2026-12-10 05:39:17',30);
/*!40000 ALTER TABLE `disponibilites` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `entreprises`
--

DROP TABLE IF EXISTS `entreprises`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `entreprises` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(150) NOT NULL,
  `adresse` varchar(255) NOT NULL,
  `telephone` varchar(10) NOT NULL,
  `description` text DEFAULT NULL,
  `siteWeb` varchar(255) DEFAULT NULL,
  `logo` varchar(255) DEFAULT NULL,
  `latitude` decimal(9,6) NOT NULL,
  `longitude` decimal(9,6) NOT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `userId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userId` (`userId`),
  FOREIGN KEY (`userId`) REFERENCES `utilisateurs` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `entreprises`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `entreprises` WRITE;
/*!40000 ALTER TABLE `entreprises` DISABLE KEYS */;
INSERT INTO `entreprises` VALUES
(1,'Garage Saint-Roch','425, rue Saint-Joseph Est, Québec (Québec) G1K 3B6','4185550101','Entretien et réparation automobile au centre-ville de Québec.','https://garage-saint-roch.example.com','garage-saint-roch.png',46.814240,-71.224197,'2026-12-10 05:39:14','2026-12-10 05:39:14',3),
(2,'Salon Limoilou','800, 3e Avenue, Québec (Québec) G1L 2W7','4185550102','Coiffure et soins pour toute la famille.',NULL,'salon-limoilou.png',46.825728,-71.228868,'2026-12-10 05:39:14','2026-12-10 05:39:14',4),
(3,'Garage Plateau','4200, rue Saint-Denis, Montréal (Québec) H2J 2K8','5145550103','Mécanique générale et pneus sur le Plateau-Mont-Royal.',NULL,NULL,45.521656,-73.578559,'2026-12-10 05:39:14','2026-12-10 05:39:14',5),
(4,'Barbier du Vieux-Lévis','40, côte du Passage, Lévis (Québec) G6V 7R9','4185550104','Coupes et barbes à deux pas du traversier.',NULL,NULL,46.806669,-71.184435,'2026-12-10 05:39:15','2026-12-10 05:39:15',8),
(5,'Esthétique Sainte-Foy','2360, chemin Sainte-Foy, Québec (Québec) G1V 1T1','4185550105','Soins du visage, des mains et des pieds.',NULL,NULL,46.785938,-71.282014,'2026-12-10 05:39:15','2026-12-10 05:39:15',9),
(6,'Pneus Beauport','3333, rue du Carrefour, Québec (Québec) G1C 5R9','4185550106','Pose, réparation et entreposage de pneus.',NULL,NULL,46.860534,-71.217704,'2026-12-10 05:39:15','2026-12-10 05:39:15',10),
(7,'Mécanique Charlesbourg','8500, boulevard Henri-Bourassa, Québec (Québec) G1G 5X1','4185550107','Entretien, freins et pneus pour toutes les marques.',NULL,NULL,46.866504,-71.269813,'2026-12-10 05:39:15','2026-12-10 05:39:15',11),
(8,'Coiffure Notre-Dame','1575, rue Notre-Dame, L’Ancienne-Lorette (Québec) G2E 3B8','4185550108','Salon de quartier pour les adultes et les enfants.',NULL,NULL,46.799158,-71.359319,'2026-12-10 05:39:15','2026-12-10 05:39:15',12),
(9,'Garage des Récollets','4520, boulevard des Récollets, Trois-Rivières (Québec) G9A 5V2','8195550109','Mécanique générale et pneus à Trois-Rivières.',NULL,NULL,46.325397,-72.567637,'2026-12-10 05:39:15','2026-12-10 05:39:15',13),
(10,'Salon Wellington','150, rue Wellington Nord, Sherbrooke (Québec) J1H 1C7','8195550110','Coiffure et soins au centre-ville de Sherbrooke.',NULL,NULL,45.403884,-71.891544,'2026-12-10 05:39:15','2026-12-10 05:39:15',14),
(11,'Esthétique Mont-Royal','1000, avenue du Mont-Royal Est, Montréal (Québec) H2J 1X6','5145550111','Manucure et épilation sur le Plateau-Mont-Royal.',NULL,NULL,45.527418,-73.579351,'2026-12-10 05:39:15','2026-12-10 05:39:15',15),
(12,'Pneus Longueuil','825, rue Saint-Laurent Ouest, Longueuil (Québec) J4K 2V1','4505550112','Pneus et entretien rapide sur la Rive-Sud.',NULL,NULL,45.528903,-73.513254,'2026-12-10 05:39:16','2026-12-10 05:39:16',16),
(13,'Salon Cartier','1191, avenue Cartier, Québec (Québec) G1R 2S6','4185550113','Coupes et colorations dans le quartier Montcalm.',NULL,NULL,46.802897,-71.224291,'2026-12-10 05:39:16','2026-12-10 05:39:16',17),
(14,'Barbier Saint-Jean','1100, rue Saint-Jean, Québec (Québec) G1R 4G5','4185550114','Barbier traditionnel dans le Vieux-Québec.',NULL,NULL,46.813868,-71.210994,'2026-12-10 05:39:16','2026-12-10 05:39:16',18),
(15,'Esthétique Laurier','2700, boulevard Laurier, Québec (Québec) G1V 4G2','4185550115','Soins du visage et manucure sur le boulevard Laurier.',NULL,NULL,46.770594,-71.284790,'2026-12-10 05:39:16','2026-12-10 05:39:16',19),
(16,'Coiffure de l’Église','1065, route de l’Église, Québec (Québec) G1V 3V9','4185550116','Coiffure pour toute la famille à Sainte-Foy.',NULL,NULL,46.771461,-71.294459,'2026-12-10 05:39:16','2026-12-10 05:39:16',20),
(17,'Garage des Galeries','5401, boulevard des Galeries, Québec (Québec) G2K 1N4','4185550117','Entretien automobile dans le secteur Lebourgneuf.',NULL,NULL,46.829910,-71.301250,'2026-12-10 05:39:16','2026-12-10 05:39:16',21),
(18,'Pneus Sainte-Anne','2485, boulevard Sainte-Anne, Québec (Québec) G1J 1Y4','4185550118','Pose et réparation de pneus sur le boulevard Sainte-Anne.',NULL,NULL,46.844629,-71.217660,'2026-12-10 05:39:16','2026-12-10 05:39:16',22),
(19,'Mécanique Hamel','550, boulevard Wilfrid-Hamel, Québec (Québec) G1M 2W7','4185550119','Mécanique générale dans le secteur Vanier.',NULL,NULL,46.820422,-71.248945,'2026-12-10 05:39:16','2026-12-10 05:39:16',23),
(20,'Garage Les Saules','3055, boulevard Wilfrid-Hamel, Québec (Québec) G1P 4B7','4185550120','Mécanique et pneus dans le secteur Les Saules.',NULL,NULL,46.806201,-71.305255,'2026-12-10 05:39:16','2026-12-10 05:39:16',24),
(21,'Esthétique de l’Ormière','9550, boulevard de l’Ormière, Québec (Québec) G2B 3J9','4185550121','Soins des mains et des pieds à Neufchâtel.',NULL,NULL,46.837861,-71.358580,'2026-12-10 05:39:16','2026-12-10 05:39:16',25),
(22,'Salon Loretteville','333, rue Racine, Québec (Québec) G2B 1E7','4185550122','Coupes et colorations à Loretteville.',NULL,NULL,46.850709,-71.360740,'2026-12-10 05:39:17','2026-12-10 05:39:17',26),
(23,'Garage Desjardins','1200, boulevard Alphonse-Desjardins, Lévis (Québec) G6V 7Z6','4185550123','Entretien et pneus au cœur de Lévis.',NULL,NULL,46.795991,-71.172503,'2026-12-10 05:39:17','2026-12-10 05:39:17',27),
(24,'Coiffure Saint-Romuald','700, rue de la Concorde, Lévis (Québec) G6W 8A8','4185550124','Salon de coiffure du secteur Saint-Romuald.',NULL,NULL,46.728809,-71.276599,'2026-12-10 05:39:17','2026-12-10 05:39:17',28),
(25,'Mécanique Saint-Augustin','200, route 138, Saint-Augustin-de-Desmaures (Québec) G3A 0G1','4185550125','Entretien et freins sur la route 138.',NULL,NULL,46.749318,-71.437977,'2026-12-10 05:39:17','2026-12-10 05:39:17',29),
(26,'Garage Lacroix','8585, boulevard Lacroix, Saint-Georges (Québec) G5Y 5L6','4185550126','Mécanique générale en Beauce.',NULL,NULL,46.132959,-70.698194,'2026-12-10 05:39:17','2026-12-10 05:39:17',30),
(27,'Salon Jutras','1111, boulevard Jutras Est, Victoriaville (Québec) G6S 1C1','8195550127','Coiffure et colorations à Victoriaville.',NULL,NULL,46.060681,-71.927632,'2026-12-10 05:39:17','2026-12-10 05:39:17',31),
(28,'Pneus Drummond','230, boulevard Saint-Joseph, Drummondville (Québec) J2C 8P7','8195550128','Pose et permutation de pneus à Drummondville.',NULL,NULL,45.897184,-72.520849,'2026-12-10 05:39:17','2026-12-10 05:39:17',32),
(29,'Esthétique du Fleuve','298, boulevard Armand-Thériault, Rivière-du-Loup (Québec) G5R 4C2','4185550129','Soins esthétiques à Rivière-du-Loup.',NULL,NULL,47.826910,-69.549453,'2026-12-10 05:39:17','2026-12-10 05:39:17',33),
(30,'Garage Le Corbusier','1600, boulevard Le Corbusier, Laval (Québec) H7S 1Y9','4505550130','Entretien rapide à Laval.',NULL,NULL,45.559827,-73.730570,'2026-12-10 05:39:17','2026-12-10 05:39:17',34);
/*!40000 ALTER TABLE `entreprises` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `indisponibilites`
--

DROP TABLE IF EXISTS `indisponibilites`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `indisponibilites` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `debut` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `motif` varchar(150) DEFAULT NULL,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `entrepriseId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `entrepriseId` (`entrepriseId`),
  FOREIGN KEY (`entrepriseId`) REFERENCES `entreprises` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `indisponibilites`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `indisponibilites` WRITE;
/*!40000 ALTER TABLE `indisponibilites` DISABLE KEYS */;
/*!40000 ALTER TABLE `indisponibilites` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `type` enum('reservation','annulation') NOT NULL,
  `message` varchar(255) NOT NULL,
  `lue` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `userId` int(11) NOT NULL,
  `rendezVousId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `userId` (`userId`),
  KEY `rendezVousId` (`rendezVousId`),
  FOREIGN KEY (`userId`) REFERENCES `utilisateurs` (`id`) ON UPDATE CASCADE,
  FOREIGN KEY (`rendezVousId`) REFERENCES `rendez_vous` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `rendez_vous`
--

DROP TABLE IF EXISTS `rendez_vous`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rendez_vous` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `debut` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `statut` enum('confirme','annule','termine') NOT NULL DEFAULT 'confirme',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `clientId` int(11) NOT NULL,
  `serviceId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `clientId` (`clientId`),
  KEY `serviceId` (`serviceId`),
  FOREIGN KEY (`clientId`) REFERENCES `clients` (`id`) ON UPDATE CASCADE,
  FOREIGN KEY (`serviceId`) REFERENCES `services` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=14 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rendez_vous`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `rendez_vous` WRITE;
/*!40000 ALTER TABLE `rendez_vous` DISABLE KEYS */;
INSERT INTO `rendez_vous` VALUES
(1,'2026-11-26 14:00:00','2026-11-26 14:30:00','termine','2026-12-10 05:39:17','2026-12-10 05:39:17',1,1),
(2,'2026-12-01 15:00:00','2026-12-01 16:00:00','termine','2026-12-10 05:39:17','2026-12-10 05:39:17',2,4),
(3,'2026-12-03 18:00:00','2026-12-03 18:30:00','termine','2026-12-10 05:39:17','2026-12-10 05:39:17',1,8),
(4,'2026-12-08 19:00:00','2026-12-08 20:00:00','annule','2026-12-10 05:39:17','2026-12-10 05:39:17',2,2),
(5,'2026-12-15 16:00:00','2026-12-15 16:45:00','annule','2026-12-10 05:39:18','2026-12-10 05:39:18',1,6),
(6,'2026-12-15 15:00:00','2026-12-15 15:30:00','confirme','2026-12-10 05:39:18','2026-12-10 05:39:18',2,3),
(7,'2026-12-15 18:00:00','2026-12-15 20:00:00','confirme','2026-12-10 05:39:18','2026-12-10 05:39:18',1,5),
(8,'2026-12-16 14:30:00','2026-12-16 15:00:00','confirme','2026-12-10 05:39:18','2026-12-10 05:39:18',1,1),
(9,'2026-12-17 15:00:00','2026-12-17 16:30:00','confirme','2026-12-10 05:39:18','2026-12-10 05:39:18',2,9),
(10,'2026-12-22 20:00:00','2026-12-22 21:00:00','confirme','2026-12-10 05:39:18','2026-12-10 05:39:18',1,4),
(11,'2026-12-22 13:00:00','2026-12-22 13:45:00','confirme','2026-12-10 05:39:18','2026-12-10 05:39:18',2,7),
(12,'2026-11-19 15:30:00','2026-11-19 16:00:00','termine','2026-12-10 05:39:18','2026-12-10 05:39:18',2,1),
(13,'2026-11-24 19:00:00','2026-11-24 20:00:00','termine','2026-12-10 05:39:18','2026-12-10 05:39:18',1,4);
/*!40000 ALTER TABLE `rendez_vous` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `services`
--

DROP TABLE IF EXISTS `services`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `services` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nom` varchar(150) NOT NULL,
  `description` text DEFAULT NULL,
  `prix` decimal(8,2) NOT NULL,
  `duree` int(11) NOT NULL DEFAULT 45,
  `delaiReservation` int(11) NOT NULL DEFAULT 240,
  `delaiAnnulation` int(11) NOT NULL DEFAULT 120,
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `entrepriseId` int(11) NOT NULL,
  `categorieId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `entrepriseId` (`entrepriseId`),
  KEY `categorieId` (`categorieId`),
  FOREIGN KEY (`entrepriseId`) REFERENCES `entreprises` (`id`) ON UPDATE CASCADE,
  FOREIGN KEY (`categorieId`) REFERENCES `categories` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=75 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES
(1,'Changement d’huile','Huile synthétique et filtre, avec inspection visuelle.',69.95,30,240,120,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',1,2),
(2,'Pose de pneus d’hiver',NULL,89.95,60,1440,1440,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',1,3),
(3,'Coupe homme','Notre barbier vous coiffe pendant l’entretien de votre auto.',25.00,30,60,60,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',1,1),
(4,'Coupe femme',NULL,55.00,60,240,120,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',2,1),
(5,'Coloration','Consultation, coloration et mise en plis.',95.00,120,2880,1440,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',2,1),
(6,'Manucure',NULL,35.00,45,240,120,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',2,4),
(7,'Changement d’huile',NULL,59.95,45,240,120,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',3,2),
(8,'Permutation des pneus',NULL,39.99,30,240,120,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',3,3),
(9,'Inspection avant achat','Rapport complet sur l’état d’un véhicule d’occasion.',129.00,90,1440,1440,1,'2026-12-10 05:39:14','2026-12-10 05:39:14',3,2),
(10,'Coupe homme',NULL,28.00,30,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',4,1),
(11,'Taille de barbe',NULL,18.00,15,60,60,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',4,1),
(12,'Soin du visage',NULL,85.00,60,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',5,4),
(13,'Manucure',NULL,40.00,45,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',5,4),
(14,'Pédicure',NULL,55.00,60,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',5,4),
(15,'Pose de pneus d’hiver',NULL,79.95,60,1440,1440,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',6,3),
(16,'Réparation de crevaison',NULL,29.95,30,60,60,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',6,3),
(17,'Changement d’huile',NULL,64.95,30,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',7,2),
(18,'Inspection des freins',NULL,49.95,45,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',7,2),
(19,'Permutation des pneus',NULL,34.99,30,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',7,3),
(20,'Coupe femme',NULL,48.00,60,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',8,1),
(21,'Coupe enfant',NULL,20.00,30,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',8,1),
(22,'Changement d’huile',NULL,54.95,30,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',9,2),
(23,'Pose de pneus d’hiver',NULL,74.95,60,1440,1440,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',9,3),
(24,'Coupe femme',NULL,52.00,60,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',10,1),
(25,'Coloration',NULL,110.00,120,2880,1440,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',10,1),
(26,'Soin du visage',NULL,75.00,60,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',10,4),
(27,'Manucure',NULL,45.00,45,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',11,4),
(28,'Épilation des sourcils',NULL,22.00,15,240,120,1,'2026-12-10 05:39:15','2026-12-10 05:39:15',11,4),
(29,'Permutation des pneus',NULL,36.99,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',12,3),
(30,'Changement d’huile',NULL,62.95,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',12,2),
(31,'Coupe femme',NULL,58.00,60,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',13,1),
(32,'Coupe homme',NULL,30.00,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',13,1),
(33,'Coloration',NULL,105.00,120,2880,1440,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',13,1),
(34,'Coupe homme',NULL,32.00,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',14,1),
(35,'Taille de barbe',NULL,20.00,15,60,60,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',14,1),
(36,'Soin du visage',NULL,90.00,60,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',15,4),
(37,'Manucure',NULL,42.00,45,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',15,4),
(38,'Épilation des sourcils',NULL,20.00,15,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',15,4),
(39,'Coupe femme',NULL,50.00,60,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',16,1),
(40,'Coupe enfant',NULL,22.00,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',16,1),
(41,'Changement d’huile',NULL,67.95,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',17,2),
(42,'Alignement des roues',NULL,99.95,60,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',17,2),
(43,'Inspection des freins',NULL,44.95,45,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',17,2),
(44,'Pose de pneus d’hiver',NULL,84.95,60,1440,1440,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',18,3),
(45,'Permutation des pneus',NULL,32.99,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',18,3),
(46,'Réparation de crevaison',NULL,27.95,30,60,60,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',18,3),
(47,'Changement d’huile',NULL,61.95,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',19,2),
(48,'Inspection des freins',NULL,54.95,45,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',19,2),
(49,'Changement d’huile',NULL,66.95,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',20,2),
(50,'Permutation des pneus',NULL,37.99,30,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',20,3),
(51,'Alignement des roues',NULL,94.95,60,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',20,2),
(52,'Manucure',NULL,38.00,45,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',21,4),
(53,'Pédicure',NULL,52.00,60,240,120,1,'2026-12-10 05:39:16','2026-12-10 05:39:16',21,4),
(54,'Coupe femme',NULL,46.00,60,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',22,1),
(55,'Coupe homme',NULL,26.00,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',22,1),
(56,'Coloration',NULL,89.00,120,2880,1440,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',22,1),
(57,'Changement d’huile',NULL,63.95,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',23,2),
(58,'Pose de pneus d’hiver',NULL,77.95,60,1440,1440,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',23,3),
(59,'Coupe femme',NULL,49.00,60,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',24,1),
(60,'Coupe enfant',NULL,18.00,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',24,1),
(61,'Taille de barbe',NULL,16.00,15,60,60,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',24,1),
(62,'Changement d’huile',NULL,58.95,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',25,2),
(63,'Inspection des freins',NULL,47.95,45,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',25,2),
(64,'Changement d’huile',NULL,52.95,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',26,2),
(65,'Alignement des roues',NULL,89.95,60,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',26,2),
(66,'Coupe femme',NULL,45.00,60,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',27,1),
(67,'Coloration',NULL,85.00,120,2880,1440,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',27,1),
(68,'Pose de pneus d’hiver',NULL,72.95,60,1440,1440,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',28,3),
(69,'Permutation des pneus',NULL,31.99,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',28,3),
(70,'Soin du visage',NULL,70.00,60,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',29,4),
(71,'Manucure',NULL,36.00,45,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',29,4),
(72,'Changement d’huile',NULL,65.95,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',30,2),
(73,'Inspection des freins',NULL,52.95,45,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',30,2),
(74,'Permutation des pneus',NULL,35.99,30,240,120,1,'2026-12-10 05:39:17','2026-12-10 05:39:17',30,3);
/*!40000 ALTER TABLE `services` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `utilisateurs`
--

DROP TABLE IF EXISTS `utilisateurs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `utilisateurs` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `courriel` varchar(255) NOT NULL,
  `motDePasse` varchar(255) NOT NULL,
  `role` enum('client','entreprise','admin') NOT NULL DEFAULT 'client',
  `actif` tinyint(1) NOT NULL DEFAULT 1,
  `desactiveParAdmin` tinyint(1) NOT NULL DEFAULT 0,
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `courriel` (`courriel`)
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `utilisateurs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `utilisateurs` WRITE;
/*!40000 ALTER TABLE `utilisateurs` DISABLE KEYS */;
INSERT INTO `utilisateurs` VALUES
(1,'a@example.com','$2b$10$.1g6Ni8rUuLidfmR.kPquuZ4Knnu5jwteXL/Iq.nxAlKHqtjXNpSi','client',1,0,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(2,'b@example.com','$2b$10$J3tW.SrKwSwWzXXU9tvIn.9O3J22n/xT2i4kf/.TDTljnMmmVzbLK','client',1,0,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(3,'ent1@example.com','$2b$10$/FT5q8jUNOUvOX1ntzKVx.K0mprz6XCI8QNM/5prbPujJMU0hb6Q.','entreprise',1,0,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(4,'ent2@example.com','$2b$10$JjUvg2C4SjGKd9HieWQ7.evwhiQVZxrOoQhxaw5QBOEWo/SzzcZ32','entreprise',1,0,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(5,'ent3@example.com','$2b$10$OmwSaJJTxiQvFKuptIZHPun18ffXDAQLfrqDBLDfZsH01bibnUiam','entreprise',1,0,'2026-12-10 05:39:14','2026-12-10 05:39:14'),
(6,'admin@example.com','$2b$10$27k3367YW7y1PP3GEMdnAO.7xJlXqmzT2C2ccizkifwpCV1j5BFG6','admin',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(7,'inactif@example.com','$2b$10$csczr3aLtcrz1FyMogle2Omr26u9UBRUOeRr9Xht5aatCBKB3OzuS','client',0,1,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(8,'ent4@example.com','$2b$10$Vxxct2OlRRSaB2e8L4H6IOqbjtgVRWvaavxMxQxt6aT9cuSnK56mO','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(9,'ent5@example.com','$2b$10$X9AflYJ0OHbvTKqwq5m02eafKYKDLr69PEbvt5LvVcUVBmUVWSH/2','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(10,'ent6@example.com','$2b$10$DlQi0uAH3DlQWB78.OqBqeJx7KEF1avqKKb/sayslrIcj0UqAd/1O','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(11,'ent7@example.com','$2b$10$1EoN.p/CrBzv4LvODN6P/ODpBKIjH9tqtTNHrYJNjZzBVCILbn4ky','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(12,'ent8@example.com','$2b$10$IHHgqLvz2gAs2XUofF3YSenCcltQ5xUz4yb2w0yjw7OW5KIL.9cvK','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(13,'ent9@example.com','$2b$10$Szclx0F9bIFPybCXmdXv/OuZSay.n2IY05cd70b3i1nzlQP56HP1u','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(14,'ent10@example.com','$2b$10$sWNprzG91fic4MFLtJ0V1.Un0Z/fSDhIpaXlqC0Zd3oPIU2Fqoh5O','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(15,'ent11@example.com','$2b$10$hx4p3jF9XigyJFBJ2WAP5OKnPjWDFjKzsyISlS2Dh9ar6XBGaSnhm','entreprise',1,0,'2026-12-10 05:39:15','2026-12-10 05:39:15'),
(16,'ent12@example.com','$2b$10$IxYc/BbFtVgk0j.YPHW23ukKEzq.WJm4XGiyxdo0fiom0.sys3gRG','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(17,'ent13@example.com','$2b$10$KLgcU5ckVl0zOUg3IVBZNuh4GAnglfiUxy.4aRx8h1zvLKrBQwjx.','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(18,'ent14@example.com','$2b$10$b1laX7fsiqIT442oIjCZseMt2eyDDlhqKAbMdF/IQzi9zGyxHFu3u','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(19,'ent15@example.com','$2b$10$9W.fDPE4DP3izYvWG0BWAu5d04fovMphp1tqzAIk1lllWPjmVLRAO','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(20,'ent16@example.com','$2b$10$39x6bXwiLAXzD1iIb4aJIeNcfMJ.DlY176ugav66CZrJcr421Zw.y','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(21,'ent17@example.com','$2b$10$TwAxNKCCPtizZFyCm45sT.FIVatqz0.xLigtHNhPxl.mbfLchO68a','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(22,'ent18@example.com','$2b$10$ri/y0HiJ84NfHB/ybMlKLOBbPWy0Zsk79RQIF/MptGt4gNEzk8jgu','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(23,'ent19@example.com','$2b$10$UGV1hD1vAGg2LHezFLW3p.2dEXXccHJ6pFYJ4ygLvryq70tbyv9p.','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(24,'ent20@example.com','$2b$10$HTHrpgKjS1fS1n7knmRF6.npH4FmsrRCGJWeOz.iGSGrqWYUGIIae','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(25,'ent21@example.com','$2b$10$N3ivjC6WdwLx4IZ1V7nmGu0dI6zjF3U7wsc2MCOB.LcYjteFKHZ8a','entreprise',1,0,'2026-12-10 05:39:16','2026-12-10 05:39:16'),
(26,'ent22@example.com','$2b$10$nOkLioXRxlkB.vqpL.2CSeAHZ7W.4tbIsMV6RRrZV693o7aNHqgJK','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(27,'ent23@example.com','$2b$10$gxxCLEmNfiP/RZJ1jJx5dONAi8mEtvY0z8jycGTK0h5yPxooTOafO','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(28,'ent24@example.com','$2b$10$poRq47lyGQzvX35CpOhgLOYUiC1UaNDMVu8gTVHo2We95TuhRNrdm','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(29,'ent25@example.com','$2b$10$p5/F5Hx9Fru.9Qp9.TDVIuV9uvcCvF/2/w5ofQo/031a.ihFcqO2i','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(30,'ent26@example.com','$2b$10$WizgWdewepLun14BCmzbpesfkBLtHcl/M/cExqlN6TPGZ9M6DjpxG','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(31,'ent27@example.com','$2b$10$7wjJR/BJZ7B1ZgHXx74XIOorgryoi3lv2i7aLdpRaecoydk/8WCp2','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(32,'ent28@example.com','$2b$10$k6XWApj/CeHhSZuAApNXH..90PNVz9GguJgnRl/CLo0SDv5Bv2D42','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(33,'ent29@example.com','$2b$10$MlK0SarWD4byle6wQzpUIuSW4MKKhf4CsxXeYjna1.idDS0iDihv.','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17'),
(34,'ent30@example.com','$2b$10$CyRy6uzWrYmaQXn2Ye7xPeLIExuzUekssCVr3nKupiQHUV7janb0S','entreprise',1,0,'2026-12-10 05:39:17','2026-12-10 05:39:17');
/*!40000 ALTER TABLE `utilisateurs` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed
