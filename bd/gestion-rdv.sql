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
  `createdAt` datetime NOT NULL,
  `updatedAt` datetime NOT NULL,
  `userId` int(11) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `userId` (`userId`),
  CONSTRAINT `1` FOREIGN KEY (`userId`) REFERENCES `utilisateurs` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `entreprises`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `entreprises` WRITE;
/*!40000 ALTER TABLE `entreprises` DISABLE KEYS */;
INSERT INTO `entreprises` VALUES
(1,'Garage Saint-Roch','425, rue Saint-Joseph Est, Québec (Québec) G1K 3B6','4185550101','Entretien et réparation automobile au centre-ville de Québec.','2026-11-27 23:12:37','2026-11-27 23:12:37',3),
(2,'Salon Limoilou','800, 3e Avenue, Québec (Québec) G1L 2W7','4185550102','Coiffure et soins pour toute la famille.','2026-11-27 23:12:37','2026-11-27 23:12:37',4),
(3,'Garage Plateau','4200, rue Saint-Denis, Montréal (Québec) H2J 2K8','5145550103','Mécanique générale et pneus sur le Plateau-Mont-Royal.','2026-11-27 23:12:37','2026-11-27 23:12:37',5);
/*!40000 ALTER TABLE `entreprises` ENABLE KEYS */;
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
  `prenom` varchar(100) NOT NULL,
  `nom` varchar(100) NOT NULL,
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
(1,'Alice','Tremblay','a@example.com','$2b$10$QUQPHMv4qQZFp53xu0DFZudvzb1d8itrGNgIRXrEj4AEB6VXvrZc2','client',1,'2026-11-27 23:12:37','2026-11-27 23:12:37'),
(2,'Benoît','Gagnon','b@example.com','$2b$10$MvpdUL3iFzs5ku8Cf3ryE.59MfZrzDFQtb53K3/lUkRgZZuOoQbTu','client',1,'2026-11-27 23:12:37','2026-11-27 23:12:37'),
(3,'Julie','Côté','ent1@example.com','$2b$10$t22X4dpz9ISBFX.nDvvedu8Dfgy3ZiW5Cizt0xt3/JR5dxmzu8caq','entreprise',1,'2026-11-27 23:12:37','2026-11-27 23:12:37'),
(4,'Marc','Bouchard','ent2@example.com','$2b$10$kE1EcumwOiqj3PuB3berSe50Hfdl4TLNd4ayEQ9fsoCB6eQmYCpp2','entreprise',1,'2026-11-27 23:12:37','2026-11-27 23:12:37'),
(5,'Sophie','Lavoie','ent3@example.com','$2b$10$GPNgc3itMqWtZrJZDyh1/eRjjvr9XrWyvUfhPX2df6QA7vPKVRVVS','entreprise',1,'2026-11-27 23:12:37','2026-11-27 23:12:37'),
(6,'Admin','Plateforme','admin@example.com','$2b$10$6yYx/qqBTQlCGfp.HFDGeu2F92X0g0KqbDZ.ts3f5WvfgL2cboUO6','admin',1,'2026-11-27 23:12:37','2026-11-27 23:12:37'),
(7,'Inès','Dufour','inactif@example.com','$2b$10$HzAdZJ6dXdR8Xk95VG9TYOFSD2k7Wjtxhf0X7LHORjNTJVVaSDgKW','client',0,'2026-11-27 23:12:37','2026-11-27 23:12:37');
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
