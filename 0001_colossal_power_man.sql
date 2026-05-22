CREATE TABLE `amanaat` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`code` varchar(50),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `amanaat_id` PRIMARY KEY(`id`),
	CONSTRAINT `amanaat_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `certificates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`certificateNumber` varchar(50) NOT NULL,
	`annualCertificateNumber` varchar(50) NOT NULL,
	`certificateType` enum('health_inspection','food_safety','occupational_health','disease_control') NOT NULL,
	`status` enum('active','expired','inactive') NOT NULL DEFAULT 'active',
	`fullName` varchar(255) NOT NULL,
	`idNumber` varchar(50) NOT NULL,
	`nationality` varchar(100),
	`gender` enum('male','female') NOT NULL,
	`profession` varchar(255) NOT NULL,
	`licenseNumber` varchar(50) NOT NULL,
	`facilityName` varchar(255) NOT NULL,
	`facilityNumber` varchar(50) NOT NULL,
	`amanahId` int NOT NULL,
	`municipalityId` int NOT NULL,
	`issueDate` date NOT NULL,
	`expiryDate` date NOT NULL,
	`issueDateHijri` varchar(50),
	`expiryDateHijri` varchar(50),
	`educationalProgramType` varchar(255),
	`educationalProgramDate` date,
	`photoUrl` text,
	`photoKey` varchar(255),
	`qrCode` text,
	`qrCodeUrl` text,
	`createdBy` int NOT NULL,
	`updatedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `certificates_id` PRIMARY KEY(`id`),
	CONSTRAINT `certificates_certificateNumber_unique` UNIQUE(`certificateNumber`)
);
--> statement-breakpoint
CREATE TABLE `municipalities` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`amanahId` int NOT NULL,
	`code` varchar(50),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `municipalities_id` PRIMARY KEY(`id`),
	CONSTRAINT `municipalities_code_unique` UNIQUE(`code`)
);
