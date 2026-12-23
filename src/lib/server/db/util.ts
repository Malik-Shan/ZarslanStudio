import { sql, type SQLWrapper } from 'drizzle-orm';

export function enumCheck(column: SQLWrapper, values: readonly string[]) {
   const enumValues = values
      .map((value) => `'${value.replace(/'/g, "''")}'`)
      .join(', ');

   return sql`${column} IN (${sql.raw(enumValues)})`;
}
