import 'reflect-metadata';
import { DataSource } from 'typeorm';
import AdminAlarm from '../../src/modules/alarm/domain/admin.alarm.entity';
import Alarm from '../../src/modules/alarm/domain/alarm.entity';
import Comment from '../../src/modules/comment/domain/comment.entity';
import Content from '../../src/modules/content/domain/content.entity';
import DelayHeatmap from '../../src/modules/dashboard/domain/delayheatmap.entity';
import TaskChart from '../../src/modules/dashboard/domain/taskchart.entity';
import History from '../../src/modules/history/domain/history.entity';
import Issue from '../../src/modules/issue/domain/issue.entity';
import Mention from '../../src/modules/mention/domain/mention.entity';
import Ticket from '../../src/modules/ticket/domain/ticket.entity';
import Wbs from '../../src/modules/wbs/domain/wbs.entity';

export async function connectTestDatabase(
  initializeSchema = false,
  connectionLimit = 3,
  schema: 'primary' | 'peer' = 'primary',
) {
  const baseDatabase = process.env.TEST_MYSQL_DATABASE;
  const password = process.env.TEST_MYSQL_PASSWORD;
  const port = Number(process.env.TEST_MYSQL_PORT);
  const serverId = Number(process.env.TEST_MYSQL_SERVER_ID);
  if (
    !/^hoit_dashboard_test_[a-f0-9]{16}$/.test(baseDatabase ?? '') ||
    !/^[a-f0-9]{48}$/.test(password ?? '') ||
    !Number.isInteger(port) || port < 1024 || port > 65535 ||
    !Number.isInteger(serverId) || serverId < 1
  ) {
    throw new Error('Run the isolated MySQL test runner first');
  }

  const database = schema === 'peer' ? `${baseDatabase}_peer` : baseDatabase;
  const source = new DataSource({
    type: 'mysql',
    connectorPackage: 'mysql2',
    host: '127.0.0.1',
    port,
    username: 'dashboard_test',
    password,
    database,
    timezone: '+09:00',
    synchronize: false,
    entities: [Wbs, Ticket, Content, Issue, Comment, History, Mention, Alarm,
      AdminAlarm, TaskChart, DelayHeatmap],
    extra: { connectionLimit, connectTimeout: 4000 },
  });
  try {
    await source.initialize();
    const [identity] = await source.query(
      'SELECT DATABASE() AS db, @@server_id AS serverId, VERSION() AS version, @@default_storage_engine AS engine',
    );
    if (identity.db !== database || Number(identity.serverId) !== serverId ||
        !/^8\.4\.10(?:$|[-.])/.test(identity.version) || identity.engine !== 'InnoDB') {
      throw new Error('Unexpected test MySQL identity, version, or storage engine');
    }
    if (initializeSchema) {
      const existing = await source.query(
        'SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()',
      );
      if (existing.length) throw new Error('Expected a fresh, empty test schema');
      await source.synchronize();
      const tables = await source.query(
        'SELECT ENGINE AS engine FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE()',
      );
      if (tables.length !== source.entityMetadatas.length ||
          tables.some(({ engine }) => engine !== 'InnoDB')) {
        throw new Error('Expected every test entity table to use InnoDB');
      }
      console.info(`Isolated MySQL ${identity.version}; ${tables.length} InnoDB tables verified`);
    }
    return source;
  } catch (error) {
    if (source.isInitialized) await source.destroy();
    throw error;
  }
}
