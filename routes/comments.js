const express = require('express');
const router = express.Router();
const { knex } = require('../db');
const { authRequired } = require('../middleware');

// Create comment on a post
router.post('/', authRequired, async (req,res)=>{
  const { post_id, content } = req.body;
  if(!post_id || !content) return res.status(400).json({error:'post_id and content required'});
  const post = await knex('posts').where({id: post_id}).first();
  if(!post) return res.status(404).json({error:'Post not found'});
  const [id] = await knex('comments').insert({ post_id, content, author_id: req.user.id });
  res.status(201).json({ message: 'Comment created', commentId: id });
});

// Read comments for a post
router.get('/', async (req,res)=>{
  const { post_id } = req.query;
  if(!post_id) return res.status(400).json({error:'post_id required'});
  const comments = await knex('comments').where({post_id}).join('users','users.id','comments.author_id').select('comments.id','comments.content','comments.created_at','users.id as user_id','users.username as username');
  res.json(comments);
});

// Read single comment
router.get('/:id', async (req,res)=>{
  const id = Number(req.params.id);
  const c = await knex('comments').where({id}).first();
  if(!c) return res.status(404).json({error:'Comment not found'});
  res.json(c);
});

// Update comment (only author or admin)
router.put('/:id', authRequired, async (req,res)=>{
  const id = Number(req.params.id);
  const c = await knex('comments').where({id}).first();
  if(!c) return res.status(404).json({error:'Comment not found'});
  if(req.user.role !== 'admin' && c.author_id !== req.user.id) return res.status(403).json({error:'Forbidden'});
  const { content } = req.body;
  if(!content) return res.status(400).json({error:'content required'});
  await knex('comments').where({id}).update({content});
  res.json({message:'Comment updated'});
});

// Delete comment (only author or admin)
router.delete('/:id', authRequired, async (req,res)=>{
  const id = Number(req.params.id);
  const c = await knex('comments').where({id}).first();
  if(!c) return res.status(404).json({error:'Comment not found'});
  if(req.user.role !== 'admin' && c.author_id !== req.user.id) return res.status(403).json({error:'Forbidden'});
  await knex('comments').where({id}).del();
  res.json({message:'Comment deleted'});
});

module.exports = router;
