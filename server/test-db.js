import Database from 'better-sqlite3';

try {
  console.log('测试 better-sqlite3...');
  const db = new Database('./database/test.db');
  console.log('✅ Better-sqlite3 工作正常！');
  
  // 测试创建表
  db.exec('CREATE TABLE IF NOT EXISTS test (id INTEGER PRIMARY KEY, name TEXT)');
  console.log('✅ 表创建成功！');
  
  // 测试插入数据
  const insert = db.prepare('INSERT INTO test (name) VALUES (?)');
  insert.run('测试数据');
  console.log('✅ 数据插入成功！');
  
  // 测试查询数据
  const select = db.prepare('SELECT * FROM test');
  const rows = select.all();
  console.log('✅ 查询成功:', rows.length, '条记录');
  
  db.close();
  console.log('\n🎉 数据库功能完全正常！');
} catch (error) {
  console.error('❌ 错误:', error.message);
}
