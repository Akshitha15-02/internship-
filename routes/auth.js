const express = require('express');
const router = express.Router();
const { knex } = require('../db');
const bcrypt = require('bcrypt');
const { generateToken, authRequired } = require('../middleware');

function validateEmail(e){
  return /\S+@\S+\.\S+/.test(e);
}
function validatePassword(p){
  // 8-16 chars, at least one uppercase, one special
  return /^(?=.{8,16}$)(?=.*[A-Z])(?=.*[^A-Za-z0-9]).*$/.test(p);
}
function validateUsername(u){
  return typeof u === 'string' && u.length >= 3 && u.length <= 100;
}

// register
router.post('/register', async (req,res)=>{
  const { username, email, password, role } = req.body;
  if(!validateUsername(username)) return res.status(400).json({error:'Username 3-100 chars required'});
  if(!validateEmail(email)) return res.status(400).json({error:'Invalid email'});
  if(!validatePassword(password)) return res.status(400).json({error:'Password must be 8-16 chars with one uppercase and one special char'});
  const existing = await knex('users').where({email}).first();
  if(existing) return res.status(400).json({error:'Email already used'});
  const hash = await bcrypt.hash(password, 10);
  const [id] = await knex('users').insert({username, email, password: hash, role: role || 'user'});
  res.status(201).json({message:'User registered', userId: id});
});

// login
router.post('/login', async (req,res)=>{
  const { email, password } = req.body;
  if(!email || !password) return res.status(400).json({error:'Email and password required'});
  const user = await knex('users').where({email}).first();
  if(!user) return res.status(400).json({error:'Invalid credentials'});
  const ok = await bcrypt.compare(password, user.password);
  if(!ok) return res.status(400).json({error:'Invalid credentials'});
  const token = generateToken(user);
  res.json({ token, user: { id: user.id, username: user.username, email: user.email, role: user.role }});
});

// change password
router.post('/change-password', authRequired, async (req,res)=>{
  const { oldPassword, newPassword } = req.body;
  if(!oldPassword || !newPassword) return res.status(400).json({error:'old and new passwords required'});
  if(!validatePassword(newPassword)) return res.status(400).json({error:'Invalid new password format'});
  const user = await knex('users').where({id: req.user.id}).first();
  const ok = await bcrypt.compare(oldPassword, user.password);
  if(!ok) return res.status(400).json({error:'Old password incorrect'});
  const hash = await bcrypt.hash(newPassword, 10);
  await knex('users').where({id: user.id}).update({password: hash});
  res.json({message:'Password changed'});
});

module.exports = router;
