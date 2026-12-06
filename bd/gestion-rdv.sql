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
(1,'Coiffure',1,'2026-12-05 19:02:41','2026-12-05 19:02:41'),
(2,'Mécanique',1,'2026-12-05 19:02:41','2026-12-05 19:02:41'),
(3,'Pneus',1,'2026-12-05 19:02:41','2026-12-05 19:02:41'),
(4,'Soins esthétiques',1,'2026-12-05 19:02:41','2026-12-05 19:02:41');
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
(1,'Alice','Tremblay','4185550201','1050, avenue Cartier, Québec (Québec) G1R 2S6',46.803497,-71.226036,'2026-12-02 20:20:07','2026-12-02 20:20:07',1),
(2,'Benoît','Gagnon','4185550202','2600, boulevard Laurier, Québec (Québec) G1V 4T3',46.771824,-71.282172,'2026-12-02 20:20:07','2026-12-02 20:20:07',2),
(3,'Inès','Dufour',NULL,NULL,NULL,NULL,'2026-12-02 20:20:07','2026-12-02 20:20:07',7);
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
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `disponibilites`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `disponibilites` WRITE;
/*!40000 ALTER TABLE `disponibilites` DISABLE KEYS */;
INSERT INTO `disponibilites` VALUES
(1,1,'08:00:00','12:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(2,2,'08:00:00','12:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(3,3,'08:00:00','12:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(4,4,'08:00:00','12:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(5,5,'08:00:00','12:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(6,1,'13:00:00','17:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(7,2,'13:00:00','17:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(8,3,'13:00:00','17:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(9,4,'13:00:00','17:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(10,5,'13:00:00','17:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',1),
(11,2,'09:00:00','18:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',2),
(12,3,'09:00:00','18:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',2),
(13,4,'09:00:00','18:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',2),
(14,5,'09:00:00','18:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',2),
(15,6,'09:00:00','15:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',2),
(16,1,'07:30:00','16:30:00','2026-12-05 19:24:06','2026-12-05 19:24:06',3),
(17,2,'07:30:00','16:30:00','2026-12-05 19:24:06','2026-12-05 19:24:06',3),
(18,3,'07:30:00','16:30:00','2026-12-05 19:24:06','2026-12-05 19:24:06',3),
(19,4,'07:30:00','16:30:00','2026-12-05 19:24:06','2026-12-05 19:24:06',3),
(20,5,'07:30:00','16:30:00','2026-12-05 19:24:06','2026-12-05 19:24:06',3),
(21,6,'08:00:00','12:00:00','2026-12-05 19:24:06','2026-12-05 19:24:06',3);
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
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `entreprises`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `entreprises` WRITE;
/*!40000 ALTER TABLE `entreprises` DISABLE KEYS */;
INSERT INTO `entreprises` VALUES
(1,'Garage Saint-Roch','425, rue Saint-Joseph Est, Québec (Québec) G1K 3B6','4185550101','Entretien et réparation automobile au centre-ville de Québec.','https://garage-saint-roch.example.com','garage-saint-roch.png',46.814240,-71.224197,'2026-12-02 20:20:07','2026-12-06 20:34:11',3),
(2,'Salon Limoilou','800, 3e Avenue, Québec (Québec) G1L 2W7','4185550102','Coiffure et soins pour toute la famille.',NULL,'salon-limoilou.png',46.825728,-71.228868,'2026-12-02 20:20:07','2026-12-02 20:20:07',4),
(3,'Garage Plateau','4200, rue Saint-Denis, Montréal (Québec) H2J 2K8','5145550103','Mécanique générale et pneus sur le Plateau-Mont-Royal.',NULL,NULL,45.521656,-73.578559,'2026-12-02 20:20:07','2026-12-02 20:20:07',5);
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
-- Table structure for table `rendez_vous`
--

DROP TABLE IF EXISTS `rendez_vous`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `rendez_vous` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `debut` datetime NOT NULL,
  `fin` datetime NOT NULL,
  `statut` enum('en_attente','confirme','annule','termine') NOT NULL DEFAULT 'en_attente',
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `clientId` int(11) NOT NULL,
  `serviceId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `clientId` (`clientId`),
  KEY `serviceId` (`serviceId`),
  FOREIGN KEY (`clientId`) REFERENCES `clients` (`id`) ON UPDATE CASCADE,
  FOREIGN KEY (`serviceId`) REFERENCES `services` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rendez_vous`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `rendez_vous` WRITE;
/*!40000 ALTER TABLE `rendez_vous` DISABLE KEYS */;
INSERT INTO `rendez_vous` VALUES
(1,'2026-11-24 14:00:00','2026-11-24 14:30:00','termine','2026-12-06 20:34:12','2026-12-06 20:34:12',1,1),
(2,'2026-11-26 15:00:00','2026-11-26 16:00:00','termine','2026-12-06 20:34:12','2026-12-06 20:34:12',2,4),
(3,'2026-12-01 18:00:00','2026-12-01 18:30:00','termine','2026-12-06 20:34:12','2026-12-06 20:34:12',1,8),
(4,'2026-12-01 19:00:00','2026-12-01 20:00:00','annule','2026-12-06 20:34:12','2026-12-06 20:34:12',2,2),
(5,'2026-12-08 16:00:00','2026-12-08 16:45:00','annule','2026-12-06 20:34:12','2026-12-06 20:34:12',1,6),
(6,'2026-12-09 15:00:00','2026-12-09 15:30:00','confirme','2026-12-06 20:34:12','2026-12-06 20:34:12',2,3),
(7,'2026-12-10 18:00:00','2026-12-10 20:00:00','confirme','2026-12-06 20:34:12','2026-12-06 20:34:12',1,5),
(8,'2026-12-15 14:30:00','2026-12-15 15:00:00','en_attente','2026-12-06 20:34:12','2026-12-06 20:34:12',1,1),
(9,'2026-12-15 15:00:00','2026-12-15 16:30:00','en_attente','2026-12-06 20:34:12','2026-12-06 20:34:12',2,9),
(10,'2026-12-15 20:00:00','2026-12-15 21:00:00','en_attente','2026-12-06 20:34:12','2026-12-06 20:34:12',1,4),
(11,'2026-12-17 13:00:00','2026-12-17 13:45:00','en_attente','2026-12-06 20:34:12','2026-12-06 20:34:12',2,7);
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
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `services`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `services` WRITE;
/*!40000 ALTER TABLE `services` DISABLE KEYS */;
INSERT INTO `services` VALUES
(1,'Changement d’huile','Huile synthétique et filtre, avec inspection visuelle.',69.95,30,240,120,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',1,2),
(2,'Pose de pneus d’hiver',NULL,89.95,60,1440,1440,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',1,3),
(3,'Coupe homme','Notre barbier vous coiffe pendant l’entretien de votre auto.',25.00,30,60,60,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',1,1),
(4,'Coupe femme',NULL,55.00,60,240,120,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',2,1),
(5,'Coloration','Consultation, coloration et mise en plis.',95.00,120,2880,1440,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',2,1),
(6,'Manucure',NULL,35.00,45,240,120,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',2,4),
(7,'Changement d’huile',NULL,59.95,45,240,120,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',3,2),
(8,'Permutation des pneus',NULL,39.99,30,240,120,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',3,3),
(9,'Inspection avant achat','Rapport complet sur l’état d’un véhicule d’occasion.',129.00,90,1440,1440,1,'2026-12-05 19:02:41','2026-12-05 19:02:41',3,2);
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
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `courriel` (`courriel`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `utilisateurs`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `utilisateurs` WRITE;
/*!40000 ALTER TABLE `utilisateurs` DISABLE KEYS */;
INSERT INTO `utilisateurs` VALUES
(1,'a@example.com','$2b$10$aEqPDZ38GYSS1vTUeNi0fufq4qqqdmAbB21MFfzBU1.mnCNuc8m5O','client',1,'2026-12-02 20:20:07','2026-12-02 20:20:07'),
(2,'b@example.com','$2b$10$rhfqksmEx8uCQWEkQd8ctOLDvw9uVgKK/2vfp21YNDxN9CYq8KvnK','client',1,'2026-12-02 20:20:07','2026-12-02 20:20:07'),
(3,'ent1@example.com','$2b$10$G0L63MsZsTSFquRnMcZUROPapyGhhs5vTK5Iec8AkwhYFsUxscLvC','entreprise',1,'2026-12-02 20:20:07','2026-12-02 20:20:07'),
(4,'ent2@example.com','$2b$10$nZ0OgrhjwXYGclxS/InJxOtTkQ9CWSrcP9fdBa704UM.ya/n/b3Fe','entreprise',1,'2026-12-02 20:20:07','2026-12-02 20:20:07'),
(5,'ent3@example.com','$2b$10$CTGAiMApeG9gla0zUDqhHeNbRGZcLZwXWoMgSx//PJn9Hi5o/rtkG','entreprise',1,'2026-12-02 20:20:07','2026-12-02 20:20:07'),
(6,'admin@example.com','$2b$10$QTnT4lRZa1LEDT6yGLV5aOHaQ9PsFqD0RMq0HXo8S8QiwwV9Rr31u','admin',1,'2026-12-02 20:20:07','2026-12-02 20:20:07'),
(7,'inactif@example.com','$2b$10$oCAMrkkNAfEm8t2W2YOCJuublCT.NMnrmSH76hzjIwtFmdrTTt3cW','client',0,'2026-12-02 20:20:07','2026-12-02 20:20:07');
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
