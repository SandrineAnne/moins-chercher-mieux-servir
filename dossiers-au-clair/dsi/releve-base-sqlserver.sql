-- Relevé d'une base SQL Server pour l'outil « Dossiers au clair ». LECTURE SEULE, sans lire aucune ligne des tables.
-- Il lit seulement le catalogue : noms, types, nombre de lignes, clés, descriptions, date du dernier changement de données connue du serveur.
-- Usage : sqlcmd -S SERVEUR -d BASE -E -K ReadOnly -s ";" -W -h -1 -f i:65001,o:65001 -i releve-base-sqlserver.sql -o releve-BASE.csv
-- (dans Management Studio : exécuter, puis « Enregistrer les résultats sous » en CSV, séparateur point-virgule)
-- Droit nécessaire : VIEW DEFINITION. La date de modification demande aussi VIEW DATABASE STATE, et repart de zéro à chaque redémarrage du serveur.
-- SQL Server ne donne pas la part de vides sans lire les tables : la colonne « vides » reste vide. Version 0.4.0.
SET NOCOUNT ON;
SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;
SELECT 'base' AS base, 'schema' AS [schema], 'table' AS [table], 'colonne' AS colonne, 'type' AS [type], 'obligatoire' AS obligatoire, 'cle' AS cle, 'lien' AS lien, 'lignes' AS lignes, 'vides' AS vides, 'distincts' AS distincts, 'table_decrite' AS table_decrite, 'colonne_decrite' AS colonne_decrite, 'modifie' AS modifie;
SELECT DB_NAME() AS base, s.name AS [schema], t.name AS [table], c.name AS colonne, ty.name AS [type],
       CASE WHEN c.is_nullable = 0 THEN 1 ELSE 0 END AS obligatoire,
       CASE WHEN EXISTS (SELECT 1 FROM sys.indexes i JOIN sys.index_columns ic ON ic.object_id = i.object_id AND ic.index_id = i.index_id WHERE i.is_primary_key = 1 AND i.object_id = t.object_id AND ic.column_id = c.column_id) THEN 1 ELSE 0 END AS cle,
       CASE WHEN EXISTS (SELECT 1 FROM sys.foreign_key_columns fk WHERE fk.parent_object_id = t.object_id AND fk.parent_column_id = c.column_id) THEN 1 ELSE 0 END AS lien,
       (SELECT SUM(p.rows) FROM sys.partitions p WHERE p.object_id = t.object_id AND p.index_id IN (0, 1)) AS lignes,
       '' AS vides, '' AS distincts,
       CASE WHEN EXISTS (SELECT 1 FROM sys.extended_properties e WHERE e.class = 1 AND e.major_id = t.object_id AND e.minor_id = 0 AND e.name = 'MS_Description') THEN 1 ELSE 0 END AS table_decrite,
       CASE WHEN EXISTS (SELECT 1 FROM sys.extended_properties e WHERE e.class = 1 AND e.major_id = t.object_id AND e.minor_id = c.column_id AND e.name = 'MS_Description') THEN 1 ELSE 0 END AS colonne_decrite,
       ISNULL(CONVERT(varchar(10), (SELECT MAX(u.last_user_update) FROM sys.dm_db_index_usage_stats u WHERE u.database_id = DB_ID() AND u.object_id = t.object_id), 23), '') AS modifie
FROM sys.tables t JOIN sys.schemas s ON s.schema_id = t.schema_id JOIN sys.columns c ON c.object_id = t.object_id JOIN sys.types ty ON ty.user_type_id = c.user_type_id
WHERE t.is_ms_shipped = 0
ORDER BY s.name, t.name, c.column_id;
