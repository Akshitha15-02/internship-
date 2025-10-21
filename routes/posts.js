const express = require('express');
const router = express.Router();
const { knex } = require('../db');
const { authRequired } = require('../middleware');

// Create post (auth required)
router.post('/', authRequired, async (req,res)=>{
  const { title, content } = req.body;
  if(!title || !content) return res.status(400).json({error:'title and content required'});
  const [id] = await knex('posts').insert({ title, content, author_id: req.user.id });
  res.status(201).json({ message: 'Post created', postId: id });
});

// Read all posts (with optional filters: author, search)
router.get('/', async (req,res)=>{
  const { author, search } = req.query;
  let q = knex('posts').join('users','users.id','posts.author_id').select('posts.id','posts.title','posts.content','posts.author_id','users.username as author','posts.created_at','posts.updated_at');
  if(author) q = q.where('users.username','like', `%${author}%`);
  if(search) q = q.where('posts.title','like', `%${search}%`).orWhere('posts.content','like', `%${search}%`);
  const rows = await q.orderBy('posts.created_at','desc');
  res.json(rows);
});

// Read single post by id (include comments)
router.get('/:id', async (req,res)=>{
  const id = Number(req.params.id);
  const post = await knex('posts').where({id}).first();
  if(!post) return res.status(404).json({error:'Post not found'});
  const author = await knex('users').where({id: post.author_id}).first();
  const comments = await knex('comments').where({post_id: id}).join('users','users.id','comments.author_id').select('comments.id','comments.content','comments.created_at','users.id as user_id','users.username as username');
  res.json({...post, author: author ? author.username : null, comments});
});

// Update post (only author or admin)
router.put('/:id', authRequired, async (req,res)=>{
  const id = Number(req.params.id);
  const post = await knex('posts').where({id}).first();
  if(!post) return res.status(404).json({error:'Post not found'});
  if(req.user.role !== 'admin' && post.author_id !== req.user.id) return res.status(403).json({error:'Forbidden'});
  const { title, content } = req.body;
  const updated = {};
  if(title) updated.title = title;
  if(content) updated.content = content;
  updated.updated_at = knex.fn.now();
  await knex('posts').where({id}).update(updated);
  res.json({message:'Post updated'});
});

// Delete post (only author or admin)
router.delete('/:id', authRequired, async (req,res)=>{
  const id = Number(req.params.id);
  const post = await knex('posts').where({id}).first();
  if(!post) return res.status(404).json({error:'Post not found'});
  if(req.user.role !== 'admin' && post.author_id !== req.user.id) return res.status(403).json({error:'Forbidden'});
  await knex('posts').where({id}).del();
  res.json({message:'Post deleted'});
});

module.exports = router;
