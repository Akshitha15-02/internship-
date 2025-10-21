const request = require('supertest');
const app = require('../index');
const { knex, initDb } = require('../db');

beforeAll(async () => {
  await initDb();
});

afterAll(async () => {
  await knex.destroy();
});

describe('Auth & Posts flow', () => {
  let token;
  let postId;
  test('register user', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'tester',
      email: 'tester@example.com',
      password: 'Test@1234'
    });
    expect(res.statusCode).toBe(201);
    expect(res.body.userId).toBeGreaterThan(0);
  });

  test('login user', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: 'tester@example.com',
      password: 'Test@1234'
    });
    expect(res.statusCode).toBe(200);
    expect(res.body.token).toBeDefined();
    token = res.body.token;
  });

  test('create post', async () => {
    const res = await request(app).post('/api/posts').set('Authorization', 'Bearer ' + token).send({
      title: 'My Test Post',
      content: 'Hello world'
    });
    expect(res.statusCode).toBe(201);
    postId = res.body.postId;
  });

  test('get posts list', async () => {
    const res = await request(app).get('/api/posts');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  test('get single post', async () => {
    const res = await request(app).get('/api/posts/' + postId);
    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(postId);
  });

  test('create comment', async () => {
    const res = await request(app).post('/api/comments').set('Authorization', 'Bearer ' + token).send({
      post_id: postId,
      content: 'Nice post'
    });
    expect(res.statusCode).toBe(201);
  });

  test('get comments for post', async () => {
    const res = await request(app).get('/api/comments').query({ post_id: postId });
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });
});
