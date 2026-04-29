import { drizzle } from 'drizzle-orm/node-postgres';
import { eq } from 'drizzle-orm';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import * as schema from './schema';

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL not set');

  const pool = new Pool({ connectionString: url });
  const db = drizzle(pool, { schema });

  const TEST_EMAIL = 'admin@demo.com';
  const TEST_PASSWORD = 'Demo1234!';
  const TEST_NAME = 'Demo Admin';

  const [existing] = await db
    .select({ id: schema.users.id })
    .from(schema.users)
    .where(eq(schema.users.email, TEST_EMAIL))
    .limit(1);

  let userId: string;
  if (existing) {
    console.log(`[seed] user ${TEST_EMAIL} already exists (${existing.id}), rotating password + role`);
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);
    await db
      .update(schema.users)
      .set({ passwordHash, fullName: TEST_NAME, role: 'admin' })
      .where(eq(schema.users.id, existing.id));
    userId = existing.id;
  } else {
    const passwordHash = await bcrypt.hash(TEST_PASSWORD, 12);
    const [created] = await db
      .insert(schema.users)
      .values({
        email: TEST_EMAIL,
        passwordHash,
        fullName: TEST_NAME,
        preferredLanguage: 'zh-CN',
        role: 'admin',
      })
      .returning({ id: schema.users.id });
    userId = created.id;
    console.log(`[seed] created user ${TEST_EMAIL} (${userId})`);
  }

  // Seed a sample citation if none exists for this user.
  const [existingCitation] = await db
    .select({ id: schema.citations.id })
    .from(schema.citations)
    .where(eq(schema.citations.userId, userId))
    .limit(1);

  if (!existingCitation) {
    const [citation] = await db
      .insert(schema.citations)
      .values({
        userId,
        status: 'draft',
        citationNumber: 'CA-22A17346',
        violationCode: 'VC § 22350',
        violationDescription: 'Unsafe speed for conditions',
        violationDate: '2026-03-14',
        violationTime: '14:30',
        violationLocation: '101 N at De Anza Blvd, Cupertino',
        officerName: 'Officer R. Liu',
        officerBadge: '10472',
        agency: 'California Highway Patrol',
        courtName: 'Superior Court of California, County of Santa Clara',
        courtAddress: '191 N First St, San Jose, CA 95113',
        fineAmount: 23800,
        dueDate: '2026-05-14',
        licensePlate: '9ABC123',
        vehicleMake: 'Toyota',
        vehicleModel: 'Corolla',
        notes:
          '当日限速段位于施工减速区之后 200 米,限速标识被前车遮挡,且路面干燥、能见度良好,车速显示不符合实际行驶情况。',
      })
      .returning({ id: schema.citations.id });

    await db.insert(schema.statusHistory).values({
      citationId: citation.id,
      fromStatus: null,
      toStatus: 'draft',
      note: 'Seeded sample citation',
    });

    console.log(`[seed] created sample citation ${citation.id}`);
  } else {
    console.log('[seed] sample citation already exists, skipping');
  }

  console.log('');
  console.log('────────────────────────────');
  console.log(`TEST ACCOUNT`);
  console.log(`  email:    ${TEST_EMAIL}`);
  console.log(`  password: ${TEST_PASSWORD}`);
  console.log('────────────────────────────');

  await pool.end();
}

main().catch((err) => {
  console.error('[seed] failed:', err);
  process.exit(1);
});
