USE mini_ecommerce;

SET @description_exists = (
  SELECT COUNT(*)
  FROM information_schema.columns
  WHERE table_schema = DATABASE()
    AND table_name = 'products'
    AND column_name = 'description'
);

SET @description_migration = IF(
  @description_exists = 0,
  'ALTER TABLE products ADD COLUMN description TEXT NULL AFTER name',
  'SELECT ''products.description already exists'' AS migration_status'
);

PREPARE description_migration_statement FROM @description_migration;
EXECUTE description_migration_statement;
DEALLOCATE PREPARE description_migration_statement;
