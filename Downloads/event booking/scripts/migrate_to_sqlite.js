import fs from 'fs';
import path from 'path';

const schemaPath = path.join(process.cwd(), 'drizzle', 'schema.ts');
let schema = fs.readFileSync(schemaPath, 'utf-8');

// Replace imports
schema = schema.replace(/drizzle-orm\/mysql-core/g, 'drizzle-orm/sqlite-core');
schema = schema.replace(/mysqlTable/g, 'sqliteTable');
schema = schema.replace(/mysqlEnum\("[^"]+", \[([^\]]+)\]\)/g, 'text("$1", { enum: [$1] })'); 

// Replace types
schema = schema.replace(/varchar\("[^"]+",\s*{[^}]+}\)/g, (match) => {
    return match.replace(/varchar/g, 'text').replace(/,\s*{[^}]+}/g, '');
});
schema = schema.replace(/int\(/g, 'integer(');
schema = schema.replace(/\.autoincrement\(\)\.primaryKey\(\)/g, '.primaryKey({ autoIncrement: true })');
schema = schema.replace(/datetime\(/g, 'text(');
schema = schema.replace(/timestamp\(/g, 'text(');
schema = schema.replace(/decimal\("[^"]+",\s*{[^}]+}\)/g, (match) => {
    return match.replace(/decimal/g, 'real').replace(/,\s*{[^}]+}/g, '');
});
schema = schema.replace(/longtext\(/g, 'text(');
schema = schema.replace(/json\(/g, 'text(');
schema = schema.replace(/boolean\(/g, 'integer({ mode: "boolean" })(');

// Enums might be tricky with the regex above. Let's do a more robust one
schema = schema.replace(/text\("([^"]+)", { enum: \[([^\]]+)\] }\)/g, 'text("$1") /* enum: [$2] */');

// Remove .defaultNow().onUpdateNow() since sqlite text doesn't support it directly in the same way, but sql`CURRENT_TIMESTAMP` works.
// Actually, let's just strip onUpdateNow() and defaultNow() for text fields to avoid SQLite syntax errors on text columns.
schema = schema.replace(/\.defaultNow\(\)/g, '');
schema = schema.replace(/\.onUpdateNow\(\)/g, '');

fs.writeFileSync(schemaPath, schema);
console.log('Schema migrated to SQLite!');
