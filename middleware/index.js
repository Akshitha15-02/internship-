const jwt = require('jsonwebtoken');
const { knex } = require('../db');

const SECRET = process.env.JWT_SECRET || 'CHANGE_THIS_SECRET';

function generateToken(user){
  const payload = { id: user.id, role: user.role, username: user.username };
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

async function authRequired(req,res,next){
  const header = req.headers.authorization;
  if(!header) return res.status(401).json({error:'Missing Authorization header'});
  const token = header.split(' ')[1];
  try{
    const data = jwt.verify(token, SECRET);
    req.user = data;
    const u = await knex('users').where({id: data.id}).first();
    if(!u) return res.status(401).json({error:'User not found'});
    req.fullUser = u;
    next();
  }catch(e){
    return res.status(401).json({error:'Invalid token'});
  }
}

function rolesAllowed(...roles){
  return (req,res,next)=>{
    if(!req.user) return res.status(401).json({error:'Unauthenticated'});
    if(!roles.includes(req.user.role)) return res.status(403).json({error:'Forbidden'});
    next();
  };
}

module.exports = { generateToken, authRequired, rolesAllowed };
