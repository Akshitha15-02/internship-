const knex = require('knex')({
  client: 'sqlite3',
  connection: {
    filename: './data.sqlite'
  },
  useNullAsDefault: true
});

async function initDb(){
  // users
  const existsUsers = await knex.schema.hasTable('users');
  if(!existsUsers){
    await knex.schema.createTable('users', table=>{
      table.increments('id');
      table.string('username', 100).notNullable().unique();
      table.string('email', 150).notNullable().unique();
      table.string('password', 255).notNullable();
      table.string('role', 50).notNullable().defaultTo('user'); // user, author, admin
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
    const bcrypt = require('bcrypt');
    const hash = await bcrypt.hash('Admin@123', 10);
    await knex('users').insert({username:'admin', email:'admin@example.com', password: hash, role: 'admin'});
  }

  // posts
  const existsPosts = await knex.schema.hasTable('posts');
  if(!existsPosts){
    await knex.schema.createTable('posts', table=>{
      table.increments('id');
      table.string('title', 300).notNullable();
      table.text('content').notNullable();
      table.integer('author_id').unsigned().references('id').inTable('users').onDelete('CASCADE');
      table.timestamp('created_at').defaultTo(knex.fn.now());
      table.timestamp('updated_at').defaultTo(knex.fn.now());
    });
  }

  // comments
  const existsComments = await knex.schema.hasTable('comments');
  if(!existsComments){
    await knex.schema.createTable('comments', table=>{
      table.increments('id');
      table.integer('post_id').unsigned().references('id').inTable('posts').onDelete('CASCADE');
      table.integer('author_id').unsigned().references('id').inTable('users').onDelete('CASCADE');
      table.text('content').notNullable();
      table.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }
}

module.exports = { knex, initDb };
